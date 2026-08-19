'use client';

import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ApplicationStatusTimeline } from '@/components/shared/ApplicationStatusTimeline';
import { withdrawApplicationAction } from '@/server/actions/applications';
import {
  Building2,
  MapPin,
  Calendar,
  FileText,
  AlertTriangle,
  Download,
  Eye,
} from 'lucide-react';
import { formatDate, getApplicationStatusLabel } from '@/lib/utils';
import type { ApplicationStatus } from '@prisma/client';

interface ApplicationDetailModalProps {
  application: {
    id: string;
    status: ApplicationStatus;
    appliedAt: Date | string;
    coverLetter?: string | null;
    resumeUrl?: string | null;
    resumeFileName?: string | null;
    job: {
      id: string;
      title: string;
      slug: string;
      location: string;
      employer: {
        companyName: string;
      };
    };
    timeline: {
      id: string;
      status: ApplicationStatus;
      note?: string | null;
      createdAt: Date | string;
    }[];
  };
}

export function ApplicationDetailModal({ application }: ApplicationDetailModalProps) {
  const [open, setOpen] = useState(false);
  const [isWithdrawing, setIsWithdrawing] = useState(false);

  const canWithdraw =
    application.status === 'APPLIED' ||
    application.status === 'REVIEWING' ||
    application.status === 'SHORTLISTED';

  const handleWithdraw = async () => {
    if (!confirm('Are you sure you want to withdraw your application for this position?')) return;
    setIsWithdrawing(true);
    try {
      const res = await withdrawApplicationAction(application.id);
      if (res.success) {
        setOpen(false);
      } else {
        alert(res.error || 'Failed to withdraw application');
      }
    } catch {
      alert('An error occurred');
    } finally {
      setIsWithdrawing(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="rounded-lg text-xs gap-1.5 h-8">
          <Eye className="h-3.5 w-3.5" />
          <span>Timeline</span>
        </Button>
      </DialogTrigger>

      <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="space-y-1">
            <span className="text-xs font-semibold text-muted-foreground">
              {application.job.employer.companyName}
            </span>
            <DialogTitle className="text-xl font-extrabold text-foreground">
              {application.job.title}
            </DialogTitle>
          </div>
        </DialogHeader>

        <div className="space-y-6 pt-2">
          {/* Status badge and metadata */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-muted/60">
            <div className="space-y-1">
              <span className="text-[11px] font-semibold text-muted-foreground uppercase">
                Current Status
              </span>
              <div>
                <Badge variant={application.status.toLowerCase() as never}>
                  {getApplicationStatusLabel(application.status)}
                </Badge>
              </div>
            </div>

            <div className="space-y-1 text-right">
              <span className="text-[11px] font-semibold text-muted-foreground uppercase">
                Applied On
              </span>
              <p className="text-xs font-bold text-foreground">
                {formatDate(application.appliedAt)}
              </p>
            </div>
          </div>

          {/* Stepper Timeline */}
          <div className="pt-2">
            <ApplicationStatusTimeline
              currentStatus={application.status}
              timeline={application.timeline}
            />
          </div>

          {/* Cover Letter excerpt */}
          {application.coverLetter && (
            <div className="space-y-2 pt-4 border-t border-border/60">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Your Submitted Note / Cover Letter
              </h4>
              <p className="text-xs text-foreground/80 bg-slate-50 p-3.5 rounded-xl border border-slate-200/60 leading-relaxed whitespace-pre-line">
                {application.coverLetter}
              </p>
            </div>
          )}

          {/* Attached resume */}
          {application.resumeUrl && (
            <div className="space-y-2 pt-2">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Attached Resume
              </h4>
              <div className="flex items-center justify-between p-3 rounded-xl bg-brand-50/60 border border-brand-200 text-xs">
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-brand-600" />
                  <span className="font-semibold text-brand-900 truncate max-w-xs">
                    {application.resumeFileName || 'Submitted Resume Document'}
                  </span>
                </div>
                <a
                  href={application.resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-brand-600 hover:underline inline-flex items-center gap-1"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>View</span>
                </a>
              </div>
            </div>
          )}

          {/* Withdraw action button */}
          {canWithdraw && (
            <div className="pt-4 border-t border-border/60 flex items-center justify-between">
              <span className="text-xs text-muted-foreground">
                Changed your mind or accepted another offer?
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={handleWithdraw}
                isLoading={isWithdrawing}
                className="text-xs text-destructive hover:bg-destructive/10 hover:text-destructive border-destructive/30 rounded-lg"
              >
                Withdraw Application
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
