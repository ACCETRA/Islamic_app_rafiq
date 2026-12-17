const { test, before, after } = require('node:test');
const assert = require('node:assert');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

process.env.JWT_SECRET = 'test-secret';
const app = require('./server');
let mongo, server, base;

before(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
  await new Promise((r) => { server = app.listen(0, r); });
  base = `http://127.0.0.1:${server.address().port}/api`;
});
after(async () => { server.close(); await mongoose.disconnect(); await mongo.stop(); });

const call = async (method, path, body, token) => {
  const res = await fetch(base + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
    body: body && JSON.stringify(body),
  });
  return { status: res.status, body: await res.json() };
};

test('signup, login, me, verify and preferences', async () => {
  const signup = await call('POST', '/auth/signup', { name: 'Amina', email: 'Amina@Test.dev', password: 'secret123' });
  assert.strictEqual(signup.status, 201);
  assert.strictEqual(signup.body.user.email, 'amina@test.dev');

  assert.strictEqual((await call('POST', '/auth/signup', { name: 'A', email: 'amina@test.dev', password: 'secret123' })).status, 400);
  assert.strictEqual((await call('POST', '/auth/login', { email: 'amina@test.dev', password: 'nope' })).status, 401);

  const login = await call('POST', '/auth/login', { email: 'AMINA@test.dev', password: 'secret123' });
  assert.strictEqual(login.status, 200);
  const { token } = login.body;

  const me = await call('GET', '/auth/me', null, token);
  assert.strictEqual(me.body.user.name, 'Amina');
  assert.strictEqual(me.body.user.password, undefined);
  assert.strictEqual((await call('GET', '/auth/verify', null, token)).body.valid, true);
  assert.ok((await call('GET', '/auth/me')).status >= 401);
  assert.ok((await call('GET', '/auth/me', null, 'forged.token.value')).status >= 401);

  const prefs = await call('PUT', '/auth/preferences', { preferences: { darkMode: true } }, token);
  assert.strictEqual(prefs.status, 200);
});

test('rejects short passwords and non-string credentials', async () => {
  assert.strictEqual((await call('POST', '/auth/signup', { name: 'B', email: 'b@test.dev', password: '123' })).status, 400);
  assert.strictEqual((await call('POST', '/auth/login', { email: { $ne: null }, password: 'x' })).status, 400);
});
