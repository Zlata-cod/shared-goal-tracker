import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app';
import { resetState } from '../src/store';

const app = createApp();

beforeEach(() => {
  resetState();
});

describe('API /api/contributions', () => {
  it('creates contribution with valid body', async () => {
    const res = await request(app)
      .post('/api/contributions')
      .send({ participantId: 'a', amount: 100 });
    expect(res.status).toBe(201);
    expect(res.body).toEqual({ participantId: 'a', amount: 100 });
  });

  it('rejects missing amount', async () => {
    const res = await request(app)
      .post('/api/contributions')
      .send({ participantId: 'a' });
    expect(res.status).toBe(400);
  });

  it('rejects negative amount', async () => {
    const res = await request(app)
      .post('/api/contributions')
      .send({ participantId: 'a', amount: -5 });
    expect(res.status).toBe(400);
  });
});

describe('API /api/summary', () => {
  it('returns correct totals after contributions', async () => {
    await request(app).post('/api/goal').send({ goal: 1000 });
    await request(app)
      .post('/api/contributions')
      .send({ participantId: 'a', amount: 200 });
    await request(app)
      .post('/api/contributions')
      .send({ participantId: 'b', amount: 300 });

    const res = await request(app).get('/api/summary');
    expect(res.status).toBe(200);
    expect(res.body.total).toBe(500);
    expect(res.body.progressPercent).toBe(50);
    expect(res.body.remaining).toBe(500);
    expect(res.body.perParticipant).toEqual({ a: 200, b: 300 });
  });
});
