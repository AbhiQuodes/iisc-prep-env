/**
 * @file src/app/api/upload/route.ts
 * @description Handles the ingestion of the master Markdown file. Parses Q&A pairs,
 * dynamically generates multiple-choice options using category-specific distractors,
 * and bulk inserts the documents into MongoDB for high performance.
 */

import { NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import { Question } from '@/lib/dbSchema';

// Utility to shuffle arrays (Fisher-Yates algorithm)
function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export async function POST(request: Request) {
  try {
    await dbConnect();

    const formData = await request.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json({ error: 'No Markdown file provided.' }, { status: 400 });
    }

    const text = await file.text();
    const lines = text.split('\n');

    const parsedQuestions: { text: string; correctAnswer: string; category: string }[] = [];
    let currentCategory = 'General Computer Applications'; // Fallback category
    let currentQText = '';

    // Regex patterns matching your specific Markdown format
    const categoryRegex = /^##\s+SECTION\s+\d+:\s*(.*?)\s*(?:\(|$)/i;
    const questionRegex = /^\*\*Q\d+\.\*\*\s+(.*)/i;
    const answerRegex = /^\*\*A\.\*\*\s+(.*)/i;

    // 1. First Pass: Parse all lines into structured Q&A pairs
    for (const line of lines) {
      const cleanLine = line.trim();
      if (!cleanLine) continue;

      const categoryMatch = cleanLine.match(categoryRegex);
      if (categoryMatch) {
        currentCategory = categoryMatch[1].trim();
        continue;
      }

      const qMatch = cleanLine.match(questionRegex);
      if (qMatch) {
        currentQText = qMatch[1].trim();
        continue;
      }

      const aMatch = cleanLine.match(answerRegex);
      if (aMatch && currentQText) {
        parsedQuestions.push({
          text: currentQText,
          correctAnswer: aMatch[1].trim(),
          category: currentCategory,
        });
        currentQText = ''; // Reset for the next question
      }
    }

    if (parsedQuestions.length === 0) {
      return NextResponse.json({ error: 'Failed to parse any questions. Check file format.' }, { status: 400 });
    }

    // Group answers by category to generate plausible distractors
    const answersByCategory: Record<string, string[]> = {};
    parsedQuestions.forEach(q => {
      if (!answersByCategory[q.category]) {
        answersByCategory[q.category] = [];
      }
      answersByCategory[q.category].push(q.correctAnswer);
    });

    // 2. Second Pass: Format into strict schemas with 4 randomized options
    const finalDocuments = parsedQuestions.map(q => {
      const categoryAnswers = answersByCategory[q.category];
      // Filter out the correct answer to find valid distractors
      const possibleDistractors = categoryAnswers.filter(a => a !== q.correctAnswer);
      
      // Select 3 random distractors
      const shuffledDistractors = shuffleArray(possibleDistractors).slice(0, 3);
      
      // If a category has fewer than 4 total questions, duplicate some distractors (edge case safety)
      while (shuffledDistractors.length < 3) {
        shuffledDistractors.push(`None of the above (${Math.random().toString(36).substring(7)})`);
      }

      // Combine and shuffle the final 4 options
      const options = shuffleArray([q.correctAnswer, ...shuffledDistractors]);

      return {
        text: q.text,
        options: options,
        correctAnswer: q.correctAnswer,
        category: q.category,
        tags: [q.category.split(' ')[0].toLowerCase()] // Create a basic searchable tag
      };
    });

    // 3. Clear existing questions (optional: remove if appending is preferred)
    await Question.deleteMany({});

    // 4. Bulk insert for maximum MongoDB performance
    const result = await Question.insertMany(finalDocuments);

    return NextResponse.json({ 
      success: true, 
      message: `Successfully ingested ${result.length} questions.`,
      sample: result[0]
    }, { status: 201 });

  } catch (error: any) {
    console.error('Upload Error:', error);
    return NextResponse.json({ error: 'Internal Server Error during ingestion.' }, { status: 500 });
  }
}