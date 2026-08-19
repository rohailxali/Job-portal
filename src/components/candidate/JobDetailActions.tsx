'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Bookmark, Send, CheckCircle2, Lock, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toggleSaveJobAction } from '@/server/actions/applications';
import type { UserRole, ApplicationStatus } from '@prisma/client';
import { getApplicationStatusLabel } from '@/lib/utils';

interface JobDetailActionsProps {
  jobId: string;
  jobSlug: string;
  isClosed: boolean;
  existingApplication?: { status: ApplicationStatus } | null;
  isSaved: boolean;
  userRole?: UserRole;
}

export function JobDetailActions({
  jobId,
  jobSlug,
  isClosed,
  existingApplication,
  isSaved: initialSaved,
  userRole,
}: JobDetailActionsProps) {
  const [saved, setSaved] = useState(initialSaved);
  const [isSaving, setIsSaving] = useState(false);

  const handleToggleSave = async () => {
    if (userRole !== 'CANDIDATE') {
      window.location.href = `/login?callbackUrl=/jobs/${jobSlug}`;
      return;
    }

    setIsSaving(true);
    try {
      const res = await toggleSaveJobAction(jobId);
      if (res.success && res.data) {
        setSaved(res.data.saved);
      }
    } catch {
      // Silent error
    } finally {
      setIsSaving(false);
    }
  };

  // Case 1: If job is closed / expired
  if (isClosed) {
    return (
      <div className="space-y-3">
        <Button disabled className="w-full bg-muted text-muted-foreground font-semibold rounded-xl">
          Applications Closed
        </Button>
      </div>
    );
  }

  // Case 2: Candidate has already applied
  if (existingApplication) {
    return (
      <div className="space-y-3">
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-start gap-3">
          <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-semibold">Application Submitted</p>
            <p className="text-xs text-emerald-700">
              Current Status: <span className="font-bold">{getApplicationStatusLabel(existingApplication.status)}</span>
            </p>
          </div>
        </div>

        <Link href="/candidate/applications" className="block w-full">
          <Button variant="outline" className="w-full rounded-xl gap-1.5 font-semibold">
            <span>View in Application Tracker</span>
            <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
      </div>
    );
  }

  // Case 3: Logged in as Candidate
  if (userRole === 'CANDIDATE') {
    return (
      <div className="space-y-3">
        <Link href={`/candidate/apply/${jobId}`} className="block w-full">
          <Button size="lg" className="w-full bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-xl shadow-md shadow-brand-600/20 gap-2">
            <Send className="h-4 w-4" />
            <span>Apply for Position</span>
          </Button>
        </Link>

        <Button
          variant="outline"
          onClick={handleToggleSave}
          disabled={isSaving}
          className="w-full rounded-xl gap-2 font-semibold"
        >
          <Bookmark className={`h-4 w-4 ${saved ? 'fill-brand-600 text-brand-600' : ''}`} />
          <span>{saved ? 'Saved in Watchlist' : 'Save Position'}</span>
        </Button>
      </div>
    );
  }

  // Case 4: Logged in as Employer or Admin
  if (userRole === 'EMPLOYER' || userRole === 'ADMIN') {
    return (
      <div className="space-y-3">
        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-600 text-xs leading-relaxed">
          You are signed in as an <strong>{userRole}</strong>. To test the applicant submission flow, sign in with a candidate account.
        </div>
      </div>
    );
  }

  // Case 5: Unauthenticated visitor
  return (
    <div className="space-y-3">
      <Link href={`/login?callbackUrl=/candidate/apply/${jobId}`} className="block w-full">
        <Button size="lg" className="w-full bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-xl shadow-md shadow-brand-600/20 gap-2">
          <span>Sign In to Apply</span>
          <ArrowRight className="h-4 w-4" />
        </Button>
      </Link>

      <Link href={`/register?callbackUrl=/jobs/${jobSlug}`} className="block w-full">
        <Button variant="outline" className="w-full rounded-xl font-semibold">
          Create Candidate Profile
        </Button>
      </Link>
    </div>
  );
}
