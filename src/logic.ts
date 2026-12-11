export interface Contribution {
  participantId: string;
  amount: number;
}

export function totalContributed(contributions: Contribution[]): number {
  return contributions.reduce((sum, c) => sum + c.amount, 0);
}

export function progressPercent(total: number, goal: number): number {
  if (goal <= 0) return 0;
  const percent = (total / goal) * 100;
  return Math.min(100, Math.round(percent * 100) / 100);
}

export function perParticipantTotals(
  contributions: Contribution[]
): Record<string, number> {
  return contributions.reduce<Record<string, number>>((acc, c) => {
    acc[c.participantId] = (acc[c.participantId] ?? 0) + c.amount;
    return acc;
  }, {});
}

export function participantShare(partTotal: number, total: number): number {
  if (total <= 0) return 0;
  return Math.round((partTotal / total) * 10000) / 10000;
}
