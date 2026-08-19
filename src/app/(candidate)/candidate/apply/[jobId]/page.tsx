import React from 'react';
import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import Link from 'next/link';
import { auth } from '@/lib/auth';
import { getJobById } from '@/server/queries/jobs';
import { checkExistingApplication } from '@/server/queries/applications';
import { getCandidateProfile } from '@/server/queries/users';
import { ApplicationWizard } from '@/components/candidate/ApplicationWizard';
import { ArrowLeft, AlertCircle, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ApplyPageProps {
  params: {
    jobId: string;
  };
}

export const metadata: Metadata = {
  title: 'Apply for Position',
  description: 'Complete your job application step-by-step.',
};

export default async function ApplyPage({ params }: ApplyPageProps) {
  const session = await auth();
  if (!session || session.user.role !== 'CANDIDATE') {
    redirect(`/login?callbackUrl=/candidate/apply/${params.jobId}`);
  }

  const [job, existingApplication, profile] = await Promise.all([
    getJobById(params.jobId),
    checkExistingApplication(params.jobId, session.user.id),
    getCandidateProfile(session.user.id),
  ]);

  if (!job) {
    notFound();
  }

  // If already applied, redirect or show banner
  if (existingApplication) {
    return (
      <div className="dashboard-container max-w-xl text-center space-y-6 py-16">
        <div className="h-16 w-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto border-2 border-emerald-200">
          <CheckCircle2 className="h-10 w-10" />
        </div>
        <div className="space-y-2">
          <h1 className="text-2xl font-bold text-foreground">
            You Have Already Applied
          </h1>
          <p className="text-sm text-muted-foreground">
            You submitted an application for <strong>{job.title}</strong> at <strong>{job.employer.companyName}</strong>.
          </p>
        </div>
        <div>
          <Link href="/candidate/applications">
            <Button className="bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-xl px-6">
              View Status in Tracker
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  if (job.status !== 'PUBLISHED' || (job.closingDate && new Date(job.closingDate) < new Date())) {
    return (
      <div className="dashboard-container max-w-xl text-center space-y-6 py-16">
        <div className="h-16 w-16 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center mx-auto border-2 border-amber-200">
          <AlertCircle className="h-10 w-10" />
        </div>
        <div className="space-y-2">
          <h1 className="text-2xl font-bold text-foreground">
            Applications Are Closed
          </h1>
          <p className="text-sm text-muted-foreground">
            This job listing is no longer accepting new applications.
          </p>
        </div>
        <div>
          <Link href="/jobs">
            <Button variant="outline" className="rounded-xl px-6">
              Browse Other Roles
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-50/50 min-h-screen py-8 md:py-12">
      <div className="page-container space-y-6">
        <div>
          <Link
            href={`/jobs/${job.slug}`}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to role details</span>
          </Link>
        </div>

        <ApplicationWizard
          job={{
            id: job.id,
            title: job.title,
            slug: job.slug,
            location: job.location,
            employer: {
              companyName: job.employer.companyName,
            },
          }}
          candidate={{
            id: session.user.id,
            name: session.user.name,
            email: session.user.email,
            phone: profile?.user?.phone,
            candidateProfile: profile
              ? {
                  headline: profile.headline,
                  location: profile.location,
                  resumeUrl: profile.resumeUrl,
                  resumeFileName: profile.resumeFileName,
                  skills: profile.skills,
                }
              : null,
          }}
        />
      </div>
    </div>
  );
}
