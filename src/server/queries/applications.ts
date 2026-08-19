import { db } from '@/lib/db';
import type { Prisma } from '@prisma/client';
import { PAGINATION_PAGE_SIZE } from '@/lib/constants';

export async function getApplicationsByCandidate(candidateId: string, page = 1) {
  const pageSize = PAGINATION_PAGE_SIZE;
  const skip = (page - 1) * pageSize;

  const [applications, total] = await Promise.all([
    db.application.findMany({
      where: { candidateId },
      include: {
        job: {
          include: {
            employer: {
              select: { id: true, companyName: true, logoUrl: true, slug: true },
            },
            category: { select: { id: true, name: true, icon: true } },
          },
        },
        timeline: {
          orderBy: { createdAt: 'asc' },
        },
      },
      orderBy: { appliedAt: 'desc' },
      skip,
      take: pageSize,
    }),
    db.application.count({ where: { candidateId } }),
  ]);

  return { applications, total, totalPages: Math.ceil(total / pageSize), currentPage: page };
}

export async function getApplicationsByJob(
  jobId: string,
  filters: {
    search?: string;
    status?: string;
    page?: number;
    sort?: string;
  } = {},
) {
  const { search, status, page = 1, sort = 'newest' } = filters;
  const pageSize = PAGINATION_PAGE_SIZE;
  const skip = (page - 1) * pageSize;

  const where: Prisma.ApplicationWhereInput = { jobId };

  if (status) where.status = status as Prisma.EnumApplicationStatusFilter;

  if (search) {
    where.candidate = {
      OR: [
        { name: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
        { candidateProfile: { headline: { contains: search, mode: 'insensitive' } } },
      ],
    };
  }

  const orderBy: Prisma.ApplicationOrderByWithRelationInput =
    sort === 'newest'
      ? { appliedAt: 'desc' }
      : sort === 'oldest'
        ? { appliedAt: 'asc' }
        : { appliedAt: 'desc' };

  const [applications, total] = await Promise.all([
    db.application.findMany({
      where,
      include: {
        candidate: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            avatarUrl: true,
            candidateProfile: {
              select: {
                headline: true,
                location: true,
                skills: true,
                resumeUrl: true,
                experiences: {
                  select: { jobTitle: true, company: true },
                  orderBy: { startDate: 'desc' },
                  take: 2,
                },
              },
            },
          },
        },
        timeline: { orderBy: { createdAt: 'asc' } },
      },
      orderBy,
      skip,
      take: pageSize,
    }),
    db.application.count({ where }),
  ]);

  return { applications, total, totalPages: Math.ceil(total / pageSize), currentPage: page };
}

export async function getApplicationById(id: string) {
  return db.application.findUnique({
    where: { id },
    include: {
      job: {
        include: {
          employer: {
            select: { id: true, companyName: true, logoUrl: true, userId: true },
          },
        },
      },
      candidate: {
        select: {
          id: true,
          name: true,
          email: true,
          avatarUrl: true,
          phone: true,
          candidateProfile: {
            include: {
              experiences: { orderBy: { startDate: 'desc' } },
              educations: { orderBy: { startDate: 'desc' } },
            },
          },
        },
      },
      timeline: { orderBy: { createdAt: 'asc' } },
    },
  });
}

export async function checkExistingApplication(jobId: string, candidateId: string) {
  return db.application.findUnique({
    where: { jobId_candidateId: { jobId, candidateId } },
  });
}

export async function getSavedJobs(candidateId: string) {
  return db.savedJob.findMany({
    where: { candidateId },
    include: {
      job: {
        include: {
          employer: {
            select: { id: true, companyName: true, logoUrl: true, slug: true },
          },
          category: { select: { id: true, name: true, icon: true } },
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });
}
