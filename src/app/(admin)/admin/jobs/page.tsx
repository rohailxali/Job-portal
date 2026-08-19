import React from 'react';
import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { auth } from '@/lib/auth';
import { db } from '@/lib/db';
import { AdminJobsTable } from '@/components/admin/AdminJobsTable';
import { Pagination } from '@/components/shared/Pagination';

export const metadata: Metadata = {
  title: 'Job Moderation',
  description: 'Review, approve, and moderate job listings on Local Solutions.',
};

interface AdminJobsPageProps {
  searchParams: { page?: string; status?: string };
}

export default async function AdminJobsPage({ searchParams }: AdminJobsPageProps) {
  const session = await auth();
  if (!session || session.user.role !== 'ADMIN') {
    redirect('/login');
  }

  const page = parseInt(searchParams.page || '1', 10);
  const perPage = 15;
  const statusFilter = searchParams.status;

  const where = statusFilter ? { status: statusFilter as any } : {};

  const [jobs, total] = await Promise.all([
    db.job.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * perPage,
      take: perPage,
      include: {
        employer: { select: { companyName: true, isVerified: true } },
        category: { select: { name: true } },
        _count: { select: { applications: true } },
      },
    }),
    db.job.count({ where }),
  ]);

  const totalPages = Math.ceil(total / perPage);

  return (
    <div className="dashboard-container space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
          Job Moderation
        </h1>
        <p className="text-xs sm:text-sm text-muted-foreground mt-1">
          {total} total listings · Review, approve, and remove non-compliant job posts
        </p>
      </div>

      <AdminJobsTable
        jobs={jobs}
        currentPage={page}
        totalPages={totalPages}
        total={total}
        activeStatus={statusFilter}
      />
    </div>
  );
}
