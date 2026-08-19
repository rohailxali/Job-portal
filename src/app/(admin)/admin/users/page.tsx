import React from 'react';
import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { auth } from '@/lib/auth';
import { getUsers } from '@/server/queries/users';
import { AdminUsersTable } from '@/components/admin/AdminUsersTable';
import { Users } from 'lucide-react';

export const metadata: Metadata = {
  title: 'User Management',
  description: 'Manage candidate and employer accounts — activate, suspend, and audit users.',
};

interface AdminUsersPageProps {
  searchParams: {
    page?: string;
    role?: string;
    search?: string;
  };
}

export default async function AdminUsersPage({ searchParams }: AdminUsersPageProps) {
  const session = await auth();
  if (!session || session.user.role !== 'ADMIN') {
    redirect('/login');
  }

  const page = parseInt(searchParams.page || '1', 10);
  const { users, total, totalPages, currentPage } = await getUsers({
    page,
    role: searchParams.role as 'CANDIDATE' | 'EMPLOYER' | 'ADMIN' | undefined,
    search: searchParams.search,
  });

  return (
    <div className="dashboard-container space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
          User Management
        </h1>
        <p className="text-xs sm:text-sm text-muted-foreground mt-1">
          {total} registered accounts · Activate, suspend, and audit platform users
        </p>
      </div>

      <AdminUsersTable
        users={users}
        currentPage={currentPage}
        totalPages={totalPages}
        total={total}
      />
    </div>
  );
}
