'use server';

import { auth } from '@/lib/auth';
import { db } from '@/lib/db';
import { categorySchema } from '@/lib/validations';
import { generateSlug } from '@/lib/utils';
import { revalidatePath } from 'next/cache';
import type { ActionResult } from './auth';
import type { UserStatus, JobStatus, AuditAction } from '@prisma/client';

async function getAdminFromSession() {
  const session = await auth();
  if (!session || session.user.role !== 'ADMIN') {
    throw new Error('Unauthorized');
  }
  return session.user;
}

export async function updateUserStatusAction(
  userId: string,
  status: UserStatus,
): Promise<ActionResult> {
  try {
    const admin = await getAdminFromSession();

    if (userId === admin.id) {
      return { success: false, error: 'Cannot modify your own administrator account status' };
    }

    const actionType: AuditAction =
      status === 'SUSPENDED' ? 'USER_SUSPENDED' : 'USER_ACTIVATED';

    await db.$transaction([
      db.user.update({
        where: { id: userId },
        data: { status },
      }),
      db.auditLog.create({
        data: {
          adminId: admin.id,
          action: actionType,
          targetType: 'User',
          targetId: userId,
          details: { newStatus: status },
        },
      }),
    ]);

    revalidatePath('/admin/users');
    revalidatePath('/admin');

    return { success: true, message: `User status changed to ${status}` };
  } catch (error) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return { success: false, error: 'Unauthorized' };
    }
    console.error('updateUserStatusAction error:', error);
    return { success: false, error: 'Failed to update user status' };
  }
}

export async function moderateJobAction(
  jobId: string,
  newStatus: JobStatus,
  reason?: string,
): Promise<ActionResult> {
  try {
    const admin = await getAdminFromSession();

    const job = await db.job.findUnique({
      where: { id: jobId },
      include: { employer: true },
    });

    if (!job) return { success: false, error: 'Job not found' };

    const actionType: AuditAction =
      newStatus === 'PUBLISHED'
        ? 'JOB_APPROVED'
        : newStatus === 'ARCHIVED'
        ? 'JOB_REMOVED'
        : 'JOB_REJECTED';

    await db.$transaction([
      db.job.update({
        where: { id: jobId },
        data: { status: newStatus },
      }),
      db.auditLog.create({
        data: {
          adminId: admin.id,
          action: actionType,
          targetType: 'Job',
          targetId: jobId,
          details: { title: job.title, newStatus, reason: reason || null },
        },
      }),
      db.notification.create({
        data: {
          userId: job.employer.userId,
          type: 'ADMIN',
          title: `Job Status Moderation: ${job.title}`,
          message: `Your job listing "${job.title}" has been updated to ${newStatus} by platform administrators.${reason ? ` Note: ${reason}` : ''}`,
          link: `/employer/jobs/${job.id}`,
        },
      }),
    ]);

    revalidatePath('/admin/jobs');
    revalidatePath('/jobs');
    revalidatePath('/employer/jobs');

    return { success: true, message: `Job marked as ${newStatus}` };
  } catch (error) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return { success: false, error: 'Unauthorized' };
    }
    console.error('moderateJobAction error:', error);
    return { success: false, error: 'Failed to moderate job' };
  }
}

export async function createCategoryAction(formData: unknown): Promise<ActionResult<{ id: string }>> {
  try {
    const admin = await getAdminFromSession();
    const parsed = categorySchema.safeParse(formData);
    if (!parsed.success) {
      return { success: false, error: parsed.error.errors[0].message };
    }

    const { name, icon } = parsed.data;
    const slug = generateSlug(name);

    const existing = await db.jobCategory.findFirst({
      where: { OR: [{ name: { equals: name, mode: 'insensitive' } }, { slug }] },
    });

    if (existing) {
      return { success: false, error: 'Category with this name already exists' };
    }

    const category = await db.$transaction(async (tx) => {
      const cat = await tx.jobCategory.create({
        data: {
          name,
          slug,
          icon: icon || '💼',
        },
      });

      await tx.auditLog.create({
        data: {
          adminId: admin.id,
          action: 'CATEGORY_CREATED',
          targetType: 'JobCategory',
          targetId: cat.id,
          details: { name, slug },
        },
      });

      return cat;
    });

    revalidatePath('/admin/categories');
    revalidatePath('/');
    revalidatePath('/jobs');

    return { success: true, data: { id: category.id } };
  } catch (error) {
    return { success: false, error: 'Failed to create category' };
  }
}

export async function updateCategoryAction(
  id: string,
  formData: unknown,
): Promise<ActionResult> {
  try {
    const admin = await getAdminFromSession();
    const parsed = categorySchema.safeParse(formData);
    if (!parsed.success) {
      return { success: false, error: parsed.error.errors[0].message };
    }

    const { name, icon } = parsed.data;
    const slug = generateSlug(name);

    await db.$transaction([
      db.jobCategory.update({
        where: { id },
        data: {
          name,
          slug,
          icon: icon || '💼',
        },
      }),
      db.auditLog.create({
        data: {
          adminId: admin.id,
          action: 'CATEGORY_UPDATED',
          targetType: 'JobCategory',
          targetId: id,
          details: { name, slug },
        },
      }),
    ]);

    revalidatePath('/admin/categories');
    revalidatePath('/');
    revalidatePath('/jobs');

    return { success: true, message: 'Category updated' };
  } catch (error) {
    return { success: false, error: 'Failed to update category' };
  }
}

export async function toggleCategoryStatusAction(id: string): Promise<ActionResult> {
  try {
    const admin = await getAdminFromSession();

    const category = await db.jobCategory.findUnique({ where: { id } });
    if (!category) return { success: false, error: 'Category not found' };

    await db.jobCategory.update({
      where: { id },
      data: { isActive: !category.isActive },
    });

    revalidatePath('/admin/categories');
    revalidatePath('/');
    revalidatePath('/jobs');

    return { success: true };
  } catch (error) {
    return { success: false, error: 'Failed to toggle category status' };
  }
}
