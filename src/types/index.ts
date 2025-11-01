export interface QuestionsMeta {
  version: string;
  locale: string;
  source: string | null;
  license: string | null;
  count: number;
}

export interface Theme {
  id: string;
  label: string;
}

export type SRSState = 'new' | 'learn' | 'review' | 'mastered';

export interface SRS {
  state: SRSState;
  lastSeen: string | null;
  due: string | null;
  streak: number;
}

export type QuestionType = 'mcq' | 'msq' | 'action';

export interface MediaItem {
  type: 'image';
  src: string;
  alt: string;
}

export interface ViVe {
  context: 'interieur' | 'exterieur' | null;
  steps: string[] | null;
  safety: string | null;
}

export interface QuestionItem {
  id: string;
  theme: string;
  themeLabel: string;
  category: 'VI' | 'VE' | 'QSER' | 'Premiers secours';
  type: QuestionType;
  question: string;
  media: MediaItem | null;
  choices: string[] | null;
  correctIndex: number | null;
  correctIndices?: number[] | null;
  answer: string | null;
  answers?: string[] | null;
  answerKind?: 'single' | 'multiple';
  explanation: string | null;
  difficulty: 'easy' | 'medium' | 'hard';
  tags: string[];
  srs: SRS;
  viVe: ViVe | null;
}

export interface QuestionsData {
  meta: QuestionsMeta;
  themes: Theme[];
  items: QuestionItem[];
}

export interface UserProgress {
  questionId: string;
  state: SRSState;
  lastSeen: string;
  due: string;
  streak: number;
  correct: number;
  incorrect: number;
  isFavorite: boolean;
}

export interface SessionHistory {
  id: string;
  date: string;
  type: 'practice' | 'exam';
  themeId?: string;
  questionsCount: number;
  correctCount: number;
  timeSpent: number;
  score: number;
}

export interface UserStats {
  totalAnswered: number;
  totalCorrect: number;
  totalIncorrect: number;
  xp: number;
  level: number;
  streak: number;
  lastActivityDate: string | null;
  byTheme: Record<string, {
    answered: number;
    correct: number;
    mastery: number;
  }>;
}

export interface Badge {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlockedAt: string | null;
}

export interface UserPreferences {
  theme: 'light' | 'dark' | 'system';
  animations: boolean;
  vibrations: boolean;
}

export interface ExamResult {
  sessionId: string;
  date: string;
  questions: Array<{
    questionId: string;
    userAnswer: number | number[] | null;
    isCorrect: boolean;
    timeSpent: number;
  }>;
  score: number;
  totalTime: number;
  passed: boolean;
}
