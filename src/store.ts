import { Contribution } from './logic';

export interface Participant {
  id: string;
  name: string;
}

export interface GoalState {
  goal: number;
  participants: Participant[];
  contributions: Contribution[];
}

const state: GoalState = {
  goal: 0,
  participants: [],
  contributions: [],
};

export function setGoal(goal: number): GoalState {
  state.goal = goal;
  return state;
}

export function addParticipant(p: Participant): Participant {
  state.participants.push(p);
  return p;
}

export function addContribution(c: Contribution): Contribution {
  state.contributions.push(c);
  return c;
}

export function getState(): GoalState {
  return state;
}

export function resetState(): void {
  state.goal = 0;
  state.participants = [];
  state.contributions = [];
}
