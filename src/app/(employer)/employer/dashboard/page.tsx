import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import {
  Briefcase,
  Users,
  CalendarCheck,
  Award,
  PlusCircle,
  Clock,
  ArrowRight,
  TrendingUp,
  ChevronRight,
  Eye,
  FileText,
} from 'lucide-react';
import { auth } from '@/lib/auth';
import { db } from '@/lib/db';
import { getEmployerProfile, getEmployerDashboardStats } from '@/server/queries/users';
import { DashboardStatCard } from '@/components/shared/DashboardStatCard';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { formatDate, getApplicationStatusLabel } from '@/lib/utils';
import { EmptyState } from '@/components/shared/EmptyState';

export const metadata: Metadata = {
  title: 'Employer Dashboard',
  description: 'Manage recruitment pipelines, active job listings, and candidate applications.',
};

export default async function EmployerDashboardPage() {
  const session = await auth();
  if (!session || session.user.role !== 'EMPLOYER') {
    redirect('/login?callbackUrl=/employer/dashboard');
  }

  const employer = await getEmployerProfile(session.user.id);
  if (!employer) {
    redirect('/');
  }

  const stats = await getEmployerDashboardStats(employer.id);

  // Fetch recent active jobs
  const jobs = await db.job.findMany({
    where: { employerId: employer.id },
    orderBy: { createdAt: 'desc' },
    take: 5,
    include: {
      category: true,
      _count: { select: { applications: true } },
    },
  });

  return (
    <div className="dashboard-container space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-brand-600">
            {employer.companyName}
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
            Hiring & Operations Portal
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">
            Monitor applicant pipelines, schedule interviews, and publish new commercial job openings
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link href="/employer/jobs/new">
            <Button className="bg-brand-600 hover:bg-brand-700 text-white rounded-xl gap-1.5 shadow-md shadow-brand-600/20 font-bold">
              <PlusCircle className="h-4 w-4" />
              <span>Post New Role</span>
            </Button>
          </Link>
        </div>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <DashboardStatCard
          title="Active Job Openings"
          value={stats.activeJobs}
          subtitle="Currently published"
          icon={Briefcase}
          iconBg="bg-blue-50 text-blue-600 border border-blue-100"
        />

        <DashboardStatCard
          title="Total Applicants"
          value={stats.totalApplications}
          subtitle="Candidates received"
          icon={Users}
          trend={{ value: `${stats.thisWeekApplications} this week`, isPositive: true }}
          iconBg="bg-amber-50 text-amber-600 border border-amber-100"
        />

        <DashboardStatCard
          title="Hired Candidates"
          value={stats.hiredCount}
          subtitle="Positions filled"
          icon={Award}
          iconBg="bg-emerald-50 text-emerald-600 border border-emerald-100"
        />

        <DashboardStatCard
          title="Total Job Posts"
          value={employer._count.jobs}
          subtitle="All-time created"
          icon={FileText}
          iconBg="bg-purple-50 text-purple-600 border border-purple-100"
        />
      </div>

      {/* 2-Column Operational Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Left 2 Cols: Active Jobs & Application Counts */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold tracking-tight text-foreground">
              Job Performance & Pipeline
            </h2>
            <Link
              href="/employer/jobs"
              className="text-xs font-semibold text-brand-600 hover:text-brand-700 flex items-center gap-1"
            >
              <span>Manage all ({jobs.length})</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {jobs.length === 0 ? (
            <EmptyState
              icon={Briefcase}
              title="No job listings yet"
              description="Post your first vacancy to start receiving verified candidate applications."
              actionHref="/employer/jobs/new"
              actionLabel="Create First Job"
            />
          ) : (
            <div className="rounded-2xl border border-border/80 bg-card divide-y divide-border/60 overflow-hidden shadow-sm">
              {jobs.map((job) => (
                <div
                  key={job.id}
                  className="p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:bg-muted/20 transition-colors"
                >
                  <div className="space-y-1 flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-sm text-foreground truncate">
                        {job.title}
                      </span>
                      <Badge variant={job.status.toLowerCase() as never}>
                        {job.status}
                      </Badge>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                      <span>{job.location}</span>
                      <span>•</span>
                      <span>Created {formatDate(job.createdAt)}</span>
                      <span>•</span>
                      <span className="text-brand-600 font-semibold">
                        {job._count.applications} Applicants
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <Link href={`/employer/jobs/${job.id}/applicants`}>
                      <Button
                        size="sm"
                        className="bg-brand-50 text-brand-700 hover:bg-brand-100 border border-brand-200 text-xs font-bold"
                      >
                        Applicants ({job._count.applications})
                      </Button>
                    </Link>

                    <Link href={`/employer/jobs/${job.id}/edit`}>
                      <Button variant="ghost" size="sm" className="text-xs">
                        Edit
                      </Button>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Col: Recent Applicants Feed */}
        <div className="lg:col-span-1 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold tracking-tight text-foreground">
              Recent Candidates
            </h2>
          </div>

          <div className="space-y-3">
            {stats.recentApplicants.length === 0 ? (
              <div className="p-8 text-center rounded-2xl border border-dashed border-border/80 text-xs text-muted-foreground bg-card">
                No applicants received yet.
              </div>
            ) : (
              stats.recentApplicants.map((app) => (
                <div
                  key={app.id}
                  className="rounded-2xl border border-border/80 bg-card p-4 shadow-xs hover:border-brand-300 transition-all space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="font-bold text-sm text-foreground">
                        {app.candidate.name}
                      </h4>
                      <p className="text-xs text-brand-600 truncate max-w-[200px]">
                        {app.job.title}
                      </p>
                      {app.candidate.candidateProfile?.headline && (
                        <p className="text-[11px] text-muted-foreground line-clamp-1 mt-0.5">
                          {app.candidate.candidateProfile.headline}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-border/50 text-xs">
                    <Badge variant={app.status.toLowerCase() as never}>
                      {getApplicationStatusLabel(app.status)}
                    </Badge>
                    <Link
                      href={`/employer/jobs/${app.job.id}/applicants`}
                      className="font-bold text-brand-600 hover:underline inline-flex items-center gap-0.5"
                    >
                      <span>Review</span>
                      <ChevronRight className="h-3 w-3" />
                    </Link>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
