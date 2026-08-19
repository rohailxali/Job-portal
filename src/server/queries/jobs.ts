import { db } from '@/lib/db';
import { JobStatus, type Prisma } from '@prisma/client';
import { PAGINATION_PAGE_SIZE } from '@/lib/constants';

export type JobWithRelations = Prisma.JobGetPayload<{
  include: {
    employer: { select: { id: true; companyName: true; logoUrl: true; location: true; slug: true } };
    category: { select: { id: true; name: true; slug: true; icon: true } };
    _count: { select: { applications: true } };
  };
}>;

export interface JobFilters {
  query?: string;
  location?: string;
  categoryId?: string;
  employmentType?: string;
  workplaceType?: string;
  experienceLevel?: string;
  salaryMin?: number;
  datePosted?: number; // days
  sort?: 'newest' | 'oldest' | 'salary_high' | 'salary_low';
  page?: number;
  employerId?: string;
  status?: JobStatus | JobStatus[];
  pageSize?: number;
}

export async function getJobs(filters: JobFilters = {}) {
  const {
    query,
    location,
    categoryId,
    employmentType,
    workplaceType,
    experienceLevel,
    salaryMin,
    datePosted,
    sort = 'newest',
    page = 1,
    employerId,
    status,
    pageSize = PAGINATION_PAGE_SIZE,
  } = filters;

  const where: Prisma.JobWhereInput = {};

  // Default to published jobs for public queries
  if (status) {
    where.status = Array.isArray(status) ? { in: status } : status;
  } else if (!employerId) {
    where.status = JobStatus.PUBLISHED;
  }

  if (employerId) where.employerId = employerId;
  if (categoryId) where.categoryId = categoryId;
  if (employmentType) where.employmentType = employmentType as Prisma.EnumEmploymentTypeFilter;
  if (workplaceType) where.workplaceType = workplaceType as Prisma.EnumWorkplaceTypeFilter;
  if (experienceLevel) where.experienceLevel = experienceLevel as Prisma.EnumExperienceLevelFilter;
  if (salaryMin) where.salaryMin = { gte: salaryMin };

  if (datePosted) {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - datePosted);
    where.publishedAt = { gte: cutoff };
  }

  if (query) {
    where.OR = [
      { title: { contains: query, mode: 'insensitive' } },
      { description: { contains: query, mode: 'insensitive' } },
      { skills: { has: query } },
      { employer: { companyName: { contains: query, mode: 'insensitive' } } },
    ];
  }

  if (location) {
    where.location = { contains: location, mode: 'insensitive' };
  }

  // Closing date filter — exclude expired jobs in public view
  if (!employerId && !status) {
    where.OR = [
      ...(where.OR ?? []),
      { closingDate: null },
      { closingDate: { gte: new Date() } },
    ];
  }

  const orderBy: Prisma.JobOrderByWithRelationInput =
    sort === 'newest'
      ? { publishedAt: 'desc' }
      : sort === 'oldest'
        ? { publishedAt: 'asc' }
        : sort === 'salary_high'
          ? { salaryMax: 'desc' }
          : { salaryMin: 'asc' };

  const skip = (page - 1) * pageSize;

  const [jobs, total] = await Promise.all([
    db.job.findMany({
      where,
      include: {
        employer: {
          select: {
            id: true,
            companyName: true,
            logoUrl: true,
            location: true,
            slug: true,
          },
        },
        category: {
          select: { id: true, name: true, slug: true, icon: true },
        },
        _count: {
          select: { applications: true },
        },
      },
      orderBy,
      skip,
      take: pageSize,
    }),
    db.job.count({ where }),
  ]);

  return {
    jobs,
    total,
    totalPages: Math.ceil(total / pageSize),
    currentPage: page,
  };
}

export async function getJobBySlug(slug: string) {
  return db.job.findUnique({
    where: { slug },
    include: {
      employer: {
        select: {
          id: true,
          companyName: true,
          tagline: true,
          description: true,
          logoUrl: true,
          location: true,
          website: true,
          industry: true,
          companySize: true,
          slug: true,
        },
      },
      category: {
        select: { id: true, name: true, slug: true, icon: true },
      },
      _count: {
        select: { applications: true },
      },
    },
  });
}

export async function getJobById(id: string) {
  return db.job.findUnique({
    where: { id },
    include: {
      employer: true,
      category: true,
      _count: { select: { applications: true } },
    },
  });
}

export async function getCategories() {
  return db.jobCategory.findMany({
    where: { isActive: true },
    orderBy: { name: 'asc' },
    include: {
      _count: {
        select: {
          jobs: {
            where: { status: JobStatus.PUBLISHED },
          },
        },
      },
    },
  });
}

export async function getFeaturedJobs(limit = 6) {
  return db.job.findMany({
    where: {
      status: JobStatus.PUBLISHED,
      OR: [{ closingDate: null }, { closingDate: { gte: new Date() } }],
    },
    include: {
      employer: {
        select: {
          id: true,
          companyName: true,
          logoUrl: true,
          location: true,
          slug: true,
        },
      },
      category: {
        select: { id: true, name: true, slug: true, icon: true },
      },
    },
    orderBy: { publishedAt: 'desc' },
    take: limit,
  });
}

export async function incrementJobView(id: string) {
  return db.job.update({
    where: { id },
    data: { viewCount: { increment: 1 } },
  });
}
