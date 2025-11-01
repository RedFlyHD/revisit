import type { SRSState, UserProgress } from '../types';

const SRS_INTERVALS = {
  new: 0,
  learn: 1,
  review: 3,
  mastered: 7
} as const;

export function calculateNextReview(
  state: SRSState,
  correct: boolean,
  currentStreak: number = 0
): { newState: SRSState; dueDate: Date } {
  const now = new Date();
  let newState = state;
  let daysToAdd = 0;

  if (correct) {
    // Progress forward - requires 5 correct answers to reach mastered
    const newStreak = currentStreak + 1;
    
    switch (state) {
      case 'new':
        newState = 'learn';
        daysToAdd = SRS_INTERVALS.learn;
        break;
      case 'learn':
        if (newStreak >= 2) {
          newState = 'review';
          daysToAdd = SRS_INTERVALS.review;
        } else {
          newState = 'learn';
          daysToAdd = SRS_INTERVALS.learn;
        }
        break;
      case 'review':
        if (newStreak >= 5) {
          newState = 'mastered';
          daysToAdd = SRS_INTERVALS.mastered;
        } else {
          newState = 'review';
          daysToAdd = SRS_INTERVALS.review;
        }
        break;
      case 'mastered':
        daysToAdd = 14; // Increase interval
        break;
    }
  } else {
    // Go back and reset streak
    if (state !== 'new') {
      newState = 'learn';
      daysToAdd = SRS_INTERVALS.learn;
    } else {
      daysToAdd = 0; // Retry immediately
    }
  }

  const dueDate = new Date(now.getTime() + daysToAdd * 24 * 60 * 60 * 1000);
  return { newState, dueDate };
}

export function shouldReview(progress: UserProgress | undefined): boolean {
  if (!progress || !progress.due) return true;
  return new Date(progress.due) <= new Date();
}

export function getDueCount(progressMap: Map<string, UserProgress>): number {
  let count = 0;
  const now = new Date();
  progressMap.forEach(progress => {
    if (!progress.due || new Date(progress.due) <= now) {
      count++;
    }
  });
  return count;
}

export function calculateMastery(correct: number, total: number): number {
  if (total === 0) return 0;
  return Math.round((correct / total) * 100);
}

export function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function vibrate(pattern: number | number[] = 50) {
  if ('vibrate' in navigator) {
    navigator.vibrate(pattern);
  }
}
