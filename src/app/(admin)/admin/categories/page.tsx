import React from 'react';
import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { auth } from '@/lib/auth';
import { db } from '@/lib/db';
import { AdminCategoriesManager } from '@/components/admin/AdminCategoriesManager';

export const metadata: Metadata = {
  title: 'Category Management',
  description: 'Create, edit, and manage job categories on Local Solutions.',
};

export default async function AdminCategoriesPage() {
  const session = await auth();
  if (!session || session.user.role !== 'ADMIN') {
    redirect('/login');
  }

  const categories = await db.jobCategory.findMany({
    orderBy: { name: 'asc' },
    include: {
      _count: { select: { jobs: true } },
    },
  });

  return (
    <div className="dashboard-container space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
          Job Categories
        </h1>
        <p className="text-xs sm:text-sm text-muted-foreground mt-1">
          {categories.length} categories · Manage the taxonomy for the job directory
        </p>
      </div>

      <AdminCategoriesManager categories={categories} />
    </div>
  );
}
