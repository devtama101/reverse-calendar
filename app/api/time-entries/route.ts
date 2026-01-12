import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/middleware';
import { startOfWeek, endOfWeek, differenceInMinutes } from 'date-fns';

const timeEntrySchema = z.object({
  description: z.string().min(1, 'Description is required'),
  startTime: z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/, 'Invalid start time format'),
  endTime: z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/, 'Invalid end time format'),
  categoryId: z.string().min(1, 'Category is required'),
});

// GET all time entries for current user
export async function GET(request: NextRequest) {
  try {
    const user = await requireAuth();

    const { searchParams } = new URL(request.url);
    const categoryId = searchParams.get('categoryId');
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');

    const where: any = {
      userId: user.userId,
    };

    if (categoryId) {
      where.categoryId = categoryId;
    }

    if (startDate || endDate) {
      where.startTime = {};
      if (startDate) where.startTime.gte = new Date(startDate);
      if (endDate) where.startTime.lte = new Date(endDate);
    }

    const entries = await prisma.timeEntry.findMany({
      where,
      include: {
        category: true,
      },
      orderBy: {
        startTime: 'desc',
      },
    });

    return NextResponse.json({ entries });
  } catch (error) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    console.error('Error fetching time entries:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// POST create new time entry
export async function POST(request: NextRequest) {
  try {
    const user = await requireAuth();
    const body = await request.json();

    // Validate input
    const validatedData = timeEntrySchema.parse(body);

    // Calculate duration
    const startTime = new Date(validatedData.startTime);
    const endTime = new Date(validatedData.endTime);
    const duration = differenceInMinutes(endTime, startTime);

    if (duration <= 0) {
      return NextResponse.json(
        { error: 'End time must be after start time' },
        { status: 400 }
      );
    }

    // Create entry
    const entry = await prisma.timeEntry.create({
      data: {
        userId: user.userId,
        description: validatedData.description,
        startTime,
        endTime,
        duration,
        categoryId: validatedData.categoryId,
      },
      include: {
        category: true,
      },
    });

    return NextResponse.json({ entry }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.issues },
        { status: 400 }
      );
    }
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    console.error('Error creating time entry:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
