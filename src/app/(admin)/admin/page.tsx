import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { auth } from '@/lib/auth';
import { getPlatformStats } from '@/server/queries/users';
import { db } from '@/lib/db';
import { DashboardStatCard } from '@/components/shared/DashboardStatCard';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatDate, getApplicationStatusLabel } from '@/lib/utils';
import {
  Users,
  Briefcase,
  Send,
  ShieldCheck,
  TrendingUp,
  AlertCircle,
  Activity,
  ChevronRight,
  Building2,
  Clock,
} from 'lucide-react';

export const metadata: Metadata = {
  title: 'Admin Dashboard — Local Solutions',
  description: 'System-wide monitoring of jobs, users, applications, and platform health.',
};

export default async function AdminDashboardPage() {
  const session = await auth();
  if (!session || session.user.role !== 'ADMIN') {
    redirect('/login?callbackUrl=/admin');
  }

  const stats = await getPlatformStats();

  // Fetch recent data
  const [recentJobs, recentApplications, pendingJobs] = await Promise.all([
    db.job.findMany({
      orderBy: { createdAt: 'desc' },
      take: 5,
      include: {
        employer: { select: { companyName: true } },
        _count: { select: { applications: true } },
      },
    }),
    db.application.findMany({
      orderBy: { appliedAt: 'desc' },
      take: 5,
      include: {
        candidate: { select: { name: true } },
        job: {
          select: {
            title: true,
            employer: { select: { companyName: true } },
          },
        },
      },
    }),
    db.job.count({ where: { status: 'DRAFT' } }),
  ]);

  return (
    <div className="dashboard-container space-y-8">
      {/* Header */}
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-brand-600">
          Admin Control Centre
        </span>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
          Platform Overview
        </h1>
        <p className="text-xs sm:text-sm text-muted-foreground mt-1">
          Real-time snapshot of Local Solutions recruitment platform health and activity
        </p>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <DashboardStatCard
          title="Total Users"
          value={stats.totalUsers}
          subtitle={`${stats.candidateCount} candidates · ${stats.employerCount} employers`}
          icon={Users}
          iconBg="bg-blue-50 text-blue-600 border border-blue-100"
        />
        <DashboardStatCard
          title="Active Jobs"
          value={stats.activeJobs}
          subtitle={`${pendingJobs} drafts awaiting review`}
          icon={Briefcase}
          iconBg="bg-emerald-50 text-emerald-600 border border-emerald-100"
        />
        <DashboardStatCard
          title="Total Applications"
          value={stats.totalApplications}
          subtitle="All time submissions"
          icon={Send}
          iconBg="bg-amber-50 text-amber-600 border border-amber-100"
        />
        <DashboardStatCard
          title="Verified Employers"
          value={stats.verifiedEmployers}
          subtitle="Trust-certified companies"
          icon={ShieldCheck}
          iconBg="bg-purple-50 text-purple-600 border border-purple-100"
        />
      </div>

      {/* Quick Action Shortcuts */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { href: '/admin/users', label: 'Manage Users', icon: Users, color: 'text-blue-600 bg-blue-50 border-blue-200' },
          { href: '/admin/jobs', label: 'Moderate Jobs', icon: Briefcase, color: 'text-emerald-600 bg-emerald-50 border-emerald-200' },
          { href: '/admin/categories', label: 'Categories', icon: Activity, color: 'text-amber-600 bg-amber-50 border-amber-200' },
          { href: '/admin/activity', label: 'Audit Log', icon: Clock, color: 'text-purple-600 bg-purple-50 border-purple-200' },
        ].map((action) => (
          <Link key={action.href} href={action.href}>
            <div className={`p-4 rounded-2xl border flex items-center gap-3 hover:shadow-sm transition-all ${action.color}`}>
              <action.icon className="h-5 w-5 shrink-0" />
              <span className="text-xs font-bold">{action.label}</span>
            </div>
          </Link>
        ))}
      </div>

      {/* 2-Col Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Job Listings */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-foreground">Recent Job Posts</h2>
            <Link href="/admin/jobs" className="text-xs font-semibold text-brand-600 flex items-center gap-1">
              View all <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="rounded-2xl border border-border/80 bg-card divide-y divide-border/60 overflow-hidden shadow-sm">
            {recentJobs.map((job) => (
              <div key={job.id} className="p-4 flex items-center justify-between gap-3 hover:bg-muted/20 transition-colors">
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-foreground truncate">{job.title}</p>
                  <p className="text-[11px] text-muted-foreground">{job.employer.companyName} · {formatDate(job.createdAt)}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-[11px] text-brand-600 font-bold">{job._count.applications} apps</span>
                  <Badge variant={job.status.toLowerCase() as never}>{job.status}</Badge>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Applications */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-foreground">Recent Applications</h2>
          </div>

          <div className="rounded-2xl border border-border/80 bg-card divide-y divide-border/60 overflow-hidden shadow-sm">
            {recentApplications.map((app) => (
              <div key={app.id} className="p-4 flex items-center justify-between gap-3 hover:bg-muted/20 transition-colors">
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-foreground">{app.candidate.name}</p>
                  <p className="text-[11px] text-muted-foreground truncate">
                    {app.job.title} · {app.job.employer.companyName}
                  </p>
                </div>
                <Badge variant={app.status.toLowerCase() as never}>
                  {getApplicationStatusLabel(app.status)}
                </Badge>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
