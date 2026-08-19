import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { auth } from '@/lib/auth';
import { getApplicationsByCandidate } from '@/server/queries/applications';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/shared/EmptyState';
import { Pagination } from '@/components/shared/Pagination';
import { ApplicationDetailModal } from '@/components/candidate/ApplicationDetailModal';
import {
  FileText,
  Building2,
  MapPin,
  Calendar,
  ChevronRight,
  Send,
  Clock,
  Briefcase,
} from 'lucide-react';
import { formatDate, getApplicationStatusLabel } from '@/lib/utils';

export const metadata: Metadata = {
  title: 'Track My Applications',
  description: 'View the status and timeline of all your submitted job applications.',
};

interface ApplicationsPageProps {
  searchParams: {
    page?: string;
  };
}

export default async function CandidateApplicationsPage({ searchParams }: ApplicationsPageProps) {
  const session = await auth();
  if (!session || session.user.role !== 'CANDIDATE') {
    redirect('/login?callbackUrl=/candidate/applications');
  }

  const page = searchParams.page ? parseInt(searchParams.page, 10) : 1;
  const { applications, total, totalPages, currentPage } = await getApplicationsByCandidate(
    session.user.id,
    page
  );

  return (
    <div className="dashboard-container space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
            My Applications
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">
            Track real-time hiring progress, interview invitations, and status updates ({total} total)
          </p>
        </div>

        <Link href="/jobs">
          <Button size="sm" className="bg-brand-600 hover:bg-brand-700 text-white rounded-xl gap-1.5 shadow-sm">
            <Briefcase className="h-4 w-4" />
            <span>Find More Roles</span>
          </Button>
        </Link>
      </div>

      {applications.length === 0 ? (
        <EmptyState
          icon={Send}
          title="No applications submitted yet"
          description="Browse active retail, cashier, supervisor, and logistics positions across Pakistan and submit your application."
          actionHref="/jobs"
          actionLabel="Explore Jobs"
        />
      ) : (
        <div className="space-y-4">
          <div className="rounded-2xl border border-border/80 bg-card divide-y divide-border/60 overflow-hidden shadow-sm">
            {applications.map((app) => (
              <div
                key={app.id}
                className="p-5 sm:p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 hover:bg-muted/20 transition-colors"
              >
                {/* Left: Job & Employer Info */}
                <div className="space-y-1.5 flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-bold text-brand-600">
                      {app.job.employer.companyName}
                    </span>
                    {app.job.category && (
                      <span className="text-[11px] text-muted-foreground bg-muted px-2 py-0.5 rounded-md">
                        {app.job.category.name}
                      </span>
                    )}
                  </div>

                  <h3 className="text-base font-bold text-foreground hover:text-brand-600 transition-colors">
                    <Link href={`/jobs/${app.job.slug}`}>{app.job.title}</Link>
                  </h3>

                  <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <MapPin className="h-3 w-3 text-slate-400" />
                      <span>{app.job.location}</span>
                    </div>
                    <span>•</span>
                    <div className="flex items-center gap-1">
                      <Calendar className="h-3 w-3 text-slate-400" />
                      <span>Applied {formatDate(app.appliedAt)}</span>
                    </div>
                    {app.employerNotes && (
                      <>
                        <span>•</span>
                        <span className="text-brand-700 font-medium text-[11px] bg-brand-50 px-2 py-0.5 rounded">
                          Feedback provided
                        </span>
                      </>
                    )}
                  </div>
                </div>

                {/* Right: Status Badge & Timeline Action */}
                <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-end pt-3 md:pt-0 border-t md:border-0 border-border/60">
                  <Badge variant={app.status.toLowerCase() as never}>
                    {getApplicationStatusLabel(app.status)}
                  </Badge>

                  <ApplicationDetailModal application={app} />
                </div>
              </div>
            ))}
          </div>

          <Pagination currentPage={currentPage} totalPages={totalPages} />
        </div>
      )}
    </div>
  );
}
