'use client';

import React, { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { updateJobStatusAction, deleteJobAction } from '@/server/actions/jobs';
import { formatDate } from '@/lib/utils';
import { Pencil, Trash2, Eye, MoreVertical, Play, Pause, X, Users } from 'lucide-react';
import Link from 'next/link';
import type { JobStatus } from '@prisma/client';

interface EmployerJobsTableProps {
  jobs: {
    id: string;
    title: string;
    location: string;
    employmentType: string;
    status: JobStatus;
    createdAt: Date;
    publishedAt: Date | null;
    closingDate: Date | null;
    slug: string;
    _count: { applications: number };
    category: { name: string } | null;
  }[];
}

export function EmployerJobsTable({ jobs }: EmployerJobsTableProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const handleStatusChange = async (jobId: string, newStatus: JobStatus) => {
    startTransition(async () => {
      await updateJobStatusAction(jobId, newStatus);
      router.refresh();
    });
    setActiveMenu(null);
  };

  const handleDelete = async (jobId: string) => {
    startTransition(async () => {
      await deleteJobAction(jobId);
      router.refresh();
    });
    setConfirmDelete(null);
  };

  if (jobs.length === 0) {
    return (
      <div className="text-center py-20 rounded-2xl border border-dashed border-border/80 bg-card text-muted-foreground text-sm">
        No job listings yet. Post your first vacancy to start receiving applications.
      </div>
    );
  }

  return (
    <>
      <div className="rounded-2xl border border-border/80 bg-card overflow-hidden shadow-sm divide-y divide-border/60">
        {jobs.map((job) => (
          <div
            key={job.id}
            className="p-5 sm:p-6 flex flex-col md:flex-row md:items-center gap-4 hover:bg-muted/20 transition-colors"
          >
            {/* Job Title + Meta */}
            <div className="flex-1 min-w-0 space-y-1.5">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-bold text-sm text-foreground">{job.title}</h3>
                <Badge variant={job.status.toLowerCase() as never}>{job.status}</Badge>
              </div>

              <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                {job.category && <span className="text-brand-600 font-semibold">{job.category.name}</span>}
                <span>•</span>
                <span>{job.location}</span>
                <span>•</span>
                <span>{job.employmentType.replace('_', ' ')}</span>
                <span>•</span>
                <span>Created {formatDate(job.createdAt)}</span>
                {job.closingDate && (
                  <>
                    <span>•</span>
                    <span className={new Date(job.closingDate) < new Date() ? 'text-red-500 font-bold' : ''}>
                      Closes {formatDate(job.closingDate)}
                    </span>
                  </>
                )}
              </div>
            </div>

            {/* Applicant Count Badge */}
            <Link
              href={`/employer/jobs/${job.id}/applicants`}
              className="inline-flex items-center gap-1.5 text-xs font-bold bg-brand-50 text-brand-700 border border-brand-200 px-3 py-1.5 rounded-xl hover:bg-brand-100 transition-colors shrink-0"
            >
              <Users className="h-3.5 w-3.5" />
              <span>{job._count.applications} Applicants</span>
            </Link>

            {/* Actions */}
            <div className="flex items-center gap-2 shrink-0">
              <Link href={`/jobs/${job.slug}`} target="_blank">
                <Button variant="ghost" size="sm" className="text-xs gap-1.5">
                  <Eye className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Preview</span>
                </Button>
              </Link>

              <Link href={`/employer/jobs/${job.id}/edit`}>
                <Button variant="ghost" size="sm" className="text-xs gap-1.5">
                  <Pencil className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Edit</span>
                </Button>
              </Link>

              {/* Status Toggle */}
              <div className="relative">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setActiveMenu(activeMenu === job.id ? null : job.id)}
                  className="text-xs"
                >
                  <MoreVertical className="h-4 w-4" />
                </Button>

                {activeMenu === job.id && (
                  <div className="absolute right-0 top-full mt-1 z-50 min-w-[160px] rounded-xl border border-border bg-card shadow-lg p-1 text-xs">
                    {job.status !== 'PUBLISHED' && (
                      <button
                        onClick={() => handleStatusChange(job.id, 'PUBLISHED')}
                        className="flex items-center gap-2 w-full px-3 py-2 rounded-lg hover:bg-muted text-emerald-700 font-medium"
                      >
                        <Play className="h-3.5 w-3.5" />
                        Publish
                      </button>
                    )}
                    {job.status === 'PUBLISHED' && (
                      <button
                        onClick={() => handleStatusChange(job.id, 'PAUSED')}
                        className="flex items-center gap-2 w-full px-3 py-2 rounded-lg hover:bg-muted text-amber-700 font-medium"
                      >
                        <Pause className="h-3.5 w-3.5" />
                        Pause
                      </button>
                    )}
                    {job.status !== 'CLOSED' && (
                      <button
                        onClick={() => handleStatusChange(job.id, 'CLOSED')}
                        className="flex items-center gap-2 w-full px-3 py-2 rounded-lg hover:bg-muted text-slate-700 font-medium"
                      >
                        <X className="h-3.5 w-3.5" />
                        Close
                      </button>
                    )}
                    <hr className="my-1 border-border/60" />
                    <button
                      onClick={() => { setConfirmDelete(job.id); setActiveMenu(null); }}
                      className="flex items-center gap-2 w-full px-3 py-2 rounded-lg hover:bg-red-50 text-red-600 font-medium"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Confirm Delete Dialog */}
      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <div className="bg-card rounded-3xl border border-border shadow-xl p-8 max-w-sm w-full mx-4 space-y-4">
            <h3 className="text-lg font-bold text-foreground">Delete Job Listing?</h3>
            <p className="text-sm text-muted-foreground">
              This action is permanent and will remove all associated applications from the system.
            </p>
            <div className="flex gap-3 pt-2">
              <Button
                variant="outline"
                onClick={() => setConfirmDelete(null)}
                className="flex-1 rounded-xl"
              >
                Cancel
              </Button>
              <Button
                onClick={() => handleDelete(confirmDelete)}
                disabled={isPending}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl"
              >
                {isPending ? 'Deleting…' : 'Delete Permanently'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
