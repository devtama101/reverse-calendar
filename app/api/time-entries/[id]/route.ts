import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/middleware';
import { differenceInMinutes } from 'date-fns';

const timeEntryUpdateSchema = z.object({
  description: z.string().min(1, 'Description is required').optional(),
  startTime: z.string().datetime().optional(),
  endTime: z.string().datetime().optional(),
  categoryId: z.string().min(1, 'Category is required').optional(),
});

// GET single time entry
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireAuth();
    const { id } = await params;

    const entry = await prisma.timeEntry.findFirst({
      where: {
        id,
        userId: user.userId,
      },
      include: {
        category: true,
      },
    });

    if (!entry) {
      return NextResponse.json({ error: 'Time entry not found' }, { status: 404 });
    }

    return NextResponse.json({ entry });
  } catch (error) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    console.error('Error fetching time entry:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// PUT update time entry
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireAuth();
    const { id } = await params;
    const body = await request.json();

    // Validate input
    const validatedData = timeEntryUpdateSchema.parse(body);

    // Check ownership
    const existingEntry = await prisma.timeEntry.findFirst({
      where: {
        id,
        userId: user.userId,
      },
    });

    if (!existingEntry) {
      return NextResponse.json({ error: 'Time entry not found' }, { status: 404 });
    }

    // Calculate duration if times are provided
    let duration = existingEntry.duration;
    if (validatedData.startTime && validatedData.endTime) {
      const startTime = new Date(validatedData.startTime);
      const endTime = new Date(validatedData.endTime);
      duration = differenceInMinutes(endTime, startTime);

      if (duration <= 0) {
        return NextResponse.json(
          { error: 'End time must be after start time' },
          { status: 400 }
        );
      }
    }

    // Update entry
    const updateData: any = {};
    if (validatedData.description) updateData.description = validatedData.description;
    if (validatedData.categoryId) updateData.categoryId = validatedData.categoryId;
    if (validatedData.startTime) updateData.startTime = new Date(validatedData.startTime);
    if (validatedData.endTime) updateData.endTime = new Date(validatedData.endTime);
    if (duration !== existingEntry.duration) updateData.duration = duration;

    const entry = await prisma.timeEntry.update({
      where: { id },
      data: updateData,
      include: {
        category: true,
      },
    });

    return NextResponse.json({ entry });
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
    console.error('Error updating time entry:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// DELETE time entry
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireAuth();
    const { id } = await params;

    // Check ownership
    const existingEntry = await prisma.timeEntry.findFirst({
      where: {
        id,
        userId: user.userId,
      },
    });

    if (!existingEntry) {
      return NextResponse.json({ error: 'Time entry not found' }, { status: 404 });
    }

    await prisma.timeEntry.delete({
      where: { id },
    });

    return NextResponse.json({ message: 'Time entry deleted' });
  } catch (error) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    console.error('Error deleting time entry:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
