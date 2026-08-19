'use server';

import bcrypt from 'bcryptjs';
import { signIn, signOut } from '@/lib/auth';
import { db } from '@/lib/db';
import { registerCandidateSchema, registerEmployerSchema } from '@/lib/validations';
import { generateSlug } from '@/lib/utils';
import { AuthError } from 'next-auth';

export type ActionResult<T = void> =
  | { success: true; data?: T; message?: string }
  | { success: false; error: string };

export async function loginAction(data: { email: string; password: string }): Promise<ActionResult> {
  try {
    await signIn('credentials', {
      email: data.email,
      password: data.password,
      redirect: false,
    });
    return { success: true };
  } catch (error) {
    if (error instanceof AuthError) {
      switch (error.type) {
        case 'CredentialsSignin':
          return { success: false, error: 'Invalid email or password' };
        default:
          return { success: false, error: 'Something went wrong. Please try again.' };
      }
    }
    const msg = error instanceof Error ? error.message : 'Something went wrong';
    if (msg.includes('suspended')) return { success: false, error: msg };
    return { success: false, error: 'Something went wrong. Please try again.' };
  }
}

export async function registerCandidateAction(
  formData: unknown,
): Promise<ActionResult<{ userId: string }>> {
  const parsed = registerCandidateSchema.safeParse(formData);
  if (!parsed.success) {
    return { success: false, error: parsed.error.errors[0].message };
  }

  const { name, email, password } = parsed.data;

  const existing = await db.user.findUnique({ where: { email: email.toLowerCase() } });
  if (existing) {
    return { success: false, error: 'An account with this email already exists' };
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const user = await db.user.create({
    data: {
      name,
      email: email.toLowerCase(),
      passwordHash,
      role: 'CANDIDATE',
      candidateProfile: {
        create: {
          skills: [],
          profileCompletion: 15,
        },
      },
    },
  });

  return { success: true, data: { userId: user.id } };
}

export async function registerEmployerAction(
  formData: unknown,
): Promise<ActionResult<{ userId: string }>> {
  const parsed = registerEmployerSchema.safeParse(formData);
  if (!parsed.success) {
    return { success: false, error: parsed.error.errors[0].message };
  }

  const { name, email, password, companyName, companyWebsite } = parsed.data;

  const existing = await db.user.findUnique({ where: { email: email.toLowerCase() } });
  if (existing) {
    return { success: false, error: 'An account with this email already exists' };
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const baseSlug = generateSlug(companyName);

  // Ensure slug uniqueness
  let slug = baseSlug;
  let counter = 1;
  while (await db.employer.findUnique({ where: { slug } })) {
    slug = `${baseSlug}-${counter++}`;
  }

  const user = await db.user.create({
    data: {
      name,
      email: email.toLowerCase(),
      passwordHash,
      role: 'EMPLOYER',
      employer: {
        create: {
          companyName,
          slug,
          website: companyWebsite || null,
          status: 'VERIFIED',
        },
      },
    },
  });

  return { success: true, data: { userId: user.id } };
}

export async function logoutAction() {
  await signOut({ redirect: false });
}
