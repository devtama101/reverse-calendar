import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getUserByEmail, createPasswordResetToken } from '@/lib/auth';

const forgotPasswordSchema = z.object({
  email: z.string().email('Invalid email address'),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Validate input
    const validatedData = forgotPasswordSchema.parse(body);

    // Find user
    const user = await getUserByEmail(validatedData.email);
    if (!user) {
      // Don't reveal if user exists or not
      return NextResponse.json({
        message: 'If an account exists with this email, a password reset link has been sent.',
      });
    }

    // Create reset token
    const token = await createPasswordResetToken(user.id);

    // In production, send email here
    // For now, just log the token (remove in production!)
    console.log('Password reset token:', token);
    console.log('Reset link: `${process.env.NEXTAUTH_URL}/auth/reset-password?token=${token}`');

    return NextResponse.json({
      message: 'If an account exists with this email, a password reset link has been sent.',
      // Dev only - remove in production
      devToken: process.env.NODE_ENV === 'development' ? token : undefined,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.issues },
        { status: 400 }
      );
    }

    console.error('Forgot password error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
