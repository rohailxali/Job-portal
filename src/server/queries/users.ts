import { db } from '@/lib/db';
import type { Prisma } from '@prisma/client';
import { ADMIN_PAGE_SIZE } from '@/lib/constants';

export async function getUserById(id: string) {
  return db.user.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      status: true,
      avatarUrl: true,
      phone: true,
      createdAt: true,
      candidateProfile: {
        select: {
          id: true,
          headline: true,
          location: true,
          skills: true,
          resumeUrl: true,
          profileCompletion: true,
        },
      },
      employer: {
        select: {
          id: true,
          companyName: true,
          logoUrl: true,
          status: true,
          slug: true,
        },
      },
    },
  });
}

export async function getUsers(
  filters: {
    search?: string;
    role?: string;
    status?: string;
    page?: number;
  } = {},
) {
  const { search, role, status, page = 1 } = filters;
  const skip = (page - 1) * ADMIN_PAGE_SIZE;

  const where: Prisma.UserWhereInput = {};

  if (role) where.role = role as Prisma.EnumUserRoleFilter;
  if (status) where.status = status as Prisma.EnumUserStatusFilter;
  if (search) {
    where.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { email: { contains: search, mode: 'insensitive' } },
    ];
  }

  const [users, total] = await Promise.all([
    db.user.findMany({
      where,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        status: true,
        avatarUrl: true,
        createdAt: true,
        _count: {
          select: {
            applicationsAsCandidate: true,
            employerProfile: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: ADMIN_PAGE_SIZE,
    }),
    db.user.count({ where }),
  ]);

  return {
    users,
    total,
    totalPages: Math.ceil(total / ADMIN_PAGE_SIZE),
    currentPage: page,
  };
}

export async function getCandidateProfile(userId: string) {
  return db.candidateProfile.findUnique({
    where: { userId },
    include: {
      experiences: { orderBy: { startDate: 'desc' } },
      educations: { orderBy: { startDate: 'desc' } },
      user: {
        select: { id: true, name: true, email: true, phone: true, avatarUrl: true },
      },
    },
  });
}

export async function getEmployerProfile(userId: string) {
  return db.employer.findUnique({
    where: { userId },
    include: {
      user: { select: { id: true, name: true, email: true, avatarUrl: true } },
      _count: { select: { jobs: true } },
    },
  });
}

export async function getPlatformStats() {
  const [
    totalUsers,
    candidateCount,
    employerCount,
    activeJobs,
    totalApplications,
    totalCategories,
    verifiedEmployers,
    recentUsers,
    recentApplications,
  ] = await Promise.all([
    db.user.count(),
    db.user.count({ where: { role: 'CANDIDATE' } }),
    db.user.count({ where: { role: 'EMPLOYER' } }),
    db.job.count({ where: { status: 'PUBLISHED' } }),
    db.application.count(),
    db.jobCategory.count({ where: { isActive: true } }),
    db.employer.count({ where: { isVerified: true } }),
    db.user.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      select: { id: true, name: true, email: true, role: true, createdAt: true },
    }),
    db.application.findMany({
      take: 5,
      orderBy: { appliedAt: 'desc' },
      include: {
        job: { select: { title: true, employer: { select: { companyName: true } } } },
        candidate: { select: { name: true } },
      },
    }),
  ]);

  return {
    totalUsers,
    candidateCount,
    employerCount,
    activeJobs,
    totalApplications,
    totalCategories,
    verifiedEmployers,
    recentUsers,
    recentApplications,
  };
}

export async function getEmployerDashboardStats(employerId: string) {
  const [activeJobs, totalApplications, thisWeekApplications, hiredCount, recentApplicants] =
    await Promise.all([
      db.job.count({ where: { employerId, status: 'PUBLISHED' } }),
      db.application.count({ where: { job: { employerId } } }),
      db.application.count({
        where: {
          job: { employerId },
          appliedAt: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
        },
      }),
      db.application.count({ where: { job: { employerId }, status: 'HIRED' } }),
      db.application.findMany({
        where: { job: { employerId } },
        include: {
          job: { select: { id: true, title: true } },
          candidate: {
            select: {
              id: true,
              name: true,
              avatarUrl: true,
              candidateProfile: { select: { headline: true } },
            },
          },
        },
        orderBy: { appliedAt: 'desc' },
        take: 8,
      }),
    ]);

  return {
    activeJobs,
    totalApplications,
    thisWeekApplications,
    hiredCount,
    recentApplicants,
  };
}

export async function getCandidateDashboardStats(candidateId: string) {
  const [totalApplications, reviewing, interviews, savedJobs] = await Promise.all([
    db.application.count({ where: { candidateId } }),
    db.application.count({ where: { candidateId, status: { in: ['REVIEWING', 'SHORTLISTED'] } } }),
    db.application.count({ where: { candidateId, status: 'INTERVIEW' } }),
    db.savedJob.count({ where: { candidateId } }),
  ]);

  return { totalApplications, reviewing, interviews, savedJobs };
}
