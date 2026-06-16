/**
 * @file src/app/api/sync/route.ts
 * @description Receives batched offline updates (IndexedDB Sync Queue) and 
 * processes them into MongoDB efficiently using BulkWrite operations.
 */

import { NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import { StudySession, UserProfile } from '@/lib/dbSchema';
import { SyncQueueItem } from '@/types';

export async function POST(request: Request) {
  try {
    await dbConnect();
    
    const body = await request.json();
    const { batch, clerkUserId = 'student_default_id' } = body as { batch: SyncQueueItem[], clerkUserId?: string };

    if (!batch || !Array.isArray(batch)) {
      return NextResponse.json({ error: 'Invalid sync payload format.' }, { status: 400 });
    }

    // Process 'UPSERT_STATE' actions and 'SESSION_COMPLETE' actions separately
    const completedSessions = batch.filter(item => item.action === 'SESSION_COMPLETE');
    const stateUpdates = batch.filter(item => item.action === 'UPSERT_STATE');

    // 1. Process new study sessions
    if (completedSessions.length > 0) {
      const sessionDocs = completedSessions.map(item => ({
        ...item.payload.session,
        clerkUserId,
      }));
      await StudySession.insertMany(sessionDocs);
    }

    // 2. Process rolling state updates (Updates Global Analytics)
    // In a real scenario, you'd map these to a dedicated UserQuestionState collection.
    // Here we update the global aggregates dynamically based on the local states synced.
    if (stateUpdates.length > 0) {
      let newlyLearned = 0;
      let newlyNeedToLearn = 0;
      let newHesitations = 0;

      stateUpdates.forEach(item => {
        if (item.payload.state?.status === 'learned') newlyLearned++;
        if (item.payload.state?.status === 'need_to_learn') newlyNeedToLearn++;
        if (item.payload.state?.isHesitant) newHesitations++;
      });

      await UserProfile.findOneAndUpdate(
        { clerkUserId },
        { 
          $inc: { 
            'globalAnalytics.totalLearned': newlyLearned,
            'globalAnalytics.totalNeedToLearn': newlyNeedToLearn,
            'globalAnalytics.totalHesitant': newHesitations
          } 
        },
        { upsert: true, new: true } // Create profile if it doesn't exist
      );
    }

    return NextResponse.json({ 
      success: true, 
      syncedItems: batch.length 
    }, { status: 200 });

  } catch (error) {
    console.error('Sync Engine Error:', error);
    return NextResponse.json({ error: 'Failed to synchronize local state.' }, { status: 500 });
  }
}