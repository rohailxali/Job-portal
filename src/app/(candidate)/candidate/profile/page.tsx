import React from 'react';
import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { auth } from '@/lib/auth';
import { getCandidateProfile } from '@/server/queries/users';
import { ProfileForm } from '@/components/candidate/ProfileForm';
import { ExperienceSection } from '@/components/candidate/ExperienceSection';
import { EducationSection } from '@/components/candidate/EducationSection';
import { ResumeUpload } from '@/components/candidate/ResumeUpload';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { User, Briefcase, GraduationCap, FileText, CheckCircle2 } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Candidate Profile & Resume Builder',
  description: 'Manage your professional profile, work experience, education, skills, and resume.',
};

export default async function CandidateProfilePage() {
  const session = await auth();
  if (!session || session.user.role !== 'CANDIDATE') {
    redirect('/login?callbackUrl=/candidate/profile');
  }

  const profile = await getCandidateProfile(session.user.id);
  if (!profile) {
    redirect('/candidate/dashboard');
  }

  const completion = profile.profileCompletion || 20;

  return (
    <div className="dashboard-container max-w-4xl space-y-8">
      {/* Header with completion pill */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
            My Profile & Resume
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">
            Build a comprehensive profile to stand out to verified employers and hiring managers
          </p>
        </div>

        <div className="flex items-center gap-2 bg-brand-50 border border-brand-200/80 px-4 py-2 rounded-2xl shadow-xs">
          <span className="text-xs font-semibold text-brand-700">Completeness:</span>
          <span className="text-sm font-extrabold text-brand-700">{completion}%</span>
        </div>
      </div>

      {/* Profile Section Tabs */}
      <Tabs defaultValue="info" className="space-y-6">
        <TabsList className="grid grid-cols-4 w-full h-12 bg-muted/80 p-1 rounded-2xl">
          <TabsTrigger value="info" className="flex items-center gap-1.5 text-xs font-semibold rounded-xl">
            <User className="h-4 w-4" />
            <span className="hidden sm:inline">General Info</span>
          </TabsTrigger>
          <TabsTrigger value="resume" className="flex items-center gap-1.5 text-xs font-semibold rounded-xl">
            <FileText className="h-4 w-4" />
            <span className="hidden sm:inline">Resume / CV</span>
          </TabsTrigger>
          <TabsTrigger value="experience" className="flex items-center gap-1.5 text-xs font-semibold rounded-xl">
            <Briefcase className="h-4 w-4" />
            <span className="hidden sm:inline">Experience</span>
          </TabsTrigger>
          <TabsTrigger value="education" className="flex items-center gap-1.5 text-xs font-semibold rounded-xl">
            <GraduationCap className="h-4 w-4" />
            <span className="hidden sm:inline">Education</span>
          </TabsTrigger>
        </TabsList>

        {/* Tab 1: General Info & Skills */}
        <TabsContent value="info" className="rounded-2xl border border-border/80 bg-card p-6 sm:p-8 shadow-sm">
          <ProfileForm
            initialData={{
              name: profile.user.name,
              phone: profile.user.phone,
              headline: profile.headline,
              bio: profile.bio,
              location: profile.location,
              skills: profile.skills || [],
            }}
          />
        </TabsContent>

        {/* Tab 2: Resume Document */}
        <TabsContent value="resume" className="rounded-2xl border border-border/80 bg-card p-6 sm:p-8 shadow-sm">
          <ResumeUpload
            initialResumeUrl={profile.resumeUrl}
            initialResumeFileName={profile.resumeFileName}
          />
        </TabsContent>

        {/* Tab 3: Work Experience */}
        <TabsContent value="experience" className="rounded-2xl border border-border/80 bg-card p-6 sm:p-8 shadow-sm">
          <ExperienceSection experiences={profile.experiences} />
        </TabsContent>

        {/* Tab 4: Education */}
        <TabsContent value="education" className="rounded-2xl border border-border/80 bg-card p-6 sm:p-8 shadow-sm">
          <EducationSection educations={profile.educations} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
