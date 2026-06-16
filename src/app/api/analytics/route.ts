/**
 * @file src/app/api/analytics/route.ts
 * @description Aggregates long-term history records and generates comparative
 * baseline metrics for the frontend Dashboard's DeltaCharts and MetricCards.
 */

import { NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import { StudySession, UserProfile } from '@/lib/dbSchema';

export async function GET(request: Request) {
  try {
    await dbConnect();

    // In production, extract user ID from auth middleware (e.g., Clerk or NextAuth)
    const { searchParams } = new URL(request.url);
    const clerkUserId = searchParams.get('userId') || 'student_default_id';

    // 1. Fetch Global Static Analytics (Fast)
    const profile = await UserProfile.findOne({ clerkUserId });
    
    // 2. Perform MongoDB Aggregation Pipeline for Temporal Delta Chart
    // Groups recent sessions to show accuracy trends over time
    const timelineMetrics = await StudySession.aggregate([
      { $match: { clerkUserId: clerkUserId } },
      { $sort: { endedAt: 1 } },
      { $limit: 10 }, // Analyze the last 10 sessions for the DeltaChart
      { 
        $project: {
          sessionLabel: { $dateToString: { format: "%m/%d", date: "$endedAt" } },
          accuracyRate: "$summary.accuracy",
          avgResponseTimeMs: "$summary.avgResponseTimeMs"
        }
      }
    ]);

    // Format the response to match the exact interfaces expected by the frontend
    const responsePayload = {
      global: {
        totalLearned: profile?.globalAnalytics?.totalLearned || 0,
        totalNeedToLearn: profile?.globalAnalytics?.totalNeedToLearn || 0,
        totalHesitant: profile?.globalAnalytics?.totalHesitant || 0,
      },
      deltaTimeline: timelineMetrics.length > 0 ? timelineMetrics : [
        { sessionLabel: 'Base', accuracyRate: 0 },
        { sessionLabel: 'Current', accuracyRate: 0 }
      ]
    };

    return NextResponse.json(responsePayload, { status: 200 });

  } catch (error) {
    console.error('Analytics Aggregation Error:', error);
    return NextResponse.json({ error: 'Failed to calculate analytical baseline.' }, { status: 500 });
  }
}