'use strict';

const request = require('supertest');
const app = require('../src/app');

const api = '/api/v1';

describe('Auth flow', () => {
  const creds = { name: 'Test User', email: 'test@example.com', password: 'Passw0rd!' };

  it('registers a new user', async () => {
    const res = await request(app).post(`${api}/auth/register`).send(creds);
    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.email).toBe(creds.email);
    expect(res.body.data.accessToken).toBeDefined();
    expect(res.body.data.user.password).toBeUndefined();
  });

  it('rejects duplicate registration', async () => {
    await request(app).post(`${api}/auth/register`).send(creds);
    const res = await request(app).post(`${api}/auth/register`).send(creds);
    expect(res.status).toBe(409);
  });

  it('rejects weak passwords', async () => {
    const res = await request(app)
      .post(`${api}/auth/register`)
      .send({ ...creds, password: 'weak' });
    expect(res.status).toBe(400);
    expect(res.body.details).toBeDefined();
  });

  it('logs in and accesses protected route', async () => {
    await request(app).post(`${api}/auth/register`).send(creds);
    const login = await request(app)
      .post(`${api}/auth/login`)
      .send({ email: creds.email, password: creds.password });
    expect(login.status).toBe(200);
    const token = login.body.data.accessToken;

    const me = await request(app).get(`${api}/auth/me`).set('Authorization', `Bearer ${token}`);
    expect(me.status).toBe(200);
    expect(me.body.data.user.email).toBe(creds.email);
  });

  it('blocks protected route without token', async () => {
    const res = await request(app).get(`${api}/auth/me`);
    expect(res.status).toBe(401);
  });
});
