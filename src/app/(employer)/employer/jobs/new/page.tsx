import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { auth } from '@/lib/auth';
import { getEmployerProfile } from '@/server/queries/users';
import { getCategories } from '@/server/queries/jobs';
import { JobForm } from '@/components/employer/JobForm';
import { ArrowLeft } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Post a New Job',
  description: 'Create and publish a new job listing on Local Solutions.',
};

export default async function NewJobPage() {
  const session = await auth();
  if (!session || session.user.role !== 'EMPLOYER') {
    redirect('/login?callbackUrl=/employer/jobs/new');
  }

  await getEmployerProfile(session.user.id);
  const categories = await getCategories();

  return (
    <div className="dashboard-container space-y-6">
      <div>
        <Link
          href="/employer/jobs"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to My Jobs</span>
        </Link>
      </div>

      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
          Create New Job Listing
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Fill in the vacancy details to attract and hire the best local talent.
        </p>
      </div>

      <JobForm categories={categories} />
    </div>
  );
}
