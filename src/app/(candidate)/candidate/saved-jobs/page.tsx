import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { auth } from '@/lib/auth';
import { getSavedJobs } from '@/server/queries/applications';
import { JobCard } from '@/components/shared/JobCard';
import { EmptyState } from '@/components/shared/EmptyState';
import { Bookmark, Briefcase } from 'lucide-react';
import { Button } from '@/components/ui/button';

export const metadata: Metadata = {
  title: 'Saved Positions',
  description: 'Manage the job openings you bookmarked to revisit or apply later.',
};

export default async function CandidateSavedJobsPage() {
  const session = await auth();
  if (!session || session.user.role !== 'CANDIDATE') {
    redirect('/login?callbackUrl=/candidate/saved-jobs');
  }

  const savedJobs = await getSavedJobs(session.user.id);

  return (
    <div className="dashboard-container space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
            Saved Positions
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">
            Revisit your bookmarked vacancies and apply when you are ready ({savedJobs.length} saved)
          </p>
        </div>

        <Link href="/jobs">
          <Button size="sm" className="bg-brand-600 hover:bg-brand-700 text-white rounded-xl gap-1.5 shadow-sm">
            <Briefcase className="h-4 w-4" />
            <span>Discover Roles</span>
          </Button>
        </Link>
      </div>

      {savedJobs.length === 0 ? (
        <EmptyState
          icon={Bookmark}
          title="No saved jobs yet"
          description="Explore verified opportunities and bookmark positions you want to review or apply to later."
          actionHref="/jobs"
          actionLabel="Browse Available Jobs"
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {savedJobs.map((saved) => (
            <JobCard
              key={saved.job.id}
              job={{
                id: saved.job.id,
                title: saved.job.title,
                slug: saved.job.slug,
                description: saved.job.description,
                location: saved.job.location,
                employmentType: saved.job.employmentType,
                workplaceType: saved.job.workplaceType,
                experienceLevel: saved.job.experienceLevel,
                salaryMin: saved.job.salaryMin,
                salaryMax: saved.job.salaryMax,
                salaryVisible: saved.job.salaryVisible,
                salaryCurrency: saved.job.salaryCurrency,
                salaryPeriod: saved.job.salaryPeriod,
                skills: saved.job.skills,
                publishedAt: saved.job.publishedAt,
                employer: saved.job.employer,
                category: saved.job.category,
                isSaved: true,
              }}
              isCandidate={true}
            />
          ))}
        </div>
      )}
    </div>
  );
}
