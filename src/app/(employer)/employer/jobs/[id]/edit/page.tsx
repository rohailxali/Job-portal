import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect, notFound } from 'next/navigation';
import { auth } from '@/lib/auth';
import { getEmployerProfile } from '@/server/queries/users';
import { getCategories, getJobById } from '@/server/queries/jobs';
import { JobForm } from '@/components/employer/JobForm';
import { ArrowLeft } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Edit Job Listing',
  description: 'Update your job listing details on Local Solutions.',
};

interface EditJobPageProps {
  params: { id: string };
}

export default async function EditJobPage({ params }: EditJobPageProps) {
  const session = await auth();
  if (!session || session.user.role !== 'EMPLOYER') {
    redirect('/login');
  }

  const employer = await getEmployerProfile(session.user.id);
  if (!employer) redirect('/');

  const [job, categories] = await Promise.all([
    getJobById(params.id),
    getCategories(),
  ]);

  if (!job || job.employer.userId !== session.user.id) {
    notFound();
  }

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
          Edit: {job.title}
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Update role details, compensation, and requirements.
        </p>
      </div>

      <JobForm
        categories={categories}
        initialData={{
          id: job.id,
          title: job.title,
          categoryId: job.categoryId ?? '',
          location: job.location,
          employmentType: job.employmentType,
          workplaceType: job.workplaceType,
          experienceLevel: job.experienceLevel,
          description: job.description,
          responsibilities: job.responsibilities,
          qualifications: job.qualifications,
          skills: job.skills,
          benefits: job.benefits,
          salaryMin: job.salaryMin,
          salaryMax: job.salaryMax,
          salaryVisible: job.salaryVisible,
          salaryCurrency: job.salaryCurrency ?? 'PKR',
          salaryPeriod: job.salaryPeriod ?? 'monthly',
          closingDate: job.closingDate,
          status: job.status,
        }}
      />
    </div>
  );
}
