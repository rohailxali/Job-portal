import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import {
  FileText,
  Clock,
  CalendarCheck,
  Bookmark,
  Sparkles,
  ArrowRight,
  ChevronRight,
  Briefcase,
  CheckCircle2,
  AlertCircle,
  User,
  Send,
} from 'lucide-react';
import { auth } from '@/lib/auth';
import { db } from '@/lib/db';
import { getCandidateDashboardStats, getCandidateProfile } from '@/server/queries/users';
import { getApplicationsByCandidate } from '@/server/queries/applications';
import { getFeaturedJobs } from '@/server/queries/jobs';
import { DashboardStatCard } from '@/components/shared/DashboardStatCard';
import { JobCard } from '@/components/shared/JobCard';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { EmptyState } from '@/components/shared/EmptyState';
import { formatDate, getApplicationStatusLabel } from '@/lib/utils';

export const metadata: Metadata = {
  title: 'Candidate Dashboard',
  description: 'Manage your job applications, profile completeness, and saved roles.',
};

export default async function CandidateDashboardPage() {
  const session = await auth();
  if (!session || session.user.role !== 'CANDIDATE') {
    redirect('/login?callbackUrl=/candidate/dashboard');
  }

  const userId = session.user.id;

  const [stats, profile, { applications }, recommendedJobs] = await Promise.all([
    getCandidateDashboardStats(userId),
    getCandidateProfile(userId),
    getApplicationsByCandidate(userId, 1),
    getFeaturedJobs(3),
  ]);

  const completion = profile?.profileCompletion ?? 20;

  return (
    <div className="dashboard-container space-y-8">
      {/* Welcome Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
            Welcome back, {session.user.name.split(' ')[0]} 👋
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">
            Track your application milestones and discover new openings tailored to your skills
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link href="/jobs">
            <Button size="sm" className="bg-brand-600 hover:bg-brand-700 text-white rounded-xl gap-1.5 shadow-sm">
              <Briefcase className="h-4 w-4" />
              <span>Search Openings</span>
            </Button>
          </Link>
        </div>
      </div>

      {/* Top 4 KPI Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <DashboardStatCard
          title="Total Applications"
          value={stats.totalApplications}
          subtitle="Positions applied to"
          icon={FileText}
          iconBg="bg-blue-50 text-blue-600 border border-blue-100"
        />

        <DashboardStatCard
          title="In Review / Shortlisted"
          value={stats.reviewing}
          subtitle="Actively evaluated"
          icon={Clock}
          iconBg="bg-amber-50 text-amber-600 border border-amber-100"
        />

        <DashboardStatCard
          title="Interviews"
          value={stats.interviews}
          subtitle="Scheduled interviews"
          icon={CalendarCheck}
          iconBg="bg-cyan-50 text-cyan-600 border border-cyan-100"
        />

        <DashboardStatCard
          title="Saved Roles"
          value={stats.savedJobs}
          subtitle="Bookmarked positions"
          icon={Bookmark}
          iconBg="bg-purple-50 text-purple-600 border border-purple-100"
        />
      </div>

      {/* Profile Completion Card (if not 100%) */}
      {completion < 100 && (
        <div className="rounded-2xl border border-brand-200/80 bg-gradient-to-r from-brand-50 to-indigo-50/50 p-6 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-2 flex-1">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-brand-600" />
              <h3 className="font-bold text-sm text-foreground">
                Profile Completeness: {completion}%
              </h3>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed max-w-xl">
              Employers prioritize profiles with verified work history, skills tags, and an attached resume. Complete your profile to boost interview invites.
            </p>
            {/* Progress Bar */}
            <div className="w-full max-w-md bg-white rounded-full h-2 overflow-hidden border border-brand-200/60">
              <div
                className="bg-brand-600 h-full rounded-full transition-all duration-500"
                style={{ width: `${completion}%` }}
              />
            </div>
          </div>

          <Link href="/candidate/profile" className="shrink-0">
            <Button size="sm" className="bg-brand-600 hover:bg-brand-700 text-white rounded-xl">
              Complete Profile
            </Button>
          </Link>
        </div>
      )}

      {/* 2-Column Dashboard Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Left 2 Cols: Recent Applications */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold tracking-tight text-foreground">
              Recent Applications
            </h2>
            <Link
              href="/candidate/applications"
              className="text-xs font-semibold text-brand-600 hover:text-brand-700 flex items-center gap-1"
            >
              <span>View all</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {applications.length === 0 ? (
            <EmptyState
              icon={Send}
              title="No applications submitted yet"
              description="Explore open vacancies in your city and submit your first application."
              actionHref="/jobs"
              actionLabel="Find Opportunities"
            />
          ) : (
            <div className="rounded-2xl border border-border/80 bg-card divide-y divide-border/60 overflow-hidden shadow-sm">
              {applications.slice(0, 5).map((app) => (
                <div key={app.id} className="p-5 flex items-center justify-between gap-4 hover:bg-muted/30 transition-colors">
                  <div className="space-y-1 flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/jobs/${app.job.slug}`}
                        className="font-bold text-sm text-foreground hover:text-brand-600 transition-colors truncate"
                      >
                        {app.job.title}
                      </Link>
                      <span className="text-xs text-muted-foreground">•</span>
                      <span className="text-xs text-muted-foreground truncate">
                        {app.job.employer.companyName}
                      </span>
                    </div>

                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                      <span>Applied {formatDate(app.appliedAt)}</span>
                      <span>•</span>
                      <span>{app.job.location}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <Badge variant={app.status.toLowerCase() as never}>
                      {getApplicationStatusLabel(app.status)}
                    </Badge>

                    <Link href={`/candidate/applications`}>
                      <Button variant="ghost" size="sm" className="text-xs h-8">
                        View
                      </Button>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Col: Recommended Opportunities */}
        <div className="lg:col-span-1 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold tracking-tight text-foreground">
              Recommended Roles
            </h2>
            <Link
              href="/jobs"
              className="text-xs font-semibold text-brand-600 hover:text-brand-700"
            >
              Browse
            </Link>
          </div>

          <div className="space-y-3">
            {recommendedJobs.map((job) => (
              <div
                key={job.id}
                className="rounded-2xl border border-border/80 bg-card p-4 shadow-xs hover:border-brand-300 transition-all space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-semibold text-sm text-foreground hover:text-brand-600 transition-colors leading-snug">
                      <Link href={`/jobs/${job.slug}`}>{job.title}</Link>
                    </h3>
                    <p className="text-xs text-muted-foreground">
                      {job.employer.companyName} • {job.location}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-border/50 text-xs">
                  <span className="font-semibold text-foreground">
                    {job.salaryVisible && job.salaryMin
                      ? `Rs. ${job.salaryMin.toLocaleString()}+`
                      : 'Competitive'}
                  </span>
                  <Link
                    href={`/jobs/${job.slug}`}
                    className="font-semibold text-brand-600 hover:underline inline-flex items-center gap-0.5"
                  >
                    <span>Details</span>
                    <ChevronRight className="h-3 w-3" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
