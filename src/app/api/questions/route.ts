/**
 * @file src/app/api/questions/route.ts
 * @description API endpoint to fetch all ingested questions from MongoDB.
 */

import { NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import { Question } from '@/lib/dbSchema';

export async function GET() {
  try {
    await dbConnect();
    
    // Fetch all questions. Using .lean() for faster read-only performance
    const dbQuestions = await Question.find({}).lean();

    // Map MongoDB _id object to standard string id for the frontend types
    const formattedQuestions = dbQuestions.map((q: any) => ({
      id: q._id.toString(),
      text: q.text,
      options: q.options,
      correctAnswer: q.correctAnswer,
      category: q.category,
      tags: q.tags || []
    }));

    return NextResponse.json({ questions: formattedQuestions }, { status: 200 });
  } catch (error) {
    console.error('Failed to fetch questions:', error);
    return NextResponse.json({ error: 'Failed to fetch questions from database.' }, { status: 500 });
  }
}