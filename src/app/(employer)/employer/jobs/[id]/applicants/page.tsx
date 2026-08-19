import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect, notFound } from 'next/navigation';
import { auth } from '@/lib/auth';
import { getEmployerProfile } from '@/server/queries/users';
import { getApplicationsByJob } from '@/server/queries/applications';
import { getJobById } from '@/server/queries/jobs';
import { ApplicantCard } from '@/components/employer/ApplicantCard';
import { EmptyState } from '@/components/shared/EmptyState';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Users, TrendingUp } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Applicant Pipeline',
  description: 'Review and manage candidates who applied to your job listing.',
};

interface ApplicantsPageProps {
  params: { id: string };
  searchParams: { status?: string };
}

export default async function JobApplicantsPage({ params, searchParams }: ApplicantsPageProps) {
  const session = await auth();
  if (!session || session.user.role !== 'EMPLOYER') {
    redirect('/login');
  }

  const employer = await getEmployerProfile(session.user.id);
  if (!employer) redirect('/');

  const [job, { applications }] = await Promise.all([
    getJobById(params.id),
    getApplicationsByJob(params.id),
  ]);

  if (!job || job.employer.userId !== session.user.id) {
    notFound();
  }

  const filterStatus = searchParams.status?.toUpperCase();
  const filtered = filterStatus
    ? applications.filter((a) => a.status === filterStatus)
    : applications;

  const statusCounts = {
    ALL: applications.length,
    REVIEWING: applications.filter((a) => a.status === 'REVIEWING').length,
    SHORTLISTED: applications.filter((a) => a.status === 'SHORTLISTED').length,
    INTERVIEW: applications.filter((a) => a.status === 'INTERVIEW').length,
    HIRED: applications.filter((a) => a.status === 'HIRED').length,
    REJECTED: applications.filter((a) => a.status === 'REJECTED').length,
  };

  const filterTabs = [
    { label: 'All', value: undefined, count: statusCounts.ALL },
    { label: 'Reviewing', value: 'reviewing', count: statusCounts.REVIEWING },
    { label: 'Shortlisted', value: 'shortlisted', count: statusCounts.SHORTLISTED },
    { label: 'Interview', value: 'interview', count: statusCounts.INTERVIEW },
    { label: 'Hired', value: 'hired', count: statusCounts.HIRED },
    { label: 'Rejected', value: 'rejected', count: statusCounts.REJECTED },
  ];

  return (
    <div className="dashboard-container space-y-8">
      {/* Back Navigation */}
      <div>
        <Link
          href="/employer/jobs"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to My Jobs</span>
        </Link>
      </div>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
            Applicant Pipeline
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            <span className="font-bold text-foreground">{job.title}</span> · {job.location}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right">
            <p className="text-2xl font-extrabold text-brand-600">{applications.length}</p>
            <p className="text-xs text-muted-foreground">Total Applicants</p>
          </div>
          <div className="h-12 w-12 rounded-xl bg-brand-50 text-brand-600 border border-brand-200 flex items-center justify-center">
            <Users className="h-6 w-6" />
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {filterTabs.map((tab) => {
          const isActive = (filterStatus ?? undefined) === (tab.value?.toUpperCase());
          const href = tab.value
            ? `/employer/jobs/${params.id}/applicants?status=${tab.value}`
            : `/employer/jobs/${params.id}/applicants`;

          return (
            <Link key={tab.label} href={href}>
              <button
                className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-xl border transition-all ${
                  isActive
                    ? 'bg-brand-600 text-white border-brand-600'
                    : 'border-border text-muted-foreground hover:border-brand-300 hover:text-foreground'
                }`}
              >
                {tab.label}
                <span
                  className={`inline-flex items-center justify-center text-[10px] h-4 w-4 rounded-full font-bold ${
                    isActive ? 'bg-white/20 text-white' : 'bg-muted text-muted-foreground'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            </Link>
          );
        })}
      </div>

      {/* Applicants List */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={Users}
          title={filterStatus ? `No ${filterStatus.toLowerCase()} applicants` : 'No applicants yet'}
          description={
            filterStatus
              ? 'No candidates in this stage. Update applicant statuses from the pipeline view.'
              : 'Your job listing is live — candidates will begin applying soon.'
          }
          actionHref={filterStatus ? `/employer/jobs/${params.id}/applicants` : undefined}
          actionLabel={filterStatus ? 'View all applicants' : undefined}
        />
      ) : (
        <div className="space-y-4">
          {filtered.map((app) => (
            <ApplicantCard key={app.id} application={app} />
          ))}
        </div>
      )}
    </div>
  );
}
