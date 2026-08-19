import React from 'react';
import {
  CheckCircle2,
  Clock,
  UserCheck,
  CalendarCheck,
  Award,
  XCircle,
  AlertCircle,
} from 'lucide-react';
import { formatDate } from '@/lib/utils';
import type { ApplicationStatus } from '@prisma/client';

interface TimelineItem {
  id: string;
  status: ApplicationStatus;
  note?: string | null;
  createdAt: Date | string;
}

interface ApplicationStatusTimelineProps {
  currentStatus: ApplicationStatus;
  timeline: TimelineItem[];
}

const ORDERED_STEPS: { status: ApplicationStatus; label: string; icon: React.ReactNode }[] = [
  { status: 'APPLIED', label: 'Submitted', icon: <Clock className="h-4 w-4" /> },
  { status: 'REVIEWING', label: 'In Review', icon: <UserCheck className="h-4 w-4" /> },
  { status: 'SHORTLISTED', label: 'Shortlisted', icon: <CheckCircle2 className="h-4 w-4" /> },
  { status: 'INTERVIEW', label: 'Interview', icon: <CalendarCheck className="h-4 w-4" /> },
  { status: 'HIRED', label: 'Hired', icon: <Award className="h-4 w-4" /> },
];

export function ApplicationStatusTimeline({
  currentStatus,
  timeline,
}: ApplicationStatusTimelineProps) {
  const isRejected = currentStatus === 'REJECTED';
  const isWithdrawn = currentStatus === 'WITHDRAWN';

  const statusIndexMap: Record<ApplicationStatus, number> = {
    APPLIED: 0,
    REVIEWING: 1,
    SHORTLISTED: 2,
    INTERVIEW: 3,
    OFFERED: 3.5,
    HIRED: 4,
    REJECTED: -1,
    WITHDRAWN: -2,
  };

  const currentIndex = statusIndexMap[currentStatus] ?? 0;

  return (
    <div className="space-y-6">
      {/* Horizontal Steps on Desktop */}
      {!isRejected && !isWithdrawn && (
        <div className="relative flex items-center justify-between">
          <div className="absolute left-0 top-1/2 -translate-y-1/2 h-0.5 w-full bg-border -z-0" />
          <div
            className="absolute left-0 top-1/2 -translate-y-1/2 h-0.5 bg-brand-600 transition-all duration-500 -z-0"
            style={{
              width: `${Math.min(100, (currentIndex / (ORDERED_STEPS.length - 1)) * 100)}%`,
            }}
          />

          {ORDERED_STEPS.map((step, idx) => {
            const isCompleted = currentIndex >= idx;
            const isCurrent = Math.floor(currentIndex) === idx;

            return (
              <div key={step.status} className="relative z-10 flex flex-col items-center gap-1.5 bg-background px-2">
                <div
                  className={`flex h-8 w-8 items-center justify-center rounded-full border-2 transition-all ${
                    isCompleted
                      ? 'border-brand-600 bg-brand-600 text-white shadow-sm'
                      : 'border-border bg-background text-muted-foreground'
                  } ${isCurrent ? 'ring-4 ring-brand-100' : ''}`}
                >
                  {isCompleted ? <CheckCircle2 className="h-4 w-4" /> : step.icon}
                </div>
                <span
                  className={`text-[11px] font-semibold ${
                    isCurrent
                      ? 'text-brand-600 font-bold'
                      : isCompleted
                      ? 'text-foreground'
                      : 'text-muted-foreground'
                  }`}
                >
                  {step.label}
                </span>
              </div>
            );
          })}
        </div>
      )}

      {/* Terminal status banners */}
      {isRejected && (
        <div className="flex items-center gap-3 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700">
          <XCircle className="h-5 w-5 shrink-0" />
          <div className="text-sm">
            <p className="font-semibold">Application Not Selected</p>
            <p className="text-xs text-red-600">The employer decided to proceed with other candidates for this opening.</p>
          </div>
        </div>
      )}

      {isWithdrawn && (
        <div className="flex items-center gap-3 p-4 rounded-xl bg-slate-100 border border-slate-200 text-slate-700">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <div className="text-sm">
            <p className="font-semibold">Application Withdrawn</p>
            <p className="text-xs text-slate-600">You withdrew this application from consideration.</p>
          </div>
        </div>
      )}

      {/* Detailed Timeline Log */}
      <div className="space-y-3 pt-2">
        <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Activity Log
        </h4>
        <div className="space-y-3">
          {timeline.map((entry, idx) => (
            <div key={entry.id || idx} className="flex items-start gap-3 text-sm">
              <div className="h-2 w-2 rounded-full bg-brand-600 mt-1.5 shrink-0" />
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-foreground text-xs uppercase">
                    {entry.status}
                  </span>
                  <span className="text-[11px] text-muted-foreground">
                    {formatDate(entry.createdAt)}
                  </span>
                </div>
                {entry.note && (
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {entry.note}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
