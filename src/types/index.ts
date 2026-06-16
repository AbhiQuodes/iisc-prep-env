/**
 * @file src/types/index.ts
 * @description Global TypeScript definitions for the IISc Exam Preparation Platform.
 * Houses strict definitions for questions, local-first states, sync layers, and analytical models.
 */

// ==========================================
// 1. CORE QUESTION TYPE definitions
// ==========================================
export interface Question {
  id: string; // Maps to MongoDB ObjectId string or client-generated UUID
  text: string;
  options: string[];
  correctAnswer: string;
  category: string; // e.g., "Excel Operations", "Networking Protocols"
  tags: string[];
  createdAt?: string | Date;
}

// ==========================================
// 2. STATE & USER SELECTIONS DATA TYPES
// ==========================================
export type LearningStatus = 'unattempted' | 'learned' | 'need_to_learn';
export type UserRatingCategory = 'easy' | 'medium' | 'hard' | 'need_to_learn';

export interface UserQuestionState {
  questionId: string;
  status: LearningStatus;
  userRating: UserRatingCategory | null;
  personalComments: string;
  responseTimeMs: number;
  isHesitant: boolean; // Flagged automatically if correct but slower than threshold
  lastUpdated: number; // UNIX timestamp
}

// ==========================================
// 3. SELECTION & TESTING INTERFACE CUSTOMIZATION
// ==========================================
export interface UserPreferences {
  preferredOptionCount: number; // Supports dynamic visual masking (1 to 4 options)
  theme: 'dark' | 'light' | 'glassmorphism';
  cognitiveHesitancyThresholdMs: number; // Time limit before labeling a question "Hesitant"
}

export interface UserProfile {
  clerkUserId: string;
  email: string;
  preferences: UserPreferences;
  globalAnalytics: GlobalAnalyticsSummary;
}

// ==========================================
// 4. ANALYTICS & HISTORICAL PERFORMANCE TRACKING
// ==========================================
export interface GlobalAnalyticsSummary {
  totalLearned: number;
  totalNeedToLearn: number;
  totalHesitant: number;
  overallAccuracy: number;
  avgResponseTimeMs: number;
}

export interface QuestionAttempt {
  questionId: string;
  isCorrect: boolean;
  responseTimeMs: number;
  isHesitant: boolean;
  userRating: UserRatingCategory;
  personalComments: string;
  attemptedAt: string | Date;
}

export interface StudySession {
  id?: string;
  clerkUserId: string;
  sessionType: 'practice' | 'mock' | 'revision';
  attempts: QuestionAttempt[];
  summary: {
    score: number;
    accuracy: number;
    avgResponseTimeMs: number;
  };
  startedAt: string | Date;
  endedAt: string | Date;
}

// ==========================================
// 5. LOCAL-FIRST OFFLINE SYNC INTERFACES
// ==========================================
export type SyncActionType = 'UPSERT_STATE' | 'SESSION_COMPLETE';

export interface SyncQueueItem {
  id?: number; // Auto-incrementing primary key inside local browser IndexedDB
  action: SyncActionType;
  payload: {
    questionId?: string;
    state?: Partial<UserQuestionState>;
    session?: Partial<StudySession>;
  };
  timestamp: number;
}