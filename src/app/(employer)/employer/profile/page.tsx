import React from 'react';
import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { auth } from '@/lib/auth';
import { getEmployerProfile } from '@/server/queries/users';
import { EmployerProfileForm } from '@/components/employer/EmployerProfileForm';

export const metadata: Metadata = {
  title: 'Company Profile',
  description: 'Manage your employer profile and company information shown to candidates.',
};

export default async function EmployerProfilePage() {
  const session = await auth();
  if (!session || session.user.role !== 'EMPLOYER') {
    redirect('/login?callbackUrl=/employer/profile');
  }

  const employer = await getEmployerProfile(session.user.id);
  if (!employer) redirect('/');

  return (
    <div className="dashboard-container space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
          Company Profile
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Build credibility with candidates by completing your verified employer profile.
        </p>
      </div>

      <EmployerProfileForm
        employer={{
          id: employer.id,
          companyName: employer.companyName,
          industry: employer.industry ?? '',
          companySize: employer.companySize ?? '',
          website: employer.website ?? '',
          description: employer.description ?? '',
          location: employer.location ?? '',
          logoUrl: employer.logoUrl ?? '',
          isVerified: employer.status === 'VERIFIED',
        }}
      />
    </div>
  );
}
