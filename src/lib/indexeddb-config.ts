import Dexie, { type Table } from 'dexie';

// Type definitions matching the server-side structures for sync alignment
export interface LocalQuestion {
  id?: string; // Client-side string identifier (maps to MongoDB ObjectId or generated uuid)
  text: string;
  options: string[];
  correctAnswer: string;
  category: string;
  tags: string[];
}

export interface LocalState {
  questionId: string;
  status: 'unattempted' | 'learned' | 'need_to_learn';
  userRating: 'easy' | 'medium' | 'hard' | 'need_to_learn' | '';
  personalComments: string;
  responseTimeMs: number;
  isHesitant: number; // 0 for false, 1 for true (Dexie indexing friendly)
  lastUpdated: number; // Timestamp
}

export interface SyncQueueItem {
  id?: number; // Auto-incrementing primary key for the queue
  action: 'UPSERT_STATE' | 'SESSION_COMPLETE';
  payload: any;
  timestamp: number;
}

class PrepHouseDatabase extends Dexie {
  questions!: Table<LocalQuestion, string>;
  states!: Table<LocalState, string>;
  syncQueue!: Table<SyncQueueItem, number>;

  constructor() {
    super('PrepHouseDatabase');
    
    // Define the structural schema index patterns
    // ++ indicates auto-incrementing primary keys
    this.version(1).stores({
      questions: 'id, category, *tags',
      states: 'questionId, status, userRating, isHesitant, lastUpdated',
      syncQueue: '++id, action, timestamp'
    });
  }

  /**
   * Helper utility to safely clear all indexed structures 
   * when a user resets data or logs out.
   */
  async clearAllUserData() {
    await this.transaction('rw', [this.states, this.syncQueue], async () => {
      await this.states.clear();
      await this.syncQueue.clear();
    });
  }
}

// Instantiate database singleton instance safely in a browser environment
const db = typeof window !== 'undefined' ? new PrepHouseDatabase() : null;

export { db };