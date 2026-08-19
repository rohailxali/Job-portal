'use client';

import React, { useState, useTransition } from 'react';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Pagination } from '@/components/shared/Pagination';
import { updateUserStatusAction } from '@/server/actions/admin';
import { formatDate } from '@/lib/utils';
import {
  Search,
  ShieldCheck,
  ShieldOff,
  Briefcase,
  User,
  Shield,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import type { UserRole, UserStatus } from '@prisma/client';

interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  createdAt: Date;
  _count: { applicationsAsCandidate: number; employerProfile: number };
}

interface AdminUsersTableProps {
  users: AdminUser[];
  currentPage: number;
  totalPages: number;
  total: number;
}

export function AdminUsersTable({ users, currentPage, totalPages, total }: AdminUsersTableProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const [searchInput, setSearchInput] = useState(searchParams.get('search') || '');

  const applySearch = () => {
    const params = new URLSearchParams(searchParams.toString());
    if (searchInput) params.set('search', searchInput);
    else params.delete('search');
    params.set('page', '1');
    router.push(`${pathname}?${params.toString()}`);
  };

  const applyRole = (role: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (role) params.set('role', role);
    else params.delete('role');
    params.set('page', '1');
    router.push(`${pathname}?${params.toString()}`);
  };

  const handleStatusChange = (userId: string, newStatus: UserStatus) => {
    startTransition(async () => {
      await updateUserStatusAction(userId, newStatus);
      router.refresh();
    });
  };

  const activeRole = searchParams.get('role') || '';

  return (
    <div className="space-y-5">
      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
          <Input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && applySearch()}
            placeholder="Search by name or email…"
            className="pl-10"
          />
        </div>

        <div className="flex gap-2">
          {['', 'CANDIDATE', 'EMPLOYER', 'ADMIN'].map((role) => (
            <button
              key={role}
              onClick={() => applyRole(role)}
              className={`text-xs font-semibold px-3 py-2 rounded-xl border transition-all ${
                activeRole === role
                  ? 'bg-brand-600 text-white border-brand-600'
                  : 'border-border text-muted-foreground hover:border-brand-300'
              }`}
            >
              {role || 'All'}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="rounded-2xl border border-border/80 bg-card overflow-hidden shadow-sm divide-y divide-border/60">
        {users.length === 0 ? (
          <div className="p-12 text-center text-xs text-muted-foreground">No users match your filters.</div>
        ) : (
          users.map((user) => (
            <div
              key={user.id}
              className="p-5 flex flex-col md:flex-row md:items-center gap-4 hover:bg-muted/20 transition-colors"
            >
              {/* User Info */}
              <div className="flex items-center gap-3 flex-1 min-w-0">
                <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-brand-400 to-brand-700 flex items-center justify-center text-white font-bold text-sm shrink-0">
                  {user.name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-sm text-foreground">{user.name}</span>
                    <Badge
                      variant={
                        user.role === 'ADMIN' ? 'default' : user.role === 'EMPLOYER' ? 'secondary' : 'outline'
                      }
                    >
                      {user.role === 'CANDIDATE' && <User className="h-3 w-3 mr-1" />}
                      {user.role === 'EMPLOYER' && <Briefcase className="h-3 w-3 mr-1" />}
                      {user.role === 'ADMIN' && <Shield className="h-3 w-3 mr-1" />}
                      {user.role}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    Joined {formatDate(user.createdAt)}
                    {user.role === 'CANDIDATE' && ` · ${user._count.applicationsAsCandidate} applications`}
                  </p>
                </div>
              </div>

              {/* Status + Actions */}
              <div className="flex items-center gap-3 shrink-0">
                <span
                  className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-lg border ${
                    user.status === 'ACTIVE'
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : user.status === 'SUSPENDED'
                      ? 'bg-red-50 text-red-700 border-red-200'
                      : 'bg-muted text-muted-foreground border-border'
                  }`}
                >
                  {user.status === 'ACTIVE' ? (
                    <CheckCircle2 className="h-3 w-3" />
                  ) : (
                    <XCircle className="h-3 w-3" />
                  )}
                  {user.status}
                </span>

                {user.role !== 'ADMIN' && (
                  user.status === 'ACTIVE' ? (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleStatusChange(user.id, 'SUSPENDED')}
                      disabled={isPending}
                      className="text-xs text-red-600 border-red-200 hover:bg-red-50 hover:border-red-300 rounded-xl"
                    >
                      <ShieldOff className="h-3.5 w-3.5 mr-1.5" />
                      Suspend
                    </Button>
                  ) : (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleStatusChange(user.id, 'ACTIVE')}
                      disabled={isPending}
                      className="text-xs text-emerald-600 border-emerald-200 hover:bg-emerald-50 hover:border-emerald-300 rounded-xl"
                    >
                      <ShieldCheck className="h-3.5 w-3.5 mr-1.5" />
                      Activate
                    </Button>
                  )
                )}
              </div>
            </div>
          ))
        )}
      </div>

      <Pagination currentPage={currentPage} totalPages={totalPages} />
    </div>
  );
}
