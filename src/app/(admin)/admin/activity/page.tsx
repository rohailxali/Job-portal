import React from 'react';
import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { auth } from '@/lib/auth';
import { db } from '@/lib/db';
import { formatDate } from '@/lib/utils';
import { Pagination } from '@/components/shared/Pagination';
import { Badge } from '@/components/ui/badge';
import { Activity, User, Briefcase, Shield, Settings } from 'lucide-react';
import type { AuditAction } from '@prisma/client';

export const metadata: Metadata = {
  title: 'Audit Activity Log',
  description: 'Full chronological audit trail of admin and system actions.',
};

interface AdminActivityPageProps {
  searchParams: { page?: string };
}

const ACTION_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  USER_CREATED: User,
  USER_UPDATED: User,
  USER_SUSPENDED: Shield,
  USER_ACTIVATED: Shield,
  JOB_CREATED: Briefcase,
  JOB_UPDATED: Briefcase,
  JOB_APPROVED: Briefcase,
  JOB_REJECTED: Briefcase,
  JOB_ARCHIVED: Briefcase,
  CATEGORY_CREATED: Settings,
  CATEGORY_UPDATED: Settings,
};

const ACTION_COLORS: Record<string, string> = {
  USER_SUSPENDED: 'text-red-700 bg-red-50 border-red-200',
  USER_ACTIVATED: 'text-emerald-700 bg-emerald-50 border-emerald-200',
  JOB_APPROVED: 'text-emerald-700 bg-emerald-50 border-emerald-200',
  JOB_REJECTED: 'text-red-700 bg-red-50 border-red-200',
  JOB_ARCHIVED: 'text-slate-700 bg-slate-100 border-slate-200',
};

export default async function AdminActivityPage({ searchParams }: AdminActivityPageProps) {
  const session = await auth();
  if (!session || session.user.role !== 'ADMIN') {
    redirect('/login');
  }

  const page = parseInt(searchParams.page || '1', 10);
  const perPage = 20;

  const [logs, total] = await Promise.all([
    db.auditLog.findMany({
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * perPage,
      take: perPage,
      include: {
        admin: { select: { name: true, email: true, role: true } },
      },
    }),
    db.auditLog.count(),
  ]);

  const totalPages = Math.ceil(total / perPage);

  return (
    <div className="dashboard-container space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
          Audit Activity Log
        </h1>
        <p className="text-xs sm:text-sm text-muted-foreground mt-1">
          {total} events recorded · Full admin action history for compliance and accountability
        </p>
      </div>

      <div className="rounded-2xl border border-border/80 bg-card overflow-hidden shadow-sm divide-y divide-border/60">
        {logs.length === 0 ? (
          <div className="p-12 text-center text-xs text-muted-foreground">
            No audit events have been recorded yet.
          </div>
        ) : (
          logs.map((log) => {
            const IconComponent = ACTION_ICONS[log.action] || Activity;
            const colorClass = ACTION_COLORS[log.action] || 'text-brand-700 bg-brand-50 border-brand-200';

            return (
              <div
                key={log.id}
                className="p-4 sm:p-5 flex items-start gap-4 hover:bg-muted/10 transition-colors"
              >
                {/* Icon */}
                <div className={`h-9 w-9 rounded-xl border flex items-center justify-center shrink-0 ${colorClass}`}>
                  <IconComponent className="h-4 w-4" />
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0 space-y-0.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-bold font-mono text-foreground">
                      {log.action.replace(/_/g, ' ')}
                    </span>
                    <span className="text-[10px] px-2 py-0.5 rounded-md border bg-muted/40 text-muted-foreground font-mono">
                      {log.entityType} · {log.entityId.slice(0, 8)}…
                    </span>
                  </div>
                  <p className="text-[11px] text-muted-foreground">
                    by <span className="font-semibold text-foreground/80">{log.admin?.name}</span>
                    {log.admin?.email && (
                      <span className="text-muted-foreground"> ({log.admin.email})</span>
                    )}
                  </p>
                  {log.metadata && (
                    <p className="text-[11px] text-muted-foreground/80 font-mono truncate">
                      {typeof log.metadata === 'string' ? log.metadata : JSON.stringify(log.metadata).slice(0, 80)}
                    </p>
                  )}
                </div>

                {/* Timestamp */}
                <div className="text-right shrink-0">
                  <p className="text-[11px] text-muted-foreground">{formatDate(log.createdAt)}</p>
                </div>
              </div>
            );
          })
        )}
      </div>

      <Pagination currentPage={page} totalPages={totalPages} />
    </div>
  );
}
