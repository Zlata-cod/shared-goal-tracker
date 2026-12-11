import { describe, it, expect } from 'vitest';
import {
  totalContributed,
  progressPercent,
  perParticipantTotals,
  participantShare,
} from '../src/logic';

describe('totalContributed', () => {
  it('returns 0 for empty list', () => {
    expect(totalContributed([])).toBe(0);
  });
  it('sums amounts', () => {
    expect(
      totalContributed([
        { participantId: 'a', amount: 100 },
        { participantId: 'b', amount: 250 },
      ])
    ).toBe(350);
  });
});

describe('progressPercent', () => {
  it('computes percentage', () => {
    expect(progressPercent(500, 1000)).toBe(50);
  });
  it('caps at 100 when over goal', () => {
    expect(progressPercent(1200, 1000)).toBe(100);
  });
  it('returns 0 when goal <= 0', () => {
    expect(progressPercent(100, 0)).toBe(0);
  });
});

describe('perParticipantTotals', () => {
  it('groups by participant', () => {
    expect(
      perParticipantTotals([
        { participantId: 'a', amount: 100 },
        { participantId: 'a', amount: 50 },
        { participantId: 'b', amount: 25 },
      ])
    ).toEqual({ a: 150, b: 25 });
  });
});

describe('participantShare', () => {
  it('returns 0 when total is 0', () => {
    expect(participantShare(10, 0)).toBe(0);
  });
  it('computes share', () => {
    expect(participantShare(25, 100)).toBe(0.25);
  });
  it('shares sum to 1', () => {
    const shares = [participantShare(30, 100), participantShare(70, 100)];
    expect(shares.reduce((a, b) => a + b, 0)).toBeCloseTo(1);
  });
});
