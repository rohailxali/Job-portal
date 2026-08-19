import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { getJobs, getCategories } from '@/server/queries/jobs';
import { JobCard } from '@/components/shared/JobCard';
import { JobFilters } from '@/components/shared/JobFilters';
import { Pagination } from '@/components/shared/Pagination';
import { EmptyState } from '@/components/shared/EmptyState';
import { auth } from '@/lib/auth';
import { Search, Briefcase, SlidersHorizontal } from 'lucide-react';
import { Button } from '@/components/ui/button';

export const metadata: Metadata = {
  title: 'Browse Jobs & Open Positions',
  description: 'Search and filter open jobs in store supervision, cashiering, sales, customer care, and logistics across Pakistan.',
};

interface JobsPageProps {
  searchParams: {
    query?: string;
    location?: string;
    categoryId?: string;
    employmentType?: string;
    workplaceType?: string;
    experienceLevel?: string;
    salaryMin?: string;
    datePosted?: string;
    sort?: 'newest' | 'oldest' | 'salary_high' | 'salary_low';
    page?: string;
  };
}

export default async function JobsPage({ searchParams }: JobsPageProps) {
  const session = await auth();
  const page = searchParams.page ? parseInt(searchParams.page, 10) : 1;
  const datePosted = searchParams.datePosted ? parseInt(searchParams.datePosted, 10) : undefined;
  const salaryMin = searchParams.salaryMin ? parseInt(searchParams.salaryMin, 10) : undefined;

  const [categories, { jobs, total, totalPages, currentPage }] = await Promise.all([
    getCategories(),
    getJobs({
      query: searchParams.query,
      location: searchParams.location,
      categoryId: searchParams.categoryId,
      employmentType: searchParams.employmentType,
      workplaceType: searchParams.workplaceType,
      experienceLevel: searchParams.experienceLevel,
      salaryMin,
      datePosted,
      sort: searchParams.sort,
      page,
    }),
  ]);

  const isCandidate = session?.user?.role === 'CANDIDATE';

  return (
    <div className="bg-slate-50/50 min-h-screen py-8 md:py-12">
      <div className="page-container space-y-8">
        {/* Page Header */}
        <div className="space-y-2">
          <h1 className="text-3xl font-extrabold tracking-tight text-foreground">
            Explore Opportunities
          </h1>
          <p className="text-sm text-muted-foreground">
            Showing {jobs.length > 0 ? (page - 1) * 12 + 1 : 0}–{Math.min(page * 12, total)} of {total} verified openings
          </p>
        </div>

        {/* 2-Column Desktop Grid Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
          {/* Left Column: Filters Sidebar */}
          <aside className="lg:col-span-1">
            <Suspense fallback={<div className="h-96 rounded-2xl bg-muted animate-pulse" />}>
              <JobFilters categories={categories} />
            </Suspense>
          </aside>

          {/* Right Column: Search Results */}
          <main className="lg:col-span-3 space-y-6">
            {jobs.length === 0 ? (
              <EmptyState
                icon={Search}
                title="No matching opportunities found"
                description="Try adjusting your keywords, selecting a broader city, or clearing some of your filter criteria to discover more jobs."
                actionHref="/jobs"
                actionLabel="Clear all filters"
              />
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {jobs.map((job) => (
                    <JobCard
                      key={job.id}
                      job={{
                        id: job.id,
                        title: job.title,
                        slug: job.slug,
                        description: job.description,
                        location: job.location,
                        employmentType: job.employmentType,
                        workplaceType: job.workplaceType,
                        experienceLevel: job.experienceLevel,
                        salaryMin: job.salaryMin,
                        salaryMax: job.salaryMax,
                        salaryVisible: job.salaryVisible,
                        salaryCurrency: job.salaryCurrency,
                        salaryPeriod: job.salaryPeriod,
                        skills: job.skills,
                        publishedAt: job.publishedAt,
                        employer: job.employer,
                        category: job.category,
                      }}
                      isCandidate={isCandidate}
                    />
                  ))}
                </div>

                {/* Pagination */}
                <Pagination currentPage={currentPage} totalPages={totalPages} />
              </>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
