import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import {
  MapPin,
  Building2,
  Calendar,
  Clock,
  Briefcase,
  CheckCircle2,
  Bookmark,
  Share2,
  ArrowLeft,
  DollarSign,
  AlertCircle,
  ExternalLink,
  ShieldCheck,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  getJobBySlug,
  incrementJobView,
} from '@/server/queries/jobs';
import { checkExistingApplication, getSavedJobs } from '@/server/queries/applications';
import { auth } from '@/lib/auth';
import {
  formatDate,
  formatRelativeDate,
  formatSalary,
  getEmploymentTypeLabel,
  getWorkplaceTypeLabel,
  getExperienceLevelLabel,
} from '@/lib/utils';
import { JobDetailActions } from '@/components/candidate/JobDetailActions';

interface JobDetailPageProps {
  params: {
    slug: string;
  };
}

export async function generateMetadata({ params }: JobDetailPageProps): Promise<Metadata> {
  const job = await getJobBySlug(params.slug);
  if (!job) return { title: 'Job Not Found' };

  return {
    title: `${job.title} at ${job.employer.companyName}`,
    description: job.description.slice(0, 160),
    openGraph: {
      title: `${job.title} — ${job.employer.companyName}`,
      description: job.description.slice(0, 160),
    },
  };
}

export default async function JobDetailPage({ params }: JobDetailPageProps) {
  const session = await auth();
  const job = await getJobBySlug(params.slug);

  if (!job) {
    notFound();
  }

  // Increment view count asynchronously
  incrementJobView(job.id).catch(() => {});

  let existingApplication = null;
  let isSaved = false;

  if (session?.user && session.user.role === 'CANDIDATE') {
    const [app, savedList] = await Promise.all([
      checkExistingApplication(job.id, session.user.id),
      getSavedJobs(session.user.id),
    ]);
    existingApplication = app;
    isSaved = savedList.some((s) => s.jobId === job.id);
  }

  const isClosed =
    job.status !== 'PUBLISHED' ||
    (job.closingDate && new Date(job.closingDate) < new Date());

  const formattedSalary = job.salaryVisible
    ? formatSalary(job.salaryMin, job.salaryMax, job.salaryCurrency, job.salaryPeriod)
    : 'Salary Competitive';

  return (
    <div className="bg-slate-50/50 min-h-screen py-8 md:py-12">
      <div className="page-container space-y-8">
        {/* Back Link */}
        <div>
          <Link
            href="/jobs"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to all jobs</span>
          </Link>
        </div>

        {/* Closed or Draft Banner */}
        {isClosed && (
          <div className="flex items-center gap-3 p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800 text-sm">
            <AlertCircle className="h-5 w-5 shrink-0 text-amber-600" />
            <div>
              <p className="font-semibold">This position is no longer accepting new applications.</p>
              <p className="text-xs text-amber-700">The listing has expired or was filled by the hiring team.</p>
            </div>
          </div>
        )}

        {/* 2-Column Details Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          {/* Main Job Body (Left 2 cols) */}
          <main className="lg:col-span-2 space-y-6">
            {/* Header Card */}
            <div className="rounded-2xl border border-border/80 bg-card p-6 md:p-8 shadow-sm space-y-6">
              <div className="flex items-start gap-4">
                <div className="h-16 w-16 rounded-2xl bg-brand-50 border border-brand-100 flex items-center justify-center text-brand-600 font-bold text-xl shrink-0 overflow-hidden shadow-xs">
                  {job.employer.logoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={job.employer.logoUrl}
                      alt={job.employer.companyName}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span>{job.employer.companyName.charAt(0)}</span>
                  )}
                </div>

                <div className="space-y-1.5 flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold text-sm text-foreground">
                      {job.employer.companyName}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200/60">
                      <ShieldCheck className="h-3 w-3" />
                      <span>Verified Employer</span>
                    </span>
                  </div>

                  <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground leading-snug">
                    {job.title}
                  </h1>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground pt-1">
                    <div className="flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-slate-400" />
                      <span>{job.location}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Briefcase className="h-3.5 w-3.5 text-slate-400" />
                      <span>{getEmploymentTypeLabel(job.employmentType)}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-slate-400" />
                      <span>{getWorkplaceTypeLabel(job.workplaceType)}</span>
                    </div>
                    {job.publishedAt && (
                      <div className="flex items-center gap-1 text-slate-400">
                        <Calendar className="h-3.5 w-3.5" />
                        <span>Posted {formatRelativeDate(job.publishedAt)}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Description Section */}
            <div className="rounded-2xl border border-border/80 bg-card p-6 md:p-8 shadow-sm space-y-6">
              <div className="space-y-3">
                <h2 className="text-lg font-bold tracking-tight text-foreground">
                  Role Overview
                </h2>
                <p className="text-sm text-foreground/80 leading-relaxed whitespace-pre-line">
                  {job.description}
                </p>
              </div>

              {/* Responsibilities */}
              {job.responsibilities && job.responsibilities.length > 0 && (
                <div className="space-y-3 pt-4 border-t border-border/60">
                  <h3 className="text-base font-bold tracking-tight text-foreground">
                    Key Responsibilities
                  </h3>
                  <ul className="space-y-2 text-sm text-foreground/80">
                    {job.responsibilities.map((resp, idx) => (
                      <li key={idx} className="flex items-start gap-2.5">
                        <CheckCircle2 className="h-4 w-4 text-brand-600 mt-0.5 shrink-0" />
                        <span className="leading-relaxed">{resp}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Qualifications */}
              {job.qualifications && job.qualifications.length > 0 && (
                <div className="space-y-3 pt-4 border-t border-border/60">
                  <h3 className="text-base font-bold tracking-tight text-foreground">
                    Qualifications & Requirements
                  </h3>
                  <ul className="space-y-2 text-sm text-foreground/80">
                    {job.qualifications.map((qual, idx) => (
                      <li key={idx} className="flex items-start gap-2.5">
                        <div className="h-1.5 w-1.5 rounded-full bg-brand-600 mt-2 shrink-0" />
                        <span className="leading-relaxed">{qual}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Skills */}
              {job.skills && job.skills.length > 0 && (
                <div className="space-y-3 pt-4 border-t border-border/60">
                  <h3 className="text-base font-bold tracking-tight text-foreground">
                    Desired Skills & Competencies
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {job.skills.map((skill, idx) => (
                      <span
                        key={idx}
                        className="px-3 py-1 text-xs font-semibold rounded-lg bg-brand-50 text-brand-700 border border-brand-200/80"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Benefits */}
              {job.benefits && job.benefits.length > 0 && (
                <div className="space-y-3 pt-4 border-t border-border/60">
                  <h3 className="text-base font-bold tracking-tight text-foreground">
                    Compensation & Perks
                  </h3>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm text-foreground/80">
                    {job.benefits.map((benefit, idx) => (
                      <li key={idx} className="flex items-center gap-2 bg-slate-50 p-2.5 rounded-lg border border-slate-200/60">
                        <span className="text-brand-600 font-bold">✓</span>
                        <span className="text-xs font-medium">{benefit}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Employer Info Card */}
            <div className="rounded-2xl border border-border/80 bg-card p-6 md:p-8 shadow-sm space-y-4">
              <h3 className="text-base font-bold tracking-tight text-foreground">
                About {job.employer.companyName}
              </h3>
              {job.employer.tagline && (
                <p className="text-xs font-medium text-brand-600">
                  {job.employer.tagline}
                </p>
              )}
              <p className="text-sm text-muted-foreground leading-relaxed">
                {job.employer.description || 'Verified commercial employer on Local Solutions platform.'}
              </p>
              <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground pt-2">
                {job.employer.industry && (
                  <div>
                    <span className="font-semibold text-foreground">Industry:</span> {job.employer.industry}
                  </div>
                )}
                {job.employer.companySize && (
                  <div>
                    <span className="font-semibold text-foreground">Team Size:</span> {job.employer.companySize} employees
                  </div>
                )}
                {job.employer.location && (
                  <div>
                    <span className="font-semibold text-foreground">Headquarters:</span> {job.employer.location}
                  </div>
                )}
              </div>
            </div>
          </main>

          {/* Sticky Application Sidebar (Right col) */}
          <aside className="lg:col-span-1 space-y-6 sticky top-24">
            <div className="rounded-2xl border border-border/80 bg-card p-6 shadow-sm space-y-6">
              <div className="space-y-1">
                <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Compensation
                </span>
                <div className="text-2xl font-extrabold text-foreground">
                  {formattedSalary}
                </div>
              </div>

              {/* Action Buttons Component */}
              <JobDetailActions
                jobId={job.id}
                jobSlug={job.slug}
                isClosed={isClosed}
                existingApplication={existingApplication ? { status: existingApplication.status } : null}
                isSaved={isSaved}
                userRole={session?.user?.role}
              />

              <div className="space-y-3 pt-4 border-t border-border/60 text-xs text-muted-foreground">
                <div className="flex justify-between py-1">
                  <span>Experience</span>
                  <span className="font-semibold text-foreground">
                    {getExperienceLevelLabel(job.experienceLevel)}
                  </span>
                </div>
                <div className="flex justify-between py-1">
                  <span>Workplace Type</span>
                  <span className="font-semibold text-foreground">
                    {getWorkplaceTypeLabel(job.workplaceType)}
                  </span>
                </div>
                <div className="flex justify-between py-1">
                  <span>Employment</span>
                  <span className="font-semibold text-foreground">
                    {getEmploymentTypeLabel(job.employmentType)}
                  </span>
                </div>
                {job.closingDate && (
                  <div className="flex justify-between py-1">
                    <span>Application Deadline</span>
                    <span className="font-semibold text-foreground">
                      {formatDate(job.closingDate)}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
