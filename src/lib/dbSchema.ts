import mongoose, { Schema, Document, Model } from 'mongoose';

// ==========================================
// 1. QUESTION SCHEMA
// ==========================================
export interface IQuestion extends Document {
  text: string;
  options: string[];
  correctAnswer: string;
  category: string; // e.g., "Excel Operations", "Networking"
  tags: string[];
  createdAt: Date;
}

const QuestionSchema: Schema = new Schema<IQuestion>({
  text: { type: String, required: true, trim: true },
  options: { type: [String], required: true },
  correctAnswer: { type: String, required: true },
  category: { type: String, required: true, index: true },
  tags: [{ type: String, index: true }],
  createdAt: { type: Date, default: Date.now }
});

// ==========================================
// 2. USER PROFILE & SETTINGS SCHEMA
// ==========================================
export interface IUserProfile extends Document {
  clerkUserId: string; // Or custom student tracking ID
  email: string;
  preferences: {
    preferredOptionCount: number; // For customizing visible options (1 to 4)
    theme: 'dark' | 'light' | 'glassmorphism';
  };
  globalAnalytics: {
    totalLearned: number;
    totalNeedToLearn: number;
    totalHesitant: number;
  };
  updatedAt: Date;
}

const UserProfileSchema: Schema = new Schema<IUserProfile>({
  clerkUserId: { type: String, required: true, unique: true, index: true },
  email: { type: String, required: true },
  preferences: {
    preferredOptionCount: { type: Number, default: 4, min: 1, max: 4 },
    theme: { type: String, default: 'glassmorphism' }
  },
  globalAnalytics: {
    totalLearned: { type: Number, default: 0 },
    totalNeedToLearn: { type: Number, default: 0 },
    totalHesitant: { type: Number, default: 0 }
  },
  updatedAt: { type: Date, default: Date.now }
});

// ==========================================
// 3. COGNITIVE INTERACTION & HISTORY SCHEMA
// ==========================================
export interface IQuestionAttempt {
  questionId: mongoose.Types.ObjectId;
  isCorrect: boolean;
  responseTimeMs: number;
  isHesitant: boolean; // Flagged by the cognitive timer hook
  userRating: 'easy' | 'medium' | 'hard' | 'need_to_learn';
  personalComments: string;
  attemptedAt: Date;
}

export interface IStudySession extends Document {
  clerkUserId: string;
  sessionType: 'practice' | 'mock' | 'revision';
  attempts: IQuestionAttempt[];
  summary: {
    score: number;
    accuracy: number;
    avgResponseTimeMs: number;
  };
  startedAt: Date;
  endedAt: Date;
}

const QuestionAttemptSchema = new Schema<IQuestionAttempt>({
  questionId: { type: Schema.Types.ObjectId, ref: 'Question', required: true },
  isCorrect: { type: Boolean, required: true },
  responseTimeMs: { type: Number, required: true },
  isHesitant: { type: Boolean, required: true },
  userRating: { type: String, enum: ['easy', 'medium', 'hard', 'need_to_learn'], required: true },
  personalComments: { type: String, default: '' },
  attemptedAt: { type: Date, default: Date.now }
});

const StudySessionSchema: Schema = new Schema<IStudySession>({
  clerkUserId: { type: String, required: true, index: true },
  sessionType: { type: String, enum: ['practice', 'mock', 'revision'], required: true },
  attempts: [QuestionAttemptSchema],
  summary: {
    score: { type: Number, default: 0 },
    accuracy: { type: Number, default: 0 },
    avgResponseTimeMs: { type: Number, default: 0 }
  },
  startedAt: { type: Date, default: Date.now },
  endedAt: { type: Date, default: Date.now }
});

// Prevent model overwrite compile errors during Next.js hot reloads
export const Question: Model<IQuestion> = mongoose.models.Question || mongoose.model<IQuestion>('Question', QuestionSchema);
export const UserProfile: Model<IUserProfile> = mongoose.models.UserProfile || mongoose.model<IUserProfile>('UserProfile', UserProfileSchema);
export const StudySession: Model<IStudySession> = mongoose.models.StudySession || mongoose.model<IStudySession>('StudySession', StudySessionSchema);