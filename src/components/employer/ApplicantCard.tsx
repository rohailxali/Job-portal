'use client';

import React, { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Avatar } from '@/components/ui/avatar';
import { updateApplicationStatusAction } from '@/server/actions/applications';
import { formatDate, getApplicationStatusLabel } from '@/lib/utils';
import {
  ChevronDown,
  FileText,
  MapPin,
  Phone,
  Mail,
  Calendar,
  MessageSquare,
  ExternalLink,
  CheckCircle,
  XCircle,
  Clock,
  Star,
  Briefcase,
} from 'lucide-react';
import type { ApplicationStatus } from '@prisma/client';

const STATUS_OPTIONS: { value: ApplicationStatus; label: string; color: string }[] = [
  { value: 'REVIEWING', label: 'Reviewing', color: 'text-blue-700 bg-blue-50 border-blue-200' },
  { value: 'SHORTLISTED', label: 'Shortlisted', color: 'text-purple-700 bg-purple-50 border-purple-200' },
  { value: 'INTERVIEW', label: 'Interview', color: 'text-amber-700 bg-amber-50 border-amber-200' },
  { value: 'HIRED', label: 'Hired ✓', color: 'text-emerald-700 bg-emerald-50 border-emerald-200' },
  { value: 'REJECTED', label: 'Rejected', color: 'text-red-700 bg-red-50 border-red-200' },
];

interface ApplicantCardProps {
  application: {
    id: string;
    status: ApplicationStatus;
    appliedAt: Date;
    coverLetter: string | null;
    resumeUrl: string | null;
    resumeFileName: string | null;
    employerNotes: string | null;
    candidate: {
      id: string;
      name: string;
      email: string;
      phone: string | null;
      candidateProfile: {
        headline: string | null;
        location: string | null;
        skills: string[];
        experiences: { title: string; company: string }[];
      } | null;
    };
  };
}

export function ApplicantCard({ application }: ApplicantCardProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [expanded, setExpanded] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState<ApplicationStatus>(application.status);
  const [notes, setNotes] = useState(application.employerNotes || '');
  const [saved, setSaved] = useState(false);

  const profile = application.candidate.candidateProfile;
  const initials = application.candidate.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const handleSave = () => {
    startTransition(async () => {
      await updateApplicationStatusAction(application.id, selectedStatus, notes);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
      router.refresh();
    });
  };

  return (
    <div
      className={`rounded-2xl border bg-card shadow-xs overflow-hidden transition-all duration-200 ${
        expanded ? 'border-brand-300' : 'border-border/80 hover:border-brand-200'
      }`}
    >
      {/* Collapsed Header */}
      <div
        className="p-5 flex items-center gap-4 cursor-pointer"
        onClick={() => setExpanded(!expanded)}
      >
        {/* Avatar */}
        <div className="h-11 w-11 rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center text-white font-bold text-sm shrink-0">
          {initials}
        </div>

        {/* Candidate Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-bold text-sm text-foreground">{application.candidate.name}</span>
            {profile?.headline && (
              <span className="text-[11px] text-muted-foreground truncate max-w-[200px]">
                {profile.headline}
              </span>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground mt-0.5">
            {profile?.location && (
              <span className="flex items-center gap-1">
                <MapPin className="h-3 w-3" /> {profile.location}
              </span>
            )}
            <span className="flex items-center gap-1">
              <Calendar className="h-3 w-3" /> Applied {formatDate(application.appliedAt)}
            </span>
          </div>
        </div>

        {/* Status Badge + Expand */}
        <div className="flex items-center gap-2 shrink-0">
          <Badge variant={application.status.toLowerCase() as never}>
            {getApplicationStatusLabel(application.status)}
          </Badge>
          <ChevronDown
            className={`h-4 w-4 text-muted-foreground transition-transform duration-200 ${
              expanded ? 'rotate-180' : ''
            }`}
          />
        </div>
      </div>

      {/* Expanded Details Panel */}
      {expanded && (
        <div className="border-t border-border/60 p-5 space-y-5 bg-muted/10">
          {/* Contact Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <a
              href={`mailto:${application.candidate.email}`}
              className="flex items-center gap-2 text-brand-600 hover:underline"
            >
              <Mail className="h-3.5 w-3.5" />
              {application.candidate.email}
            </a>
            {application.candidate.phone && (
              <a
                href={`tel:${application.candidate.phone}`}
                className="flex items-center gap-2 text-muted-foreground"
              >
                <Phone className="h-3.5 w-3.5" />
                {application.candidate.phone}
              </a>
            )}
          </div>

          {/* Skills */}
          {profile?.skills && profile.skills.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {profile.skills.map((s) => (
                <span
                  key={s}
                  className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-brand-50 text-brand-700 border border-brand-200/60"
                >
                  {s}
                </span>
              ))}
            </div>
          )}

          {/* Recent Experience */}
          {profile?.experiences && profile.experiences.length > 0 && (
            <div className="text-xs space-y-1">
              <span className="font-semibold text-muted-foreground uppercase tracking-wider text-[10px]">
                Recent Experience
              </span>
              {profile.experiences.slice(0, 2).map((exp, i) => (
                <div key={i} className="flex items-center gap-2 text-foreground/80">
                  <Briefcase className="h-3 w-3 text-muted-foreground" />
                  <span>
                    {exp.title} — {exp.company}
                  </span>
                </div>
              ))}
            </div>
          )}

          {/* Cover Letter */}
          {application.coverLetter && (
            <div className="space-y-1">
              <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1">
                <MessageSquare className="h-3 w-3" /> Cover Note
              </span>
              <p className="text-xs text-foreground/80 bg-slate-50 p-3 rounded-xl border border-slate-200 leading-relaxed whitespace-pre-line">
                {application.coverLetter}
              </p>
            </div>
          )}

          {/* Resume Download */}
          {application.resumeUrl && (
            <a
              href={application.resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-xs font-bold text-brand-700 bg-brand-50 border border-brand-200 px-4 py-2 rounded-xl hover:bg-brand-100 transition-colors"
            >
              <FileText className="h-3.5 w-3.5" />
              {application.resumeFileName || 'View Resume / CV'}
              <ExternalLink className="h-3 w-3" />
            </a>
          )}

          {/* ─── Status Update Panel ─── */}
          <div className="pt-4 border-t border-border/60 space-y-4">
            <div className="space-y-2">
              <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">
                Update Application Status
              </span>
              <div className="flex flex-wrap gap-2">
                {STATUS_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() => setSelectedStatus(opt.value)}
                    className={`text-xs font-semibold px-3 py-1.5 rounded-xl border transition-all ${
                      selectedStatus === opt.value
                        ? opt.color + ' ring-2 ring-offset-1 ring-brand-400'
                        : 'border-border text-muted-foreground hover:border-brand-300'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">
                Recruiter Notes (visible to you, not the candidate)
              </label>
              <Textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Strong fit for floor supervisor, invite for in-person interview on Thursday..."
              />
            </div>

            <div className="flex items-center gap-3">
              <Button
                onClick={handleSave}
                disabled={isPending}
                className="bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-xl px-6 text-xs gap-2"
              >
                {saved ? (
                  <>
                    <CheckCircle className="h-3.5 w-3.5" /> Saved!
                  </>
                ) : isPending ? (
                  'Saving…'
                ) : (
                  'Save Status & Notes'
                )}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
