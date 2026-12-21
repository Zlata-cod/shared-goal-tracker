export type Summary = {
  goal: number;
  total: number;
  remaining: number;
  progressPercent: number;
  perParticipant: Record<string, number>;
  shares: Record<string, number>;
};

export const DEFAULT_SERVER = 'http://localhost:3000';
export const SERVER_KEY = 'shared-goal-tracker-server';

export function normalizeServerAddress(value: string): string {
  const trimmed = value.trim().replace(/\/+$/, '');
  if (!trimmed) throw new Error('Укажите адрес сервера');
  const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `http://${trimmed}`;
  let parsed: URL;
  try { parsed = new URL(withProtocol); }
  catch { throw new Error('Введите корректный адрес, например localhost:3000'); }
  if (!['http:', 'https:'].includes(parsed.protocol) || !parsed.host) {
    throw new Error('Адрес должен начинаться с http:// или https://');
  }
  return withProtocol;
}

async function request<T>(server: string, path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${server}${path}`, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...(init?.headers || {}) }
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.error || `Ошибка сервера: ${response.status}`);
  return body as T;
}

export const api = {
  health: (server: string) => request<{status:string}>(server, '/api/health'),
  setGoal: (server: string, goal: number) =>
    request(server, '/api/goal', { method: 'POST', body: JSON.stringify({ goal }) }),
  addParticipant: (server: string, id: string) =>
    request(server, '/api/participants', { method: 'POST', body: JSON.stringify({ id }) }),
  addContribution: (server: string, participantId: string, amount: number) =>
    request(server, '/api/contributions', {
      method: 'POST', body: JSON.stringify({ participantId, amount })
    }),
  summary: (server: string) => request<Summary>(server, '/api/summary')
};