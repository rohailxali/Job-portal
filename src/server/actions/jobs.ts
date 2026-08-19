'use server';

import { auth } from '@/lib/auth';
import { db } from '@/lib/db';
import { jobSchema } from '@/lib/validations';
import { generateSlug } from '@/lib/utils';
import { revalidatePath } from 'next/cache';
import type { ActionResult } from './auth';
import type { JobStatus } from '@prisma/client';

async function getEmployerFromSession() {
  const session = await auth();
  if (!session || session.user.role !== 'EMPLOYER') {
    throw new Error('Unauthorized');
  }
  const employer = await db.employer.findUnique({ where: { userId: session.user.id } });
  if (!employer) throw new Error('Employer profile not found');
  return employer;
}

export async function createJobAction(
  formData: unknown,
  asDraft = false,
): Promise<ActionResult<{ jobId: string; slug: string }>> {
  try {
    const employer = await getEmployerFromSession();
    const parsed = jobSchema.safeParse(formData);
    if (!parsed.success) {
      return { success: false, error: parsed.error.errors[0].message };
    }

    const data = parsed.data;
    const baseSlug = generateSlug(`${data.title}-${employer.companyName}`);
    let slug = baseSlug;
    let counter = 1;
    while (await db.job.findUnique({ where: { slug } })) {
      slug = `${baseSlug}-${counter++}`;
    }

    const status = asDraft ? 'DRAFT' : 'PUBLISHED';

    const job = await db.job.create({
      data: {
        ...data,
        slug,
        employerId: employer.id,
        status,
        publishedAt: status === 'PUBLISHED' ? new Date() : null,
        closingDate: data.closingDate ? new Date(data.closingDate) : null,
        salaryMin: data.salaryMin ?? null,
        salaryMax: data.salaryMax ?? null,
        responsibilities: data.responsibilities,
        qualifications: data.qualifications,
        skills: data.skills,
        benefits: data.benefits,
      },
    });

    revalidatePath('/employer/jobs');
    revalidatePath('/jobs');

    return { success: true, data: { jobId: job.id, slug: job.slug } };
  } catch (error) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return { success: false, error: 'Unauthorized' };
    }
    console.error('createJobAction error:', error);
    return { success: false, error: 'Failed to create job posting' };
  }
}

export async function updateJobAction(
  jobId: string,
  formData: unknown,
): Promise<ActionResult> {
  try {
    const employer = await getEmployerFromSession();
    const parsed = jobSchema.safeParse(formData);
    if (!parsed.success) {
      return { success: false, error: parsed.error.errors[0].message };
    }

    const existing = await db.job.findUnique({ where: { id: jobId } });
    if (!existing || existing.employerId !== employer.id) {
      return { success: false, error: 'Job not found or unauthorized' };
    }

    const data = parsed.data;
    await db.job.update({
      where: { id: jobId },
      data: {
        ...data,
        closingDate: data.closingDate ? new Date(data.closingDate) : null,
        salaryMin: data.salaryMin ?? null,
        salaryMax: data.salaryMax ?? null,
        responsibilities: data.responsibilities,
        qualifications: data.qualifications,
        skills: data.skills,
        benefits: data.benefits,
      },
    });

    revalidatePath(`/employer/jobs/${jobId}`);
    revalidatePath('/employer/jobs');
    revalidatePath('/jobs');

    return { success: true };
  } catch (error) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return { success: false, error: 'Unauthorized' };
    }
    console.error('updateJobAction error:', error);
    return { success: false, error: 'Failed to update job posting' };
  }
}

export async function updateJobStatusAction(
  jobId: string,
  status: JobStatus,
): Promise<ActionResult> {
  try {
    const employer = await getEmployerFromSession();

    const existing = await db.job.findUnique({ where: { id: jobId } });
    if (!existing || existing.employerId !== employer.id) {
      return { success: false, error: 'Job not found or unauthorized' };
    }

    const updateData: Record<string, unknown> = { status };
    if (status === 'PUBLISHED' && !existing.publishedAt) {
      updateData.publishedAt = new Date();
    }

    await db.job.update({ where: { id: jobId }, data: updateData });

    revalidatePath('/employer/jobs');
    revalidatePath(`/employer/jobs/${jobId}`);
    revalidatePath('/jobs');

    return { success: true };
  } catch (error) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return { success: false, error: 'Unauthorized' };
    }
    return { success: false, error: 'Failed to update job status' };
  }
}

export async function deleteJobAction(jobId: string): Promise<ActionResult> {
  try {
    const employer = await getEmployerFromSession();

    const existing = await db.job.findUnique({ where: { id: jobId } });
    if (!existing || existing.employerId !== employer.id) {
      return { success: false, error: 'Job not found or unauthorized' };
    }

    await db.job.delete({ where: { id: jobId } });

    revalidatePath('/employer/jobs');
    revalidatePath('/jobs');

    return { success: true };
  } catch (error) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return { success: false, error: 'Unauthorized' };
    }
    return { success: false, error: 'Failed to delete job' };
  }
}
