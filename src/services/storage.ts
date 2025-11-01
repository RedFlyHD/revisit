import type {
  UserProgress,
  UserStats,
  UserPreferences,
  SessionHistory,
  Badge,
  ExamResult
} from '../types';

const STORAGE_VERSION = '1.1';
const STORAGE_KEYS = {
  VERSION: 'revisit_version',
  PROGRESS: 'revisit_progress',
  STATS: 'revisit_stats',
  PREFERENCES: 'revisit_preferences',
  HISTORY: 'revisit_history',
  BADGES: 'revisit_badges',
  EXAM_RESULTS: 'revisit_exam_results'
} as const;

class StorageService {
  constructor() {
    this.checkVersion();
  }

  private checkVersion(): void {
    const storedVersion = localStorage.getItem(STORAGE_KEYS.VERSION);
    if (storedVersion !== STORAGE_VERSION) {
      console.log('Version mismatch, clearing storage');
      this.clearAll();
      localStorage.setItem(STORAGE_KEYS.VERSION, STORAGE_VERSION);
    }
  }

  private notifyChange(): void {
    // Dispatch custom event to notify listeners
    window.dispatchEvent(new Event('revisit-storage-change'));
  }

  // Progress
  getProgress(): Map<string, UserProgress> {
    const data = localStorage.getItem(STORAGE_KEYS.PROGRESS);
    if (!data) return new Map();
    try {
      const obj = JSON.parse(data);
      return new Map(Object.entries(obj));
    } catch {
      return new Map();
    }
  }

  saveProgress(progress: Map<string, UserProgress>): void {
    const obj = Object.fromEntries(progress);
    localStorage.setItem(STORAGE_KEYS.PROGRESS, JSON.stringify(obj));
    this.notifyChange();
  }

  updateProgress(questionId: string, update: Partial<UserProgress>): void {
    const progress = this.getProgress();
    const current = progress.get(questionId) || {
      questionId,
      state: 'new' as const,
      lastSeen: new Date().toISOString(),
      due: new Date().toISOString(),
      streak: 0,
      correct: 0,
      incorrect: 0,
      isFavorite: false
    };
    progress.set(questionId, { ...current, ...update });
    this.saveProgress(progress);
  }

  // Stats
  getStats(): UserStats {
    const data = localStorage.getItem(STORAGE_KEYS.STATS);
    if (!data) {
      return {
        totalAnswered: 0,
        totalCorrect: 0,
        totalIncorrect: 0,
        xp: 0,
        level: 1,
        streak: 0,
        lastActivityDate: null,
        byTheme: {}
      };
    }
    try {
      return JSON.parse(data);
    } catch {
      return {
        totalAnswered: 0,
        totalCorrect: 0,
        totalIncorrect: 0,
        xp: 0,
        level: 1,
        streak: 0,
        lastActivityDate: null,
        byTheme: {}
      };
    }
  }

  saveStats(stats: UserStats): void {
    localStorage.setItem(STORAGE_KEYS.STATS, JSON.stringify(stats));
    this.notifyChange();
  }

  // Preferences
  getPreferences(): UserPreferences {
    const data = localStorage.getItem(STORAGE_KEYS.PREFERENCES);
    if (!data) {
      return {
        theme: 'system',
        animations: true,
        vibrations: true
      };
    }
    try {
      return JSON.parse(data);
    } catch {
      return {
        theme: 'system',
        animations: true,
        vibrations: true
      };
    }
  }

  savePreferences(prefs: UserPreferences): void {
    localStorage.setItem(STORAGE_KEYS.PREFERENCES, JSON.stringify(prefs));
    this.notifyChange();
  }

  // History
  getHistory(): SessionHistory[] {
    const data = localStorage.getItem(STORAGE_KEYS.HISTORY);
    if (!data) return [];
    try {
      return JSON.parse(data);
    } catch {
      return [];
    }
  }

  addHistory(session: SessionHistory): void {
    const history = this.getHistory();
    history.unshift(session);
    // Keep last 50 sessions
    if (history.length > 50) history.length = 50;
    localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(history));
    this.notifyChange();
  }

  // Badges
  getBadges(): Badge[] {
    const data = localStorage.getItem(STORAGE_KEYS.BADGES);
    if (!data) return this.getDefaultBadges();
    try {
      return JSON.parse(data);
    } catch {
      return this.getDefaultBadges();
    }
  }

  saveBadges(badges: Badge[]): void {
    localStorage.setItem(STORAGE_KEYS.BADGES, JSON.stringify(badges));
    this.notifyChange();
  }

  unlockBadge(badgeId: string): void {
    const badges = this.getBadges();
    const badge = badges.find(b => b.id === badgeId);
    if (badge && !badge.unlockedAt) {
      badge.unlockedAt = new Date().toISOString();
      this.saveBadges(badges);
    }
  }

  private getDefaultBadges(): Badge[] {
    return [
      {
        id: 'perfect',
        title: 'Sans faute',
        description: '10 bonnes réponses d\'affilée',
        icon: '🎯',
        unlockedAt: null
      },
      {
        id: 'sprinter',
        title: 'Sprinteur',
        description: 'Terminer un examen en moins de 20 minutes',
        icon: '⚡',
        unlockedAt: null
      },
      {
        id: 'signalization-master',
        title: 'Maître Signalisation',
        description: '100% sur le thème Signalisation',
        icon: '🚦',
        unlockedAt: null
      },
      {
        id: 'comeback',
        title: 'Comeback',
        description: 'Réussir après 3 échecs consécutifs',
        icon: '💪',
        unlockedAt: null
      },
      {
        id: 'streak-7',
        title: 'Régulier',
        description: '7 jours consécutifs',
        icon: '🔥',
        unlockedAt: null
      },
      {
        id: 'level-10',
        title: 'Expert',
        description: 'Atteindre le niveau 10',
        icon: '👑',
        unlockedAt: null
      }
    ];
  }

  // Exam results
  getExamResults(): ExamResult[] {
    const data = localStorage.getItem(STORAGE_KEYS.EXAM_RESULTS);
    if (!data) return [];
    try {
      return JSON.parse(data);
    } catch {
      return [];
    }
  }

  addExamResult(result: ExamResult): void {
    const results = this.getExamResults();
    results.unshift(result);
    if (results.length > 20) results.length = 20;
    localStorage.setItem(STORAGE_KEYS.EXAM_RESULTS, JSON.stringify(results));
    this.notifyChange();
  }

  clearAll(): void {
    Object.values(STORAGE_KEYS).forEach(key => {
      localStorage.removeItem(key);
    });
    this.notifyChange();
  }

  resetAll(): void {
    // Reset all data to initial state but keep version
    this.clearAll();
    localStorage.setItem(STORAGE_KEYS.VERSION, STORAGE_VERSION);
    this.notifyChange();
  }
}

export const storage = new StorageService();
