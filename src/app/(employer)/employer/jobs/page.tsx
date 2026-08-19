import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { auth } from '@/lib/auth';
import { getEmployerProfile } from '@/server/queries/users';
import { db } from '@/lib/db';
import { EmployerJobsTable } from '@/components/employer/EmployerJobsTable';
import { Button } from '@/components/ui/button';
import { PlusCircle, Briefcase } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Manage Job Listings',
  description: 'View, edit, publish, and manage all your active job listings.',
};

export default async function EmployerJobsPage() {
  const session = await auth();
  if (!session || session.user.role !== 'EMPLOYER') {
    redirect('/login?callbackUrl=/employer/jobs');
  }

  const employer = await getEmployerProfile(session.user.id);
  if (!employer) redirect('/');

  const jobs = await db.job.findMany({
    where: { employerId: employer.id },
    orderBy: { createdAt: 'desc' },
    include: {
      category: { select: { name: true } },
      _count: { select: { applications: true } },
    },
  });

  const published = jobs.filter((j) => j.status === 'PUBLISHED').length;
  const drafts = jobs.filter((j) => j.status === 'DRAFT').length;
  const closed = jobs.filter((j) => j.status === 'CLOSED').length;

  return (
    <div className="dashboard-container space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
            Job Listings
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">
            {published} active · {drafts} draft · {closed} closed
          </p>
        </div>

        <Link href="/employer/jobs/new">
          <Button className="bg-brand-600 hover:bg-brand-700 text-white rounded-xl gap-1.5 shadow-md shadow-brand-600/20 font-bold">
            <PlusCircle className="h-4 w-4" />
            Post New Job
          </Button>
        </Link>
      </div>

      {/* Jobs Table */}
      <EmployerJobsTable jobs={jobs} />
    </div>
  );
}
