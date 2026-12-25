import assert from 'node:assert/strict';
import test from 'node:test';
import express from 'express';

import { loginLimiter, registerLimiter } from '../middleware/authRateLimit.js';

const listen = (app) => new Promise((resolve) => {
  const server = app.listen(0, '127.0.0.1', () => {
    resolve({
      server,
      url: `http://127.0.0.1:${server.address().port}`
    });
  });
});

test('login and registration rate limits block extra attempts', async () => {
  const app = express();
  app.set('trust proxy', 1);
  app.post('/login', loginLimiter, (req, res) => {
    res.json({ success: true });
  });
  app.post('/register', registerLimiter, (req, res) => {
    res.json({ success: true });
  });

  const { server, url } = await listen(app);

  try {
    for (let attempt = 0; attempt < 10; attempt += 1) {
      const response = await fetch(`${url}/login`, { method: 'POST' });
      assert.equal(response.status, 200);
    }

    const blockedLogin = await fetch(`${url}/login`, { method: 'POST' });
    const loginBody = await blockedLogin.json();
    assert.equal(blockedLogin.status, 429);
    assert.equal(loginBody.success, false);
    assert.match(loginBody.message, /Too many login attempts/);

    for (let attempt = 0; attempt < 5; attempt += 1) {
      const response = await fetch(`${url}/register`, { method: 'POST' });
      assert.equal(response.status, 200);
    }

    const blockedRegister = await fetch(`${url}/register`, { method: 'POST' });
    const registerBody = await blockedRegister.json();
    assert.equal(blockedRegister.status, 429);
    assert.equal(registerBody.success, false);
    assert.match(registerBody.message, /Too many registration attempts/);
  } finally {
    await new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  }
});
