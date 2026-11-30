import { MongoClient } from 'mongodb';
import { getConfig } from './config.js';
import { defaultPortfolioData } from '../../src/data/defaultPortfolioData.js';

let cachedClient = null;
let cachedPromise = null;

async function getClient() {
  const config = getConfig();
  if (!config.mongoUri) {
    return null;
  }

  if (cachedClient) {
    return cachedClient;
  }

  if (!cachedPromise) {
    const client = new MongoClient(config.mongoUri, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
    });
    cachedPromise = client.connect().then((c) => {
      cachedClient = c;
      return c;
    });
  }

  return cachedPromise;
}

export async function getDbStatus() {
  const config = getConfig();
  if (!config.mongoUri) {
    return {
      connected: false,
      configured: false,
      message: 'MONGODB_URI environment variable is not configured.',
    };
  }

  try {
    const client = await getClient();
    if (!client) {
      return { connected: false, configured: true, message: 'Could not connect to MongoDB.' };
    }
    await client.db(config.mongoDbName).command({ ping: 1 });
    return { connected: true, configured: true, message: 'Connected to MongoDB Atlas.' };
  } catch (err) {
    return {
      connected: false,
      configured: true,
      message: 'Database connection failed. Check MONGODB_URI, network access, and server logs.',
    };
  }
}

export async function loadPortfolioData() {
  const config = getConfig();

  if (!config.mongoUri) {
    return {
      data: defaultPortfolioData,
      source: 'seed-defaults',
      dbConnected: false,
    };
  }

  try {
    const client = await getClient();
    if (!client) {
      return {
        data: defaultPortfolioData,
        source: 'seed-defaults',
        dbConnected: false,
      };
    }

    const db = client.db(config.mongoDbName);
    const doc = await db.collection('portfolio_data').findOne({ _id: 'main' });

    if (!doc || !doc.portfolio) {
      // Initialize seed data in database on first connection
      await db.collection('portfolio_data').updateOne(
        { _id: 'main' },
        {
          $setOnInsert: {
            portfolio: defaultPortfolioData,
            createdAt: new Date(),
            updatedAt: new Date(),
          },
        },
        { upsert: true }
      );
      return {
        data: defaultPortfolioData,
        source: 'database-initialized',
        dbConnected: true,
      };
    }

    return {
      data: doc.portfolio,
      source: 'database',
      dbConnected: true,
    };
  } catch (err) {
    console.error('Failed to load portfolio data from DB:', err.message);
    return {
      data: defaultPortfolioData,
      source: 'fallback-after-error',
      dbConnected: false,
      error: 'Database connection failed; serving default portfolio content.',
    };
  }
}

export async function persistPortfolioData(portfolio) {
  const config = getConfig();

  if (!config.mongoUri) {
    return {
      success: false,
      dbConnected: false,
      error: 'MONGODB_URI is not configured. Changes were not saved.',
    };
  }

  try {
    const client = await getClient();
    if (!client) {
      throw new Error('Database client unavailable');
    }
    const db = client.db(config.mongoDbName);
    await db.collection('portfolio_data').updateOne(
      { _id: 'main' },
      {
        $set: {
          portfolio,
          updatedAt: new Date(),
        },
      },
      { upsert: true }
    );
    return { success: true, dbConnected: true };
  } catch (err) {
    console.error('Failed to persist portfolio data to DB:', err.message);
    return {
      success: false,
      dbConnected: false,
      error: 'Failed to save portfolio data to MongoDB. Check server configuration and logs.',
    };
  }
}
