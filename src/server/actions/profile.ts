'use server';

import { auth } from '@/lib/auth';
import { db } from '@/lib/db';
import {
  candidateProfileSchema,
  employerProfileSchema,
  experienceSchema,
  educationSchema,
} from '@/lib/validations';
import { calculateProfileCompletion } from '@/lib/utils';
import { revalidatePath } from 'next/cache';
import type { ActionResult } from './auth';

export async function updateCandidateProfileAction(formData: unknown): Promise<ActionResult> {
  try {
    const session = await auth();
    if (!session || session.user.role !== 'CANDIDATE') {
      return { success: false, error: 'Unauthorized' };
    }

    const parsed = candidateProfileSchema.safeParse(formData);
    if (!parsed.success) {
      return { success: false, error: parsed.error.errors[0].message };
    }

    const { name, phone, headline, bio, location, skills } = parsed.data;

    // Update user info and candidate profile
    await db.user.update({
      where: { id: session.user.id },
      data: {
        name,
        phone: phone || null,
        candidateProfile: {
          upsert: {
            create: {
              headline: headline || null,
              bio: bio || null,
              location: location || null,
              skills,
            },
            update: {
              headline: headline || null,
              bio: bio || null,
              location: location || null,
              skills,
            },
          },
        },
      },
    });

    // Recalculate profile completion score
    const updatedProfile = await db.candidateProfile.findUnique({
      where: { userId: session.user.id },
      include: { experiences: true, educations: true },
    });

    if (updatedProfile) {
      const score = calculateProfileCompletion(updatedProfile);
      await db.candidateProfile.update({
        where: { userId: session.user.id },
        data: { profileCompletion: score },
      });
    }

    revalidatePath('/candidate/profile');
    revalidatePath('/candidate/dashboard');

    return { success: true, message: 'Profile updated successfully' };
  } catch (error) {
    console.error('updateCandidateProfileAction error:', error);
    return { success: false, error: 'Failed to update profile' };
  }
}

export async function addExperienceAction(formData: unknown): Promise<ActionResult> {
  try {
    const session = await auth();
    if (!session || session.user.role !== 'CANDIDATE') {
      return { success: false, error: 'Unauthorized' };
    }

    const parsed = experienceSchema.safeParse(formData);
    if (!parsed.success) {
      return { success: false, error: parsed.error.errors[0].message };
    }

    const profile = await db.candidateProfile.findUnique({
      where: { userId: session.user.id },
    });

    if (!profile) {
      return { success: false, error: 'Profile not found' };
    }

    const data = parsed.data;
    await db.experience.create({
      data: {
        candidateId: profile.id,
        jobTitle: data.jobTitle,
        company: data.company,
        location: data.location || null,
        startDate: new Date(data.startDate),
        endDate: data.endDate && !data.isCurrent ? new Date(data.endDate) : null,
        isCurrent: data.isCurrent,
        description: data.description || null,
      },
    });

    // Recalculate profile completion
    const updatedProfile = await db.candidateProfile.findUnique({
      where: { id: profile.id },
      include: { experiences: true, educations: true },
    });
    if (updatedProfile) {
      const score = calculateProfileCompletion(updatedProfile);
      await db.candidateProfile.update({
        where: { id: profile.id },
        data: { profileCompletion: score },
      });
    }

    revalidatePath('/candidate/profile');
    return { success: true };
  } catch (error) {
    console.error('addExperienceAction error:', error);
    return { success: false, error: 'Failed to add experience' };
  }
}

export async function deleteExperienceAction(id: string): Promise<ActionResult> {
  try {
    const session = await auth();
    if (!session || session.user.role !== 'CANDIDATE') {
      return { success: false, error: 'Unauthorized' };
    }

    const exp = await db.experience.findUnique({
      where: { id },
      include: { candidate: true },
    });

    if (!exp || exp.candidate.userId !== session.user.id) {
      return { success: false, error: 'Experience record not found or unauthorized' };
    }

    await db.experience.delete({ where: { id } });

    revalidatePath('/candidate/profile');
    return { success: true };
  } catch (error) {
    return { success: false, error: 'Failed to delete experience' };
  }
}

export async function addEducationAction(formData: unknown): Promise<ActionResult> {
  try {
    const session = await auth();
    if (!session || session.user.role !== 'CANDIDATE') {
      return { success: false, error: 'Unauthorized' };
    }

    const parsed = educationSchema.safeParse(formData);
    if (!parsed.success) {
      return { success: false, error: parsed.error.errors[0].message };
    }

    const profile = await db.candidateProfile.findUnique({
      where: { userId: session.user.id },
    });

    if (!profile) {
      return { success: false, error: 'Profile not found' };
    }

    const data = parsed.data;
    await db.education.create({
      data: {
        candidateId: profile.id,
        degree: data.degree,
        institution: data.institution,
        fieldOfStudy: data.fieldOfStudy || null,
        startDate: new Date(data.startDate),
        endDate: data.endDate && !data.isCurrent ? new Date(data.endDate) : null,
        isCurrent: data.isCurrent,
        grade: data.grade || null,
      },
    });

    // Recalculate profile completion
    const updatedProfile = await db.candidateProfile.findUnique({
      where: { id: profile.id },
      include: { experiences: true, educations: true },
    });
    if (updatedProfile) {
      const score = calculateProfileCompletion(updatedProfile);
      await db.candidateProfile.update({
        where: { id: profile.id },
        data: { profileCompletion: score },
      });
    }

    revalidatePath('/candidate/profile');
    return { success: true };
  } catch (error) {
    console.error('addEducationAction error:', error);
    return { success: false, error: 'Failed to add education' };
  }
}

export async function deleteEducationAction(id: string): Promise<ActionResult> {
  try {
    const session = await auth();
    if (!session || session.user.role !== 'CANDIDATE') {
      return { success: false, error: 'Unauthorized' };
    }

    const edu = await db.education.findUnique({
      where: { id },
      include: { candidate: true },
    });

    if (!edu || edu.candidate.userId !== session.user.id) {
      return { success: false, error: 'Education record not found or unauthorized' };
    }

    await db.education.delete({ where: { id } });

    revalidatePath('/candidate/profile');
    return { success: true };
  } catch (error) {
    return { success: false, error: 'Failed to delete education' };
  }
}

export async function updateResumeUrlAction(
  resumeUrl: string,
  resumeFileName: string,
): Promise<ActionResult> {
  try {
    const session = await auth();
    if (!session || session.user.role !== 'CANDIDATE') {
      return { success: false, error: 'Unauthorized' };
    }

    await db.candidateProfile.update({
      where: { userId: session.user.id },
      data: {
        resumeUrl,
        resumeFileName,
      },
    });

    const updatedProfile = await db.candidateProfile.findUnique({
      where: { userId: session.user.id },
      include: { experiences: true, educations: true },
    });
    if (updatedProfile) {
      const score = calculateProfileCompletion(updatedProfile);
      await db.candidateProfile.update({
        where: { userId: session.user.id },
        data: { profileCompletion: score },
      });
    }

    revalidatePath('/candidate/profile');
    return { success: true, message: 'Resume uploaded successfully' };
  } catch (error) {
    return { success: false, error: 'Failed to update resume' };
  }
}

export async function updateEmployerProfileAction(formData: unknown): Promise<ActionResult> {
  try {
    const session = await auth();
    if (!session || session.user.role !== 'EMPLOYER') {
      return { success: false, error: 'Unauthorized' };
    }

    const parsed = employerProfileSchema.safeParse(formData);
    if (!parsed.success) {
      return { success: false, error: parsed.error.errors[0].message };
    }

    const data = parsed.data;

    await db.employer.update({
      where: { userId: session.user.id },
      data: {
        companyName: data.companyName,
        tagline: data.tagline || null,
        description: data.description || null,
        industry: data.industry || null,
        companySize: data.companySize || null,
        location: data.location || null,
        website: data.website || null,
        linkedIn: data.linkedIn || null,
        twitter: data.twitter || null,
      },
    });

    revalidatePath('/employer/profile');
    revalidatePath('/employer/dashboard');

    return { success: true, message: 'Company profile updated' };
  } catch (error) {
    console.error('updateEmployerProfileAction error:', error);
    return { success: false, error: 'Failed to update employer profile' };
  }
}
