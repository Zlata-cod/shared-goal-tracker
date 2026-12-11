import express from 'express';
import cors from 'cors';
import {
  totalContributed,
  progressPercent,
  perParticipantTotals,
  participantShare,
} from './logic';
import { addContribution, addParticipant, getState, setGoal } from './store';

export function createApp() {
  const app = express();
  app.use(cors());
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  app.post('/api/goal', (req, res) => {
    const { goal } = req.body ?? {};
    if (typeof goal !== 'number' || goal <= 0) {
      return res.status(400).json({ error: 'goal must be a positive number' });
    }
    setGoal(goal);
    return res.status(201).json({ goal });
  });

  app.post('/api/participants', (req, res) => {
    const { id, name } = req.body ?? {};
    if (typeof id !== 'string' || !id || typeof name !== 'string' || !name) {
      return res.status(400).json({ error: 'id and name are required' });
    }
    const p = addParticipant({ id, name });
    return res.status(201).json(p);
  });

  app.post('/api/contributions', (req, res) => {
    const { participantId, amount } = req.body ?? {};
    if (typeof participantId !== 'string' || !participantId) {
      return res.status(400).json({ error: 'participantId is required' });
    }
    if (typeof amount !== 'number' || !isFinite(amount) || amount <= 0) {
      return res.status(400).json({ error: 'amount must be a positive number' });
    }
    const c = addContribution({ participantId, amount });
    return res.status(201).json(c);
  });

  app.get('/api/summary', (_req, res) => {
    const { goal, contributions } = getState();
    const total = totalContributed(contributions);
    const perParticipant = perParticipantTotals(contributions);
    const shares = Object.fromEntries(
      Object.entries(perParticipant).map(([id, sum]) => [
        id,
        participantShare(sum, total),
      ])
    );
    res.json({
      goal,
      total,
      remaining: Math.max(0, goal - total),
      progressPercent: progressPercent(total, goal),
      perParticipant,
      shares,
    });
  });

  return app;
}
