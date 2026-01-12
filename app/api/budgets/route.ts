import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/middleware';
import { startOfWeek, endOfWeek, differenceInMinutes } from 'date-fns';

const budgetSchema = z.object({
  categoryId: z.string().min(1, 'Category is required'),
  budgetMinutes: z.number().int().positive('Budget must be positive'),
  weekStart: z.string().datetime().optional(),
});

// GET budgets for current user
export async function GET(request: NextRequest) {
  try {
    const user = await requireAuth();

    const { searchParams } = new URL(request.url);
    const weekStartParam = searchParams.get('weekStart');

    let weekStart = weekStartParam ? new Date(weekStartParam) : startOfWeek(new Date(), { weekStartsOn: 1 });
    const weekEnd = endOfWeek(weekStart, { weekStartsOn: 1 });

    // Get or create budgets for the week
    const budgets = await prisma.weeklyBudget.findMany({
      where: {
        userId: user.userId,
        weekStart,
      },
      include: {
        category: true,
      },
    });

    // Get all categories
    const categories = await prisma.category.findMany({
      orderBy: { order: 'asc' },
    });

    // Calculate actual minutes for each category
    const timeEntries = await prisma.timeEntry.findMany({
      where: {
        userId: user.userId,
        startTime: {
          gte: weekStart,
          lte: weekEnd,
        },
      },
    });

    // Build result with all categories
    const result = categories.map((category) => {
      const budget = budgets.find((b) => b.categoryId === category.id);
      const categoryEntries = timeEntries.filter((e) => e.categoryId === category.id);
      const actualMinutes = categoryEntries.reduce((sum, e) => sum + e.duration, 0);

      return {
        category,
        budgetMinutes: budget?.budgetMinutes || 0,
        actualMinutes,
        budgetId: budget?.id || null,
      };
    });

    return NextResponse.json({
      weekStart,
      weekEnd,
      budgets: result,
    });
  } catch (error) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    console.error('Error fetching budgets:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// POST create or update budget
export async function POST(request: NextRequest) {
  try {
    const user = await requireAuth();
    const body = await request.json();

    // Handle batch updates
    if (Array.isArray(body.budgets)) {
      const weekStart = body.weekStart
        ? new Date(body.weekStart)
        : startOfWeek(new Date(), { weekStartsOn: 1 });

      const results = [];

      for (const budgetData of body.budgets) {
        const validated = budgetSchema.parse(budgetData);

        const budget = await prisma.weeklyBudget.upsert({
          where: {
            userId_categoryId_weekStart: {
              userId: user.userId,
              categoryId: validated.categoryId,
              weekStart,
            },
          },
          update: {
            budgetMinutes: validated.budgetMinutes,
          },
          create: {
            userId: user.userId,
            categoryId: validated.categoryId,
            weekStart,
            budgetMinutes: validated.budgetMinutes,
          },
          include: {
            category: true,
          },
        });

        results.push(budget);
      }

      return NextResponse.json({ budgets: results }, { status: 201 });
    }

    // Single budget update
    const validatedData = budgetSchema.parse(body);
    const weekStart = validatedData.weekStart
      ? new Date(validatedData.weekStart)
      : startOfWeek(new Date(), { weekStartsOn: 1 });

    const budget = await prisma.weeklyBudget.upsert({
      where: {
        userId_categoryId_weekStart: {
          userId: user.userId,
          categoryId: validatedData.categoryId,
          weekStart,
        },
      },
      update: {
        budgetMinutes: validatedData.budgetMinutes,
      },
      create: {
        userId: user.userId,
        categoryId: validatedData.categoryId,
        weekStart,
        budgetMinutes: validatedData.budgetMinutes,
      },
      include: {
        category: true,
      },
    });

    return NextResponse.json({ budget }, { status: 201 });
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
    console.error('Error creating budget:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
