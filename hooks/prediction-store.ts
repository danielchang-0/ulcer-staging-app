import { useSyncExternalStore } from 'react';

let currentProbs: number[] | null = null;
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function setPredictionProbs(probs: number[] | null) {
  currentProbs = probs;
  listeners.forEach((fn) => fn());
}

export function usePredictionProbs() {
  return useSyncExternalStore(subscribe, () => currentProbs);
}
