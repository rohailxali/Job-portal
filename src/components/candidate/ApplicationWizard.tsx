'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { submitApplicationAction } from '@/server/actions/applications';
import {
  CheckCircle2,
  User,
  FileText,
  MessageSquare,
  Eye,
  ArrowRight,
  ArrowLeft,
  Upload,
  AlertCircle,
  Building2,
  MapPin,
  Sparkles,
} from 'lucide-react';
import { MAX_FILE_SIZE_MB } from '@/lib/constants';

interface ApplicationWizardProps {
  job: {
    id: string;
    title: string;
    slug: string;
    location: string;
    employer: {
      companyName: string;
    };
  };
  candidate: {
    id: string;
    name: string;
    email: string;
    phone?: string | null;
    candidateProfile?: {
      headline?: string | null;
      location?: string | null;
      resumeUrl?: string | null;
      resumeFileName?: string | null;
      skills: string[];
    } | null;
  };
}

export function ApplicationWizard({ job, candidate }: ApplicationWizardProps) {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1);

  // Application state
  const [useProfileResume, setUseProfileResume] = useState(
    Boolean(candidate.candidateProfile?.resumeUrl)
  );
  const [customResumeUrl, setCustomResumeUrl] = useState('');
  const [customResumeFileName, setCustomResumeFileName] = useState('');
  const [isUploading, setIsUploading] = useState(false);

  const [coverLetter, setCoverLetter] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedAppId, setSubmittedAppId] = useState('');
  const [error, setError] = useState('');

  const profile = candidate.candidateProfile;

  const handleCustomResumeUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
      setError(`File size exceeds ${MAX_FILE_SIZE_MB}MB.`);
      return;
    }

    const formData = new FormData();
    formData.append('file', file);
    formData.append('type', 'resume');

    setIsUploading(true);
    setError('');

    try {
      const res = await fetch('/api/upload', { method: 'POST', body: formData });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Upload failed');
      } else {
        setCustomResumeUrl(data.url);
        setCustomResumeFileName(data.fileName || file.name);
        setUseProfileResume(false);
      }
    } catch {
      setError('An error occurred during upload');
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    setError('');

    const resumeUrlToUse = useProfileResume
      ? profile?.resumeUrl
      : customResumeUrl || profile?.resumeUrl;

    const resumeFileNameToUse = useProfileResume
      ? profile?.resumeFileName
      : customResumeFileName || profile?.resumeFileName;

    try {
      const res = await submitApplicationAction({
        jobId: job.id,
        coverLetter: coverLetter.trim() || undefined,
        resumeUrl: resumeUrlToUse || undefined,
        resumeFileName: resumeFileNameToUse || undefined,
      });

      if (res.success && res.data) {
        setSubmittedAppId(res.data.applicationId);
        setStep(5);
      } else {
        setError(res.error || 'Failed to submit application');
      }
    } catch {
      setError('An unexpected error occurred');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      {/* Stepper Header (Steps 1 to 4) */}
      {step < 5 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground">
            <span>Step {step} of 4</span>
            <span>
              {step === 1 && 'Review Profile'}
              {step === 2 && 'Resume & CV'}
              {step === 3 && 'Cover Note'}
              {step === 4 && 'Final Review'}
            </span>
          </div>

          <div className="grid grid-cols-4 gap-2">
            {[1, 2, 3, 4].map((s) => (
              <div
                key={s}
                className={`h-2 rounded-full transition-all duration-300 ${
                  s <= step ? 'bg-brand-600' : 'bg-muted'
                }`}
              />
            ))}
          </div>
        </div>
      )}

      {/* Main Step Body */}
      <div className="rounded-3xl border border-border/80 bg-card p-6 sm:p-10 shadow-sm space-y-6">
        {error && (
          <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-700 flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* ─── STEP 1: REVIEW PROFILE ─── */}
        {step === 1 && (
          <div className="space-y-6">
            <div className="space-y-1">
              <h2 className="text-xl font-bold text-foreground">
                1. Review Your Candidate Details
              </h2>
              <p className="text-xs text-muted-foreground">
                Confirm the details {job.employer.companyName} will see on your application.
              </p>
            </div>

            <div className="rounded-2xl bg-muted/40 p-5 space-y-3 text-xs">
              <div className="flex justify-between py-1 border-b border-border/50">
                <span className="text-muted-foreground font-medium">Name:</span>
                <span className="font-bold text-foreground">{candidate.name}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-border/50">
                <span className="text-muted-foreground font-medium">Email:</span>
                <span className="font-bold text-foreground">{candidate.email}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-border/50">
                <span className="text-muted-foreground font-medium">Phone:</span>
                <span className="font-bold text-foreground">
                  {candidate.phone || 'Not provided'}
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-border/50">
                <span className="text-muted-foreground font-medium">Headline:</span>
                <span className="font-bold text-foreground">
                  {profile?.headline || 'Not provided'}
                </span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-muted-foreground font-medium">City:</span>
                <span className="font-bold text-foreground">
                  {profile?.location || 'Not provided'}
                </span>
              </div>
            </div>

            {profile?.skills && profile.skills.length > 0 && (
              <div className="space-y-2">
                <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Tagged Skills ({profile.skills.length})
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {profile.skills.map((s) => (
                    <span
                      key={s}
                      className="text-xs font-medium px-2.5 py-1 rounded-md bg-brand-50 text-brand-700 border border-brand-200/60"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="pt-4 flex justify-between items-center">
              <Link href="/candidate/profile" className="text-xs text-brand-600 hover:underline">
                Edit profile in new tab
              </Link>
              <Button
                type="button"
                onClick={() => setStep(2)}
                className="bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-xl px-6 gap-2"
              >
                <span>Continue to Resume</span>
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}

        {/* ─── STEP 2: RESUME SELECTION ─── */}
        {step === 2 && (
          <div className="space-y-6">
            <div className="space-y-1">
              <h2 className="text-xl font-bold text-foreground">
                2. Select Resume for This Application
              </h2>
              <p className="text-xs text-muted-foreground">
                Choose your default profile resume or attach a role-specific CV.
              </p>
            </div>

            {profile?.resumeUrl ? (
              <div className="space-y-3">
                <label
                  onClick={() => setUseProfileResume(true)}
                  className={`flex items-center justify-between p-4 rounded-2xl border-2 cursor-pointer transition-all ${
                    useProfileResume
                      ? 'border-brand-600 bg-brand-50/50'
                      : 'border-border bg-card hover:bg-muted/40'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="resumeOption"
                      checked={useProfileResume}
                      onChange={() => setUseProfileResume(true)}
                      className="h-4 w-4 text-brand-600"
                    />
                    <div>
                      <p className="text-xs font-bold text-foreground">
                        Use Default Profile Resume
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        {profile.resumeFileName || 'Stored CV Document'}
                      </p>
                    </div>
                  </div>
                  <FileText className="h-5 w-5 text-brand-600" />
                </label>

                <label
                  onClick={() => setUseProfileResume(false)}
                  className={`flex items-center justify-between p-4 rounded-2xl border-2 cursor-pointer transition-all ${
                    !useProfileResume
                      ? 'border-brand-600 bg-brand-50/50'
                      : 'border-border bg-card hover:bg-muted/40'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="resumeOption"
                      checked={!useProfileResume}
                      onChange={() => setUseProfileResume(false)}
                      className="h-4 w-4 text-brand-600"
                    />
                    <div>
                      <p className="text-xs font-bold text-foreground">
                        Attach a Custom Resume for this Role
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        {customResumeFileName || 'Upload a specific file'}
                      </p>
                    </div>
                  </div>
                  <Upload className="h-5 w-5 text-brand-600" />
                </label>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-xs text-amber-700 bg-amber-50 p-3 rounded-xl border border-amber-200">
                  You don&apos;t have a default resume saved in your profile. Please upload one below.
                </p>
              </div>
            )}

            {(!useProfileResume || !profile?.resumeUrl) && (
              <div className="pt-2">
                <input
                  type="file"
                  id="customResumeInput"
                  accept=".pdf,.doc,.docx"
                  onChange={handleCustomResumeUpload}
                  className="block w-full text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-brand-50 file:text-brand-700 hover:file:bg-brand-100 cursor-pointer"
                />
                {isUploading && (
                  <p className="text-xs text-brand-600 mt-2">Uploading resume...</p>
                )}
              </div>
            )}

            <div className="pt-4 flex justify-between">
              <Button type="button" variant="outline" onClick={() => setStep(1)} className="rounded-xl">
                <ArrowLeft className="h-4 w-4 mr-2" />
                <span>Back</span>
              </Button>
              <Button
                type="button"
                onClick={() => setStep(3)}
                className="bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-xl px-6 gap-2"
              >
                <span>Continue to Note</span>
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}

        {/* ─── STEP 3: COVER NOTE ─── */}
        {step === 3 && (
          <div className="space-y-6">
            <div className="space-y-1">
              <h2 className="text-xl font-bold text-foreground">
                3. Add a Cover Note / Message
              </h2>
              <p className="text-xs text-muted-foreground">
                Explain why your retail or commercial operations background makes you a strong fit for {job.employer.companyName}.
              </p>
            </div>

            <div className="space-y-2">
              <Textarea
                rows={6}
                value={coverLetter}
                onChange={(e) => setCoverLetter(e.target.value)}
                placeholder="Dear Hiring Lead, with my past experience managing retail inventory and leading floor teams, I am excited to apply for this role..."
              />
              <p className="text-[11px] text-muted-foreground">
                Optional but highly recommended by recruiters to stand out.
              </p>
            </div>

            <div className="pt-4 flex justify-between">
              <Button type="button" variant="outline" onClick={() => setStep(2)} className="rounded-xl">
                <ArrowLeft className="h-4 w-4 mr-2" />
                <span>Back</span>
              </Button>
              <Button
                type="button"
                onClick={() => setStep(4)}
                className="bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-xl px-6 gap-2"
              >
                <span>Review & Submit</span>
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}

        {/* ─── STEP 4: REVIEW & SUBMIT ─── */}
        {step === 4 && (
          <div className="space-y-6">
            <div className="space-y-1">
              <h2 className="text-xl font-bold text-foreground">
                4. Review Your Application
              </h2>
              <p className="text-xs text-muted-foreground">
                Confirm all submitted details before sending to the hiring manager.
              </p>
            </div>

            {/* Target Job Summary */}
            <div className="p-4 rounded-2xl bg-brand-50 border border-brand-200 space-y-1">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-brand-700">
                Applying For
              </span>
              <h3 className="text-base font-bold text-brand-900">{job.title}</h3>
              <p className="text-xs text-brand-700">
                {job.employer.companyName} • {job.location}
              </p>
            </div>

            {/* Application Contents */}
            <div className="space-y-3 text-xs">
              <div className="flex justify-between py-1.5 border-b border-border/50">
                <span className="text-muted-foreground font-medium">Applicant:</span>
                <span className="font-bold text-foreground">{candidate.name}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-border/50">
                <span className="text-muted-foreground font-medium">Email:</span>
                <span className="font-bold text-foreground">{candidate.email}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-border/50">
                <span className="text-muted-foreground font-medium">Resume File:</span>
                <span className="font-bold text-brand-600">
                  {useProfileResume
                    ? profile?.resumeFileName || 'Default Profile CV'
                    : customResumeFileName || 'Uploaded CV'}
                </span>
              </div>
            </div>

            {coverLetter && (
              <div className="space-y-1 text-xs">
                <span className="font-medium text-muted-foreground">Cover Note:</span>
                <p className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-foreground/80 whitespace-pre-line leading-relaxed">
                  {coverLetter}
                </p>
              </div>
            )}

            <div className="pt-4 flex justify-between">
              <Button type="button" variant="outline" onClick={() => setStep(3)} className="rounded-xl">
                <ArrowLeft className="h-4 w-4 mr-2" />
                <span>Back</span>
              </Button>
              <Button
                type="button"
                onClick={handleSubmit}
                isLoading={isSubmitting}
                className="bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-xl px-8 shadow-md shadow-brand-600/20"
              >
                Submit Application Now
              </Button>
            </div>
          </div>
        )}

        {/* ─── STEP 5: SUCCESS CONFIRMATION ─── */}
        {step === 5 && (
          <div className="py-6 text-center space-y-6">
            <div className="h-16 w-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto border-2 border-emerald-200">
              <CheckCircle2 className="h-10 w-10" />
            </div>

            <div className="space-y-2">
              <h2 className="text-2xl font-extrabold tracking-tight text-foreground">
                Application Submitted Successfully!
              </h2>
              <p className="text-xs sm:text-sm text-muted-foreground max-w-md mx-auto leading-relaxed">
                Your application for <strong className="text-foreground">{job.title}</strong> has been transmitted to <strong className="text-foreground">{job.employer.companyName}</strong>.
              </p>
            </div>

            <div className="max-w-xs mx-auto p-4 rounded-2xl bg-muted/60 text-xs space-y-1">
              <span className="text-muted-foreground uppercase text-[10px] font-semibold">
                Application ID
              </span>
              <p className="font-mono font-bold text-foreground text-sm">
                {submittedAppId}
              </p>
              <span className="inline-block px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 font-semibold text-[10px] mt-1">
                Status: Applied
              </span>
            </div>

            <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link href="/candidate/applications">
                <Button className="w-full sm:w-auto bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-xl px-6">
                  Track in Application Dashboard
                </Button>
              </Link>
              <Link href="/jobs">
                <Button variant="outline" className="w-full sm:w-auto rounded-xl">
                  Browse More Positions
                </Button>
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
