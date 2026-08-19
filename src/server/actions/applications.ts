'use server';

import { auth } from '@/lib/auth';
import { db } from '@/lib/db';
import { applicationSchema } from '@/lib/validations';
import { revalidatePath } from 'next/cache';
import type { ActionResult } from './auth';
import type { ApplicationStatus } from '@prisma/client';

async function getCandidateFromSession() {
  const session = await auth();
  if (!session || session.user.role !== 'CANDIDATE') {
    throw new Error('Unauthorized');
  }
  return session.user;
}

export async function submitApplicationAction(data: {
  jobId: string;
  coverLetter?: string;
  resumeUrl?: string;
  resumeFileName?: string;
}): Promise<ActionResult<{ applicationId: string }>> {
  try {
    const user = await getCandidateFromSession();

    // 1. Verify job exists and is PUBLISHED and not closed
    const job = await db.job.findUnique({
      where: { id: data.jobId },
      include: { employer: true },
    });

    if (!job || job.status !== 'PUBLISHED') {
      return { success: false, error: 'This position is no longer accepting applications.' };
    }

    if (job.closingDate && new Date(job.closingDate) < new Date()) {
      return { success: false, error: 'The application deadline for this job has passed.' };
    }

    // 2. Prevent duplicate applications at business logic level
    const existing = await db.application.findUnique({
      where: {
        jobId_candidateId: {
          jobId: data.jobId,
          candidateId: user.id,
        },
      },
    });

    if (existing) {
      return { success: false, error: 'You have already submitted an application for this position.' };
    }

    // 3. Fallback to candidate profile resume if not directly provided
    let resumeUrl = data.resumeUrl;
    let resumeFileName = data.resumeFileName;

    if (!resumeUrl) {
      const profile = await db.candidateProfile.findUnique({
        where: { userId: user.id },
      });
      resumeUrl = profile?.resumeUrl || undefined;
      resumeFileName = profile?.resumeFileName || undefined;
    }

    // 4. Create application and initial timeline entry in transaction
    const application = await db.$transaction(async (tx) => {
      const app = await tx.application.create({
        data: {
          jobId: data.jobId,
          candidateId: user.id,
          coverLetter: data.coverLetter || null,
          resumeUrl: resumeUrl || null,
          resumeFileName: resumeFileName || null,
          status: 'APPLIED',
          timeline: {
            create: {
              status: 'APPLIED',
              note: 'Application submitted successfully',
            },
          },
        },
      });

      // Increment job application count
      await tx.job.update({
        where: { id: data.jobId },
        data: { applicationCount: { increment: 1 } },
      });

      // Create notification for employer
      await tx.notification.create({
        data: {
          userId: job.employer.userId,
          type: 'NEW_APPLICANT',
          title: `New applicant for ${job.title}`,
          message: `${user.name} applied for "${job.title}".`,
          link: `/employer/jobs/${job.id}/applicants`,
        },
      });

      return app;
    });

    revalidatePath(`/jobs/${job.slug}`);
    revalidatePath('/candidate/applications');
    revalidatePath('/candidate/dashboard');

    return { success: true, data: { applicationId: application.id } };
  } catch (error) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return { success: false, error: 'Please log in as a candidate to apply.' };
    }
    console.error('submitApplicationAction error:', error);
    return { success: false, error: 'Failed to submit application. Please try again.' };
  }
}

export async function updateApplicationStatusAction(data: {
  applicationId: string;
  status: ApplicationStatus;
  note?: string;
}): Promise<ActionResult> {
  try {
    const session = await auth();
    if (!session || (session.user.role !== 'EMPLOYER' && session.user.role !== 'ADMIN')) {
      return { success: false, error: 'Unauthorized' };
    }

    const application = await db.application.findUnique({
      where: { id: data.applicationId },
      include: {
        job: { include: { employer: true } },
        candidate: true,
      },
    });

    if (!application) {
      return { success: false, error: 'Application not found' };
    }

    // If employer, verify ownership
    if (session.user.role === 'EMPLOYER' && application.job.employer.userId !== session.user.id) {
      return { success: false, error: 'Unauthorized to modify this application' };
    }

    await db.$transaction(async (tx) => {
      await tx.application.update({
        where: { id: data.applicationId },
        data: {
          status: data.status,
          employerNotes: data.note ? data.note : undefined,
        },
      });

      await tx.applicationTimeline.create({
        data: {
          applicationId: data.applicationId,
          status: data.status,
          note: data.note || `Status updated to ${data.status}`,
        },
      });

      // Notify candidate of status change
      await tx.notification.create({
        data: {
          userId: application.candidateId,
          type: 'APPLICATION_STATUS',
          title: `Application Status Updated: ${application.job.title}`,
          message: `Your application for "${application.job.title}" at ${application.job.employer.companyName} is now: ${data.status}.`,
          link: `/candidate/applications`,
        },
      });
    });

    revalidatePath(`/employer/jobs/${application.jobId}/applicants`);
    revalidatePath(`/candidate/applications`);

    return { success: true };
  } catch (error) {
    console.error('updateApplicationStatusAction error:', error);
    return { success: false, error: 'Failed to update application status' };
  }
}

export async function withdrawApplicationAction(applicationId: string): Promise<ActionResult> {
  try {
    const user = await getCandidateFromSession();

    const application = await db.application.findUnique({
      where: { id: applicationId },
      include: { job: true },
    });

    if (!application || application.candidateId !== user.id) {
      return { success: false, error: 'Application not found or unauthorized' };
    }

    if (application.status === 'HIRED' || application.status === 'REJECTED' || application.status === 'WITHDRAWN') {
      return { success: false, error: `Cannot withdraw an application that is already ${application.status.toLowerCase()}` };
    }

    await db.$transaction(async (tx) => {
      await tx.application.update({
        where: { id: applicationId },
        data: { status: 'WITHDRAWN' },
      });

      await tx.applicationTimeline.create({
        data: {
          applicationId,
          status: 'WITHDRAWN',
          note: 'Candidate withdrew the application',
        },
      });

      await tx.job.update({
        where: { id: application.jobId },
        data: { applicationCount: { decrement: 1 } },
      });
    });

    revalidatePath('/candidate/applications');
    revalidatePath('/candidate/dashboard');

    return { success: true };
  } catch (error) {
    console.error('withdrawApplicationAction error:', error);
    return { success: false, error: 'Failed to withdraw application' };
  }
}

export async function toggleSaveJobAction(jobId: string): Promise<ActionResult<{ saved: boolean }>> {
  try {
    const user = await getCandidateFromSession();

    const existing = await db.savedJob.findUnique({
      where: {
        candidateId_jobId: {
          candidateId: user.id,
          jobId,
        },
      },
    });

    if (existing) {
      await db.savedJob.delete({
        where: {
          candidateId_jobId: {
            candidateId: user.id,
            jobId,
          },
        },
      });
      revalidatePath('/candidate/saved-jobs');
      revalidatePath(`/jobs`);
      return { success: true, data: { saved: false } };
    } else {
      await db.savedJob.create({
        data: {
          candidateId: user.id,
          jobId,
        },
      });
      revalidatePath('/candidate/saved-jobs');
      revalidatePath(`/jobs`);
      return { success: true, data: { saved: true } };
    }
  } catch (error) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return { success: false, error: 'Please log in to save jobs' };
    }
    return { success: false, error: 'Failed to update saved job' };
  }
}
