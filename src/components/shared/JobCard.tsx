'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  MapPin,
  Building2,
  Calendar,
  Bookmark,
  Briefcase,
  ChevronRight,
  Sparkles,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  formatSalary,
  formatRelativeDate,
  getEmploymentTypeLabel,
  getWorkplaceTypeLabel,
  getExperienceLevelLabel,
} from '@/lib/utils';
import { toggleSaveJobAction } from '@/server/actions/applications';

export interface JobCardData {
  id: string;
  title: string;
  slug: string;
  description: string;
  location: string;
  employmentType: string;
  workplaceType: string;
  experienceLevel: string;
  salaryMin?: number | null;
  salaryMax?: number | null;
  salaryVisible?: boolean;
  salaryCurrency?: string;
  salaryPeriod?: string;
  skills: string[];
  publishedAt?: Date | string | null;
  employer: {
    id: string;
    companyName: string;
    logoUrl?: string | null;
    location?: string | null;
    slug: string;
  };
  category?: {
    id: string;
    name: string;
    icon?: string | null;
  } | null;
  isSaved?: boolean;
}

interface JobCardProps {
  job: JobCardData;
  isCandidate?: boolean;
  showSaveButton?: boolean;
}

export function JobCard({ job, isCandidate = false, showSaveButton = true }: JobCardProps) {
  const [saved, setSaved] = useState(job.isSaved || false);
  const [isSaving, setIsSaving] = useState(false);

  const handleToggleSave = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isCandidate) {
      // If not logged in as candidate, redirect to login
      window.location.href = `/login?callbackUrl=/jobs/${job.slug}`;
      return;
    }

    setIsSaving(true);
    try {
      const res = await toggleSaveJobAction(job.id);
      if (res.success && res.data) {
        setSaved(res.data.saved);
      }
    } catch {
      // Silent error
    } finally {
      setIsSaving(false);
    }
  };

  const formattedSalary = job.salaryVisible
    ? formatSalary(job.salaryMin, job.salaryMax, job.salaryCurrency, job.salaryPeriod)
    : 'Salary competitive';

  return (
    <div className="group relative rounded-xl border border-border/80 bg-card p-5 shadow-card transition-all duration-200 hover:border-brand-300 hover:shadow-card-hover hover:-translate-y-[1px]">
      <div className="flex items-start justify-between gap-4">
        {/* Company Logo & Job Header */}
        <div className="flex items-start gap-3.5 flex-1 min-w-0">
          <div className="h-11 w-11 rounded-xl bg-brand-50 border border-brand-100 flex items-center justify-center text-brand-600 font-bold shrink-0 text-base overflow-hidden">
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

          <div className="space-y-1 flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-semibold text-muted-foreground truncate hover:text-brand-600 transition-colors">
                {job.employer.companyName}
              </span>
              {job.category && (
                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                  <span>{job.category.icon || '💼'}</span>
                  <span>{job.category.name}</span>
                </span>
              )}
            </div>

            <h3 className="text-base font-semibold text-foreground group-hover:text-brand-600 transition-colors leading-snug">
              <Link href={`/jobs/${job.slug}`} className="focus-visible:outline-none">
                <span className="absolute inset-0" aria-hidden="true" />
                {job.title}
              </Link>
            </h3>
          </div>
        </div>

        {/* Save Job Button */}
        {showSaveButton && (
          <button
            onClick={handleToggleSave}
            disabled={isSaving}
            aria-label={saved ? 'Unsave job' : 'Save job'}
            className={`relative z-10 p-2 rounded-lg transition-colors focus-visible:outline-none ${
              saved
                ? 'text-brand-600 bg-brand-50 hover:bg-brand-100'
                : 'text-muted-foreground hover:text-foreground hover:bg-muted'
            }`}
          >
            <Bookmark className={`h-4 w-4 ${saved ? 'fill-current' : ''}`} />
          </button>
        )}
      </div>

      {/* Meta tags (Location, Type, Workplace, Salary) */}
      <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
        <div className="flex items-center gap-1 bg-muted/60 px-2.5 py-1 rounded-md">
          <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
          <span>{job.location}</span>
        </div>

        <div className="flex items-center gap-1 bg-muted/60 px-2.5 py-1 rounded-md">
          <Briefcase className="h-3.5 w-3.5 text-slate-400 shrink-0" />
          <span>{getEmploymentTypeLabel(job.employmentType)}</span>
        </div>

        <span className="inline-block px-2.5 py-1 rounded-md bg-brand-50/70 text-brand-700 font-medium">
          {getWorkplaceTypeLabel(job.workplaceType)}
        </span>

        {job.publishedAt && (
          <div className="flex items-center gap-1 text-[11px] text-slate-400 ml-auto">
            <Calendar className="h-3 w-3" />
            <span>{formatRelativeDate(job.publishedAt)}</span>
          </div>
        )}
      </div>

      {/* Skills Pill list */}
      {job.skills && job.skills.length > 0 && (
        <div className="mt-3.5 flex flex-wrap gap-1.5 pt-3 border-t border-border/50">
          {job.skills.slice(0, 4).map((skill, idx) => (
            <span
              key={idx}
              className="text-[11px] font-medium bg-slate-50 text-slate-600 border border-slate-200/80 px-2 py-0.5 rounded"
            >
              {skill}
            </span>
          ))}
          {job.skills.length > 4 && (
            <span className="text-[11px] font-medium text-muted-foreground px-1.5 py-0.5">
              +{job.skills.length - 4} more
            </span>
          )}
        </div>
      )}

      {/* Footer Info: Salary + Details Arrow */}
      <div className="mt-3.5 flex items-center justify-between pt-3 border-t border-border/50">
        <div className="font-semibold text-sm text-foreground">
          {formattedSalary}
        </div>
        <div className="flex items-center gap-1 text-xs font-semibold text-brand-600 group-hover:translate-x-0.5 transition-transform">
          <span>View Role</span>
          <ChevronRight className="h-3.5 w-3.5" />
        </div>
      </div>
    </div>
  );
}
