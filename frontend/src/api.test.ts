import { describe, it, expect, vi, afterEach } from 'vitest';
import { normalizeServerAddress, SERVER_KEY, api } from './api';

describe('normalizeServerAddress', () => {
  it('adds http protocol when it is omitted', () => {
    expect(normalizeServerAddress('localhost:3000')).toBe('http://localhost:3000');
  });
  it('removes trailing slashes', () => {
    expect(normalizeServerAddress('http://localhost:3000/')).toBe('http://localhost:3000');
  });
  it('rejects an empty address', () => {
    expect(() => normalizeServerAddress('  ')).toThrow('Укажите адрес сервера');
  });
  it('rejects malformed addresses', () => {
    expect(() => normalizeServerAddress('not a server')).toThrow();
  });
});

describe('API requests', () => {
  afterEach(() => vi.restoreAllMocks());
  it('sends a goal to the correct endpoint', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ ok: true }), { status: 201 })
    );
    await api.setGoal('http://localhost:3000', 1000);
    expect(fetchMock).toHaveBeenCalledWith('http://localhost:3000/api/goal', expect.objectContaining({
      method: 'POST', body: JSON.stringify({ goal: 1000 })
    }));
  });
  it('returns summary data', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(JSON.stringify({
      goal: 1000, total: 200, remaining: 800, progressPercent: 20,
      perParticipant: { a: 200 }, shares: { a: 1 }
    }), { status: 200 }));
    await expect(api.summary('http://localhost:3000')).resolves.toMatchObject({ total: 200, remaining: 800 });
  });
  it('throws an error for an unsuccessful response', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(JSON.stringify({ error: 'Bad request' }), { status: 400 }));
    await expect(api.summary('http://localhost:3000')).rejects.toThrow('Bad request');
  });
});

describe('local storage key', () => {
  it('uses a stable key for the saved server address', () => {
    expect(SERVER_KEY).toBe('shared-goal-tracker-server');
  });
});