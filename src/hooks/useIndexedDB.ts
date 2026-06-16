/**
 * @file src/hooks/useIndexedDB.ts
 * @description Direct local-first wrapper for browser storage access. 
 * Handles translating UI types (null/booleans) to IndexedDB safe types (strings/numbers).
 */

'use client';

import { useCallback } from 'react';
import { db, LocalState } from '@/lib/indexeddb-config';
import { UserQuestionState, LearningStatus, UserRatingCategory } from '@/types';

export function useIndexedDB() {
  
  const upsertQuestionState = useCallback(async (
    questionId: string, 
    updates: Partial<UserQuestionState>
  ) => {
    if (!db) return; // Guard for SSR environments

    try {
      await db.transaction('rw', [db.states, db.syncQueue], async () => {
        // 1. Fetch existing state
        const existingLocalState = await db?.states.get(questionId);
        
        // 2. Merge updates, prioritizing the incoming updates
        const mergedUIState: UserQuestionState = {
          questionId,
          status: existingLocalState?.status || 'unattempted',
          // Translate existing Dexie string back to UI null if it was empty
          userRating: existingLocalState?.userRating === '' 
            ? null 
            : (existingLocalState?.userRating as UserRatingCategory | null),
          personalComments: existingLocalState?.personalComments || '',
          // Translate existing Dexie number back to UI boolean
          isHesitant: existingLocalState?.isHesitant === 1,
          responseTimeMs: existingLocalState?.responseTimeMs || 0,
          lastUpdated: Date.now(),
          ...updates // Apply the new changes from the UI
        };

        // 3. Translate the merged UI state back into Dexie-safe LocalState format
        const localStateToSave: LocalState = {
          questionId: mergedUIState.questionId,
          status: mergedUIState.status,
          personalComments: mergedUIState.personalComments,
          responseTimeMs: mergedUIState.responseTimeMs,
          lastUpdated: mergedUIState.lastUpdated,
          // Convert null to empty string for safe DB indexing
          userRating: mergedUIState.userRating === null ? '' : mergedUIState.userRating,
          // Convert boolean to 1 or 0 for safe DB indexing
          isHesitant: mergedUIState.isHesitant ? 1 : 0 
        };

        // 4. Save to local IndexedDB instantly
        await db?.states.put(localStateToSave);

        // 5. Push to the background Sync Queue for MongoDB persistence
        await db?.syncQueue.add({
          action: 'UPSERT_STATE',
          // Send the UI state payload so the backend receives clean booleans/nulls
          payload: { questionId, state: mergedUIState },
          timestamp: Date.now()
        });
      });
    } catch (error) {
      console.error('Failed to upsert question state into IndexedDB:', error);
    }
  }, []);

  const getQuestionState = useCallback(async (questionId: string): Promise<UserQuestionState | undefined> => {
    if (!db) return undefined;
    try {
      const localState = await db.states.get(questionId);
      if (!localState) return undefined;

      // Translate Dexie format back to UI format before returning
      return {
        questionId: localState.questionId,
        status: localState.status,
        personalComments: localState.personalComments,
        responseTimeMs: localState.responseTimeMs,
        lastUpdated: localState.lastUpdated,
        userRating: localState.userRating === '' ? null : (localState.userRating as UserRatingCategory),
        isHesitant: localState.isHesitant === 1
      };
    } catch (error) {
      console.error('Failed to retrieve question state:', error);
      return undefined;
    }
  }, []);

  const getAllStatesMap = useCallback(async (): Promise<Record<string, LearningStatus>> => {
    if (!db) return {};
    try {
      const allStates = await db.states.toArray();
      const stateMap: Record<string, LearningStatus> = {};
      allStates.forEach(state => {
        stateMap[state.questionId] = state.status;
      });
      return stateMap;
    } catch (error) {
      console.error('Failed to build states map:', error);
      return {};
    }
  }, []);

  return {
    upsertQuestionState,
    getQuestionState,
    getAllStatesMap
  };
}