import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import request from 'supertest';
import { createApp } from '../server.js';
import { env } from '../config/env.js';

describe('Admin Authentication Middleware Test Suite', () => {
  const originalAdminKey = env.ADMIN_API_KEY;
  const testApiKey = 'test_secret_admin_key_12345';
  let app: ReturnType<typeof createApp>;

  beforeEach(() => {
    env.ADMIN_API_KEY = testApiKey;
    app = createApp();
  });

  afterEach(() => {
    env.ADMIN_API_KEY = originalAdminKey;
  });

  it('should reject request with 401 when no auth header or admin key is provided', async () => {
    const response = await request(app)
      .put('/api/admin/hotel-settings')
      .send({
        hotelName: 'Test Hotel',
      });

    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toContain('Unauthorized');
  });

  it('should reject request with 401 when invalid Bearer token is provided', async () => {
    const response = await request(app)
      .put('/api/admin/hotel-settings')
      .set('Authorization', 'Bearer wrong_token_value')
      .send({
        hotelName: 'Test Hotel',
      });

    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toContain('Unauthorized');
  });

  it('should reject request with 401 when invalid x-admin-key header is provided', async () => {
    const response = await request(app)
      .put('/api/admin/hotel-settings')
      .set('x-admin-key', 'wrong_token_value')
      .send({
        hotelName: 'Test Hotel',
      });

    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toContain('Unauthorized');
  });

  it('should allow request with valid Bearer token in Authorization header', async () => {
    const response = await request(app)
      .put('/api/admin/hotel-settings')
      .set('Authorization', `Bearer ${testApiKey}`)
      .send({
        hotelName: 'NAMO HOTEL & TRAVEL',
      });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data.hotelName).toBe('NAMO HOTEL & TRAVEL');
  });

  it('should allow request with valid x-admin-key header', async () => {
    const response = await request(app)
      .put('/api/admin/hotel-settings')
      .set('x-admin-key', testApiKey)
      .send({
        hotelName: 'NAMO HOTEL & TRAVEL',
      });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data.hotelName).toBe('NAMO HOTEL & TRAVEL');
  });

  it('should allow request with valid x-api-key header', async () => {
    const response = await request(app)
      .put('/api/admin/hotel-settings')
      .set('x-api-key', testApiKey)
      .send({
        hotelName: 'NAMO HOTEL & TRAVEL',
      });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
  });

  it('should reject with 500 configuration error if server ADMIN_API_KEY is not configured', async () => {
    env.ADMIN_API_KEY = '';

    const response = await request(app)
      .put('/api/admin/hotel-settings')
      .set('Authorization', `Bearer ${testApiKey}`)
      .send({
        hotelName: 'NAMO HOTEL & TRAVEL',
      });

    expect(response.status).toBe(500);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toContain('ADMIN_API_KEY is not configured');
  });
});
