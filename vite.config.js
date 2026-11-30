import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { handleApiRequest } from './api/_lib/devRouter.js';

function apiDevServerPlugin() {
  const middleware = (req, res, next) => {
    if (req.url && req.url.startsWith('/api')) {
      handleApiRequest(req, res);
    } else {
      next();
    }
  };

  return {
    name: 'api-dev-server-middleware',
    configureServer(server) {
      server.middlewares.use(middleware);
    },
    configurePreviewServer(server) {
      server.middlewares.use(middleware);
    },
  };
}

const SERVER_ENV_KEYS = [
  'OWNER_USERNAME',
  'OWNER_EMAIL',
  'OWNER_PASSWORD',
  'OWNER_PASSWORD_HASH',
  'SESSION_SECRET',
  'MONGODB_URI',
  'MONGODB_DB_NAME',
  'BLOB_READ_WRITE_TOKEN',
];

export default defineConfig(({ mode }) => {
  const fileEnv = loadEnv(mode, process.cwd(), '');
  for (const key of SERVER_ENV_KEYS) {
    if (process.env[key] === undefined && fileEnv[key] !== undefined) {
      process.env[key] = fileEnv[key];
    }
  }

  return {
    plugins: [react(), apiDevServerPlugin()],
    build: {
      outDir: 'dist',
      sourcemap: false,
      rollupOptions: {
        output: {
          manualChunks: {
            vendor: ['react', 'react-dom', 'react-router-dom'],
            motion: ['framer-motion'],
            icons: ['lucide-react'],
          },
        },
      },
    },
  };
});
