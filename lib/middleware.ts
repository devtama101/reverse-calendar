import { jwtVerify } from 'jose';
import { NextRequest } from 'next/server';
import { cookies } from 'next/headers';

const JWT_SECRET = new TextEncoder().encode(
  process.env.NEXTAUTH_SECRET || 'reverse-calendar-secret-key-change-in-production'
);

export interface AuthUser {
  userId: string;
}

export async function getAuthUser(request?: NextRequest): Promise<AuthUser | null> {
  const cookieStore = await cookies();
  const token = request?.cookies.get('auth-token')?.value || cookieStore.get('auth-token')?.value;

  if (!token) {
    return null;
  }

  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    return { userId: payload.userId as string };
  } catch {
    return null;
  }
}

export async function requireAuth(request?: NextRequest): Promise<AuthUser> {
  const user = await getAuthUser(request);
  if (!user) {
    throw new Error('Unauthorized');
  }
  return user;
}
