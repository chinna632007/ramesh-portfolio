import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { handleApiRequest } from '../api/_lib/devRouter.js';
import { hashPassword } from '../api/_lib/crypto.js';
import { defaultPortfolioData } from '../src/data/defaultPortfolioData.js';

const authEnvironment = [
  'OWNER_USERNAME',
  'OWNER_EMAIL',
  'OWNER_PASSWORD',
  'OWNER_PASSWORD_HASH',
  'SESSION_SECRET',
  'MONGODB_URI',
  'DATABASE_URL',
  'BLOB_READ_WRITE_TOKEN',
];
const previousEnvironment = Object.fromEntries(
  authEnvironment.map((key) => [key, process.env[key]])
);

for (const key of authEnvironment) {
  delete process.env[key];
}

function createMockHttp({ method = 'GET', url = '/', headers = {}, body = null } = {}) {
  const req = {
    method,
    url,
    headers: {
      host: 'localhost:5173',
      origin: 'http://localhost:5173',
      ...headers,
    },
    socket: { remoteAddress: '127.0.0.1' },
    on(event, callback) {
      if (event === 'data' && body) {
        callback(typeof body === 'string' ? Buffer.from(body) : Buffer.from(JSON.stringify(body)));
      }
      if (event === 'end') callback();
      return this;
    },
  };

  let statusCode = 200;
  const responseHeaders = {};
  let responseBody = '';
  const res = {
    get statusCode() {
      return statusCode;
    },
    set statusCode(value) {
      statusCode = value;
    },
    setHeader(key, value) {
      responseHeaders[key.toLowerCase()] = value;
    },
    getHeader(key) {
      return responseHeaders[key.toLowerCase()];
    },
    end(chunk) {
      if (chunk) responseBody += chunk.toString();
    },
    json() {
      return responseBody ? JSON.parse(responseBody) : null;
    },
  };

  return { req, res };
}

async function request(options) {
  const { req, res } = createMockHttp(options);
  await handleApiRequest(req, res);
  return { req, res, body: res.json() };
}

console.log('--- Public seed content and private contact projection ---');
{
  const originalShowPhone = defaultPortfolioData.profile.showPhone;
  defaultPortfolioData.profile.showPhone = false;
  const { res, body } = await request({ method: 'GET', url: '/api/portfolio' });
  assert.equal(res.statusCode, 200);
  assert.equal(body.ok, true);
  assert.equal(body.data.profile.name, 'Dasari Ramesh');
  assert.equal(body.data.profile.phone, '');
  assert.equal(body.data.projects.length, 4);
  assert.equal(body.data.projects[0].featured, true);
  defaultPortfolioData.profile.showPhone = originalShowPhone;
  console.log('✓ Public API serves seed content and omits hidden phone details');
}

{
  const originalPublished = defaultPortfolioData.projects[0].published;
  defaultPortfolioData.projects[0].published = false;
  const { body } = await request({ method: 'GET', url: '/api/portfolio' });
  assert.equal(body.data.projects.length, 3);
  assert.equal(body.data.projects.some((project) => project.id === 'proj-polling'), false);
  if (originalPublished === undefined) delete defaultPortfolioData.projects[0].published;
  else defaultPortfolioData.projects[0].published = originalPublished;
  console.log('✓ Unpublished repeatable content is omitted from public API responses');
}

console.log('--- Fail-closed owner authentication and origin checks ---');
{
  const { res: loginRes } = await request({
    method: 'POST',
    url: '/api/auth/login',
    body: { username: 'owner', password: 'not-configured' },
  });
  assert.equal(loginRes.statusCode, 503);
  assert.equal(loginRes.json().ok, false);

  const { res: putRes } = await request({
    method: 'PUT',
    url: '/api/portfolio',
    body: { profile: { name: 'Unauthorized' } },
  });
  assert.equal(putRes.statusCode, 401);

  const { res: uploadRes } = await request({
    method: 'POST',
    url: '/api/upload',
    body: { imageBase64: 'abc', mimeType: 'image/png' },
  });
  assert.equal(uploadRes.statusCode, 401);

  const { res: crossOriginRes } = await request({
    method: 'PUT',
    url: '/api/portfolio',
    headers: { origin: 'https://attacker.example' },
    body: { profile: { name: 'Cross-origin' } },
  });
  assert.equal(crossOriginRes.statusCode, 403);
  const { res: crossSchemeRes } = await request({
    method: 'PUT',
    url: '/api/portfolio',
    headers: { origin: 'https://localhost:5173' },
    body: { profile: { name: 'Cross-scheme' } },
  });
  assert.equal(crossSchemeRes.statusCode, 403);
  console.log('✓ Missing auth configuration denies sign-in and mutations; cross-origin writes are rejected');
}

process.env.OWNER_USERNAME = 'portfolio-owner';
process.env.OWNER_EMAIL = 'owner@example.test';
process.env.OWNER_PASSWORD_HASH = hashPassword('test-only-owner-password');
process.env.SESSION_SECRET = 'test-session-signing-secret-with-at-least-32-characters';

console.log('--- Configured owner sign-in and HTTP-only session ---');
let sessionCookie = '';
{
  const { res: failedLogin } = await request({
    method: 'POST',
    url: '/api/auth/login',
    body: { username: 'portfolio-owner', password: 'incorrect-password' },
  });
  assert.equal(failedLogin.statusCode, 401);

  const { res: successfulLogin, body } = await request({
    method: 'POST',
    url: '/api/auth/login',
    body: { username: 'portfolio-owner', password: 'test-only-owner-password' },
  });
  assert.equal(successfulLogin.statusCode, 200);
  assert.equal(body.user.username, 'portfolio-owner');

  const setCookie = successfulLogin.getHeader('set-cookie');
  assert.ok(setCookie?.includes('admin_session='));
  assert.ok(setCookie.includes('HttpOnly'));
  assert.ok(setCookie.includes('SameSite=Lax'));
  sessionCookie = setCookie.split(';')[0];

  const { res: meRes, body: meBody } = await request({
    method: 'GET',
    url: '/api/auth/me',
    headers: { cookie: sessionCookie },
  });
  assert.equal(meRes.statusCode, 200);
  assert.equal(meBody.authenticated, true);
  assert.equal(meBody.user.username, 'portfolio-owner');

  const showPhone = defaultPortfolioData.profile.showPhone;
  defaultPortfolioData.profile.showPhone = false;
  const { body: ownerPortfolio } = await request({
    method: 'GET',
    url: '/api/portfolio',
    headers: { cookie: sessionCookie },
  });
  assert.equal(ownerPortfolio.data.profile.phone, defaultPortfolioData.profile.phone);
  defaultPortfolioData.profile.showPhone = showPhone;
  console.log('✓ Configured owner receives a signed HTTP-only session cookie');
}

console.log('--- No false success when production services are missing ---');
{
  const { res: putRes, body: putBody } = await request({
    method: 'PUT',
    url: '/api/portfolio',
    headers: { cookie: sessionCookie },
    body: { profile: { name: 'Unsaved test edit' } },
  });
  assert.equal(putRes.statusCode, 503);
  assert.equal(putBody.ok, false);
  assert.match(putBody.error, /MONGODB_URI/);

  const samplePng =
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
  const { res: uploadRes, body: uploadBody } = await request({
    method: 'POST',
    url: '/api/upload',
    headers: { cookie: sessionCookie },
    body: {
      imageBase64: samplePng,
      mimeType: 'image/png',
      filename: 'avatar.png',
    },
  });
  assert.equal(uploadRes.statusCode, 503);
  assert.equal(uploadBody.ok, false);
  assert.match(uploadBody.error, /BLOB_READ_WRITE_TOKEN/);

  const { res: badTypeRes } = await request({
    method: 'POST',
    url: '/api/upload',
    headers: { cookie: sessionCookie },
    body: {
      imageBase64: samplePng,
      mimeType: 'application/x-executable',
      filename: 'invalid.bin',
    },
  });
  assert.equal(badTypeRes.statusCode, 400);
  console.log('✓ Missing MongoDB/Blob services fail explicitly; unsupported upload types are rejected');
}

console.log('--- Sign out and verify resume personal details are loaded ---');
{
  const { res: logoutRes } = await request({
    method: 'POST',
    url: '/api/auth/logout',
    headers: { cookie: sessionCookie },
  });
  assert.equal(logoutRes.statusCode, 200);
  assert.ok(logoutRes.getHeader('set-cookie').includes('Max-Age=0'));

  // Verify that verified personal details from resume are present in defaultPortfolioData
  assert.equal(defaultPortfolioData.profile.fatherName, 'Yernibabu');
  assert.equal(defaultPortfolioData.profile.dob, '06 March 2007');
  assert.ok(defaultPortfolioData.profile.fullAddress.includes('535250'));
  console.log('✓ Logout clears the cookie; personal details from resume are verified present');
}

for (const [key, value] of Object.entries(previousEnvironment)) {
  if (value === undefined) delete process.env[key];
  else process.env[key] = value;
}

console.log('\nAll API and portfolio tests passed.');
