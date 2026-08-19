'use client';

import React, { useState, useTransition } from 'react';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Pagination } from '@/components/shared/Pagination';
import { moderateJobAction } from '@/server/actions/admin';
import { formatDate } from '@/lib/utils';
import {
  CheckCircle,
  XCircle,
  Archive,
  ShieldCheck,
  Eye,
  Users,
} from 'lucide-react';
import type { JobStatus } from '@prisma/client';

interface AdminJob {
  id: string;
  title: string;
  location: string;
  status: JobStatus;
  createdAt: Date;
  slug: string;
  employer: { companyName: string; isVerified: boolean };
  category: { name: string } | null;
  _count: { applications: number };
}

interface AdminJobsTableProps {
  jobs: AdminJob[];
  currentPage: number;
  totalPages: number;
  total: number;
  activeStatus?: string;
}

export function AdminJobsTable({
  jobs,
  currentPage,
  totalPages,
  total,
  activeStatus,
}: AdminJobsTableProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const applyStatus = (status: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (status) params.set('status', status);
    else params.delete('status');
    params.set('page', '1');
    router.push(`${pathname}?${params.toString()}`);
  };

  const handleModerate = (jobId: string, action: 'approve' | 'reject' | 'archive') => {
    startTransition(async () => {
      await moderateJobAction(jobId, action);
      router.refresh();
    });
  };

  const STATUS_FILTERS = ['', 'PUBLISHED', 'DRAFT', 'PAUSED', 'CLOSED'];

  return (
    <div className="space-y-5">
      {/* Status Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {STATUS_FILTERS.map((status) => (
          <button
            key={status}
            onClick={() => applyStatus(status)}
            className={`text-xs font-semibold px-3 py-1.5 rounded-xl border transition-all ${
              (activeStatus ?? '') === status
                ? 'bg-brand-600 text-white border-brand-600'
                : 'border-border text-muted-foreground hover:border-brand-300'
            }`}
          >
            {status || 'All'}
          </button>
        ))}
      </div>

      {/* Jobs Table */}
      <div className="rounded-2xl border border-border/80 bg-card overflow-hidden shadow-sm divide-y divide-border/60">
        {jobs.length === 0 ? (
          <div className="p-12 text-center text-xs text-muted-foreground">No jobs match this filter.</div>
        ) : (
          jobs.map((job) => (
            <div
              key={job.id}
              className="p-5 flex flex-col md:flex-row md:items-center gap-4 hover:bg-muted/20 transition-colors"
            >
              {/* Job Info */}
              <div className="flex-1 min-w-0 space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-bold text-sm text-foreground">{job.title}</span>
                  <Badge variant={job.status.toLowerCase() as never}>{job.status}</Badge>
                  {job.employer.isVerified && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded-md">
                      <ShieldCheck className="h-2.5 w-2.5" /> Verified
                    </span>
                  )}
                </div>
                <p className="text-xs text-muted-foreground">
                  <span className="font-semibold text-foreground/80">{job.employer.companyName}</span>
                  {job.category && ` · ${job.category.name}`}
                  {` · ${job.location}`}
                  {` · Posted ${formatDate(job.createdAt)}`}
                </p>
                <p className="text-[11px] text-brand-600 font-semibold">
                  {job._count.applications} applications received
                </p>
              </div>

              {/* Admin Actions */}
              <div className="flex items-center gap-2 shrink-0">
                <Link href={`/jobs/${job.slug}`} target="_blank">
                  <Button variant="ghost" size="sm" className="text-xs">
                    <Eye className="h-3.5 w-3.5" />
                  </Button>
                </Link>

                {job.status !== 'PUBLISHED' && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleModerate(job.id, 'approve')}
                    disabled={isPending}
                    className="text-xs text-emerald-600 border-emerald-200 hover:bg-emerald-50 rounded-xl"
                  >
                    <CheckCircle className="h-3.5 w-3.5 mr-1" />
                    Approve
                  </Button>
                )}

                {job.status === 'PUBLISHED' && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleModerate(job.id, 'reject')}
                    disabled={isPending}
                    className="text-xs text-red-600 border-red-200 hover:bg-red-50 rounded-xl"
                  >
                    <XCircle className="h-3.5 w-3.5 mr-1" />
                    Reject
                  </Button>
                )}

                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleModerate(job.id, 'archive')}
                  disabled={isPending}
                  className="text-xs text-slate-600 border-slate-200 hover:bg-slate-50 rounded-xl"
                >
                  <Archive className="h-3.5 w-3.5 mr-1" />
                  Archive
                </Button>
              </div>
            </div>
          ))
        )}
      </div>

      <Pagination currentPage={currentPage} totalPages={totalPages} />
    </div>
  );
}
