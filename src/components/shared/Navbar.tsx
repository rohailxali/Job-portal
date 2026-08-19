'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { signOut } from 'next-auth/react';
import {
  Briefcase,
  Search,
  Bell,
  User,
  PlusCircle,
  LogOut,
  Menu,
  X,
  Building2,
  ShieldAlert,
  ChevronDown,
  Bookmark,
  FileText,
  LayoutDashboard,
  CheckCircle2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { getInitials } from '@/lib/utils';
import type { UserRole } from '@prisma/client';

interface NavbarProps {
  user?: {
    id: string;
    name: string;
    email: string;
    role: UserRole;
    image?: string | null;
  } | null;
}

interface NotificationItem {
  id: string;
  title: string;
  message: string;
  read: boolean;
  link?: string | null;
  createdAt: string;
}

export function Navbar({ user }: NavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  // Fetch notifications if user is logged in
  useEffect(() => {
    if (!user) return;
    async function loadNotifications() {
      try {
        const res = await fetch('/api/notifications');
        if (res.ok) {
          const data = await res.json();
          setNotifications(data.notifications || []);
          setUnreadCount(data.unreadCount || 0);
        }
      } catch (err) {
        // Silent fail
      }
    }
    loadNotifications();
  }, [user, pathname]);

  const markNotificationsRead = async () => {
    if (unreadCount === 0) return;
    try {
      await fetch('/api/notifications', { method: 'PATCH' });
      setUnreadCount(0);
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    } catch {
      // Silent fail
    }
  };

  const isCurrent = (path: string) => {
    if (path === '/') return pathname === '/';
    return pathname.startsWith(path);
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border/80 bg-background/95 backdrop-blur-md transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          {/* Logo */}
          <div className="flex items-center gap-8">
            <Link
              href="/"
              className="flex items-center gap-2.5 group transition-transform focus-visible:outline-none"
            >
              <div className="h-9 w-9 rounded-xl bg-brand-600 flex items-center justify-center text-white shadow-md shadow-brand-600/20 group-hover:bg-brand-700 transition-colors">
                <Briefcase className="h-5 w-5" />
              </div>
              <div className="flex flex-col">
                <span className="font-bold text-lg tracking-tight leading-tight text-foreground">
                  Local Solutions
                </span>
                <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider -mt-0.5">
                  Smart Job Portal
                </span>
              </div>
            </Link>

            {/* Desktop Navigation Links */}
            <nav className="hidden md:flex items-center gap-1">
              <Link
                href="/jobs"
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isCurrent('/jobs')
                    ? 'text-brand-600 bg-brand-50/70 font-semibold'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted/60'
                }`}
              >
                Find Jobs
              </Link>

              {user?.role === 'CANDIDATE' && (
                <>
                  <Link
                    href="/candidate/dashboard"
                    className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      isCurrent('/candidate/dashboard')
                        ? 'text-brand-600 bg-brand-50/70 font-semibold'
                        : 'text-muted-foreground hover:text-foreground hover:bg-muted/60'
                    }`}
                  >
                    Dashboard
                  </Link>
                  <Link
                    href="/candidate/applications"
                    className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      isCurrent('/candidate/applications')
                        ? 'text-brand-600 bg-brand-50/70 font-semibold'
                        : 'text-muted-foreground hover:text-foreground hover:bg-muted/60'
                    }`}
                  >
                    Applications
                  </Link>
                  <Link
                    href="/candidate/saved-jobs"
                    className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      isCurrent('/candidate/saved-jobs')
                        ? 'text-brand-600 bg-brand-50/70 font-semibold'
                        : 'text-muted-foreground hover:text-foreground hover:bg-muted/60'
                    }`}
                  >
                    Saved Jobs
                  </Link>
                </>
              )}

              {user?.role === 'EMPLOYER' && (
                <>
                  <Link
                    href="/employer/dashboard"
                    className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      isCurrent('/employer/dashboard')
                        ? 'text-brand-600 bg-brand-50/70 font-semibold'
                        : 'text-muted-foreground hover:text-foreground hover:bg-muted/60'
                    }`}
                  >
                    Dashboard
                  </Link>
                  <Link
                    href="/employer/jobs"
                    className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      isCurrent('/employer/jobs') && pathname !== '/employer/jobs/new'
                        ? 'text-brand-600 bg-brand-50/70 font-semibold'
                        : 'text-muted-foreground hover:text-foreground hover:bg-muted/60'
                    }`}
                  >
                    Manage Jobs
                  </Link>
                </>
              )}

              {user?.role === 'ADMIN' && (
                <>
                  <Link
                    href="/admin"
                    className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      pathname === '/admin'
                        ? 'text-brand-600 bg-brand-50/70 font-semibold'
                        : 'text-muted-foreground hover:text-foreground hover:bg-muted/60'
                    }`}
                  >
                    Admin Overview
                  </Link>
                  <Link
                    href="/admin/users"
                    className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      isCurrent('/admin/users')
                        ? 'text-brand-600 bg-brand-50/70 font-semibold'
                        : 'text-muted-foreground hover:text-foreground hover:bg-muted/60'
                    }`}
                  >
                    Users
                  </Link>
                  <Link
                    href="/admin/jobs"
                    className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      isCurrent('/admin/jobs')
                        ? 'text-brand-600 bg-brand-50/70 font-semibold'
                        : 'text-muted-foreground hover:text-foreground hover:bg-muted/60'
                    }`}
                  >
                    Moderate Jobs
                  </Link>
                  <Link
                    href="/admin/categories"
                    className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      isCurrent('/admin/categories')
                        ? 'text-brand-600 bg-brand-50/70 font-semibold'
                        : 'text-muted-foreground hover:text-foreground hover:bg-muted/60'
                    }`}
                  >
                    Categories
                  </Link>
                </>
              )}
            </nav>
          </div>

          {/* Right Action Menu */}
          <div className="flex items-center gap-3">
            {/* Search shortcut for quick access */}
            <Link
              href="/jobs"
              className="hidden sm:flex items-center gap-2 text-xs text-muted-foreground hover:text-foreground bg-muted/60 hover:bg-muted px-3 py-1.5 rounded-lg border border-border/60 transition-colors"
            >
              <Search className="h-3.5 w-3.5" />
              <span>Search jobs...</span>
            </Link>

            {user ? (
              <>
                {/* Employer Post Job Button */}
                {user.role === 'EMPLOYER' && (
                  <Link href="/employer/jobs/new" className="hidden sm:block">
                    <Button size="sm" className="bg-brand-600 hover:bg-brand-700 text-white gap-1.5 shadow-sm">
                      <PlusCircle className="h-4 w-4" />
                      <span>Post a Job</span>
                    </Button>
                  </Link>
                )}

                {/* Notifications Dropdown */}
                <DropdownMenu onOpenChange={(open) => open && markNotificationsRead()}>
                  <DropdownMenuTrigger asChild>
                    <button
                      className="relative p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors focus-visible:outline-none"
                      aria-label="Notifications"
                    >
                      <Bell className="h-5 w-5" />
                      {unreadCount > 0 && (
                        <span className="absolute top-1.5 right-1.5 flex h-2 w-2">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-400 opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-2 w-2 bg-brand-600"></span>
                        </span>
                      )}
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-80 p-2">
                    <div className="flex items-center justify-between px-2 py-1.5 border-b border-border/80">
                      <span className="font-semibold text-xs text-muted-foreground uppercase tracking-wider">
                        Notifications
                      </span>
                      {unreadCount > 0 && (
                        <span className="text-[11px] text-brand-600 font-medium">
                          {unreadCount} new
                        </span>
                      )}
                    </div>
                    <div className="max-h-72 overflow-y-auto divide-y divide-border/40 py-1">
                      {notifications.length === 0 ? (
                        <div className="py-6 text-center text-xs text-muted-foreground">
                          No notifications yet
                        </div>
                      ) : (
                        notifications.map((n) => (
                          <Link
                            key={n.id}
                            href={n.link || '#'}
                            className="block p-2.5 rounded-lg hover:bg-muted/60 transition-colors"
                          >
                            <div className="flex items-start gap-2">
                              <div className="h-2 w-2 mt-1.5 rounded-full bg-brand-600 shrink-0" />
                              <div className="space-y-0.5">
                                <p className="text-xs font-medium text-foreground">{n.title}</p>
                                <p className="text-[11px] text-muted-foreground line-clamp-2">
                                  {n.message}
                                </p>
                              </div>
                            </div>
                          </Link>
                        ))
                      )}
                    </div>
                  </DropdownMenuContent>
                </DropdownMenu>

                {/* User Profile Dropdown */}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button className="flex items-center gap-2 rounded-full p-0.5 hover:ring-2 hover:ring-brand-200 transition-all focus-visible:outline-none">
                      <Avatar className="h-8 w-8">
                        <AvatarImage src={user.image || undefined} alt={user.name} />
                        <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
                      </Avatar>
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56 p-1.5">
                    <div className="px-3 py-2 border-b border-border/80">
                      <p className="text-sm font-semibold text-foreground truncate">{user.name}</p>
                      <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                      <div className="mt-1.5">
                        <span className="inline-block px-2 py-0.5 text-[10px] font-semibold uppercase rounded-full bg-brand-50 text-brand-700 border border-brand-200/60">
                          {user.role}
                        </span>
                      </div>
                    </div>

                    <div className="py-1">
                      {user.role === 'CANDIDATE' && (
                        <>
                          <DropdownMenuItem asChild>
                            <Link href="/candidate/dashboard" className="flex items-center gap-2">
                              <LayoutDashboard className="h-4 w-4 text-muted-foreground" />
                              <span>Candidate Dashboard</span>
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem asChild>
                            <Link href="/candidate/profile" className="flex items-center gap-2">
                              <User className="h-4 w-4 text-muted-foreground" />
                              <span>My Profile & Resume</span>
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem asChild>
                            <Link href="/candidate/applications" className="flex items-center gap-2">
                              <FileText className="h-4 w-4 text-muted-foreground" />
                              <span>Track Applications</span>
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem asChild>
                            <Link href="/candidate/saved-jobs" className="flex items-center gap-2">
                              <Bookmark className="h-4 w-4 text-muted-foreground" />
                              <span>Saved Positions</span>
                            </Link>
                          </DropdownMenuItem>
                        </>
                      )}

                      {user.role === 'EMPLOYER' && (
                        <>
                          <DropdownMenuItem asChild>
                            <Link href="/employer/dashboard" className="flex items-center gap-2">
                              <LayoutDashboard className="h-4 w-4 text-muted-foreground" />
                              <span>Employer Dashboard</span>
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem asChild>
                            <Link href="/employer/jobs/new" className="flex items-center gap-2">
                              <PlusCircle className="h-4 w-4 text-muted-foreground" />
                              <span>Post a New Job</span>
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem asChild>
                            <Link href="/employer/jobs" className="flex items-center gap-2">
                              <Briefcase className="h-4 w-4 text-muted-foreground" />
                              <span>Manage Listings</span>
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem asChild>
                            <Link href="/employer/profile" className="flex items-center gap-2">
                              <Building2 className="h-4 w-4 text-muted-foreground" />
                              <span>Company Profile</span>
                            </Link>
                          </DropdownMenuItem>
                        </>
                      )}

                      {user.role === 'ADMIN' && (
                        <>
                          <DropdownMenuItem asChild>
                            <Link href="/admin" className="flex items-center gap-2">
                              <ShieldAlert className="h-4 w-4 text-muted-foreground" />
                              <span>Admin Dashboard</span>
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem asChild>
                            <Link href="/admin/users" className="flex items-center gap-2">
                              <User className="h-4 w-4 text-muted-foreground" />
                              <span>Manage Users</span>
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem asChild>
                            <Link href="/admin/jobs" className="flex items-center gap-2">
                              <Briefcase className="h-4 w-4 text-muted-foreground" />
                              <span>Moderate Jobs</span>
                            </Link>
                          </DropdownMenuItem>
                        </>
                      )}
                    </div>

                    <DropdownMenuSeparator />

                    <DropdownMenuItem
                      onClick={() => signOut({ callbackUrl: '/' })}
                      className="text-destructive focus:bg-destructive/10 focus:text-destructive flex items-center gap-2 cursor-pointer"
                    >
                      <LogOut className="h-4 w-4" />
                      <span>Sign Out</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link href="/login">
                  <Button variant="ghost" size="sm" className="text-sm font-medium">
                    Sign In
                  </Button>
                </Link>
                <Link href="/register">
                  <Button size="sm" className="bg-brand-600 hover:bg-brand-700 text-white shadow-sm">
                    Get Started
                  </Button>
                </Link>
              </div>
            )}

            {/* Mobile Menu Toggle Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors focus-visible:outline-none"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-border bg-background px-4 pt-3 pb-6 space-y-3 animate-fade-in shadow-xl">
          <div className="flex flex-col space-y-1">
            <Link
              href="/jobs"
              className={`px-3 py-2 rounded-lg text-sm font-medium ${
                isCurrent('/jobs') ? 'bg-brand-50 text-brand-700' : 'text-foreground hover:bg-muted'
              }`}
            >
              Find Jobs
            </Link>

            {user?.role === 'CANDIDATE' && (
              <>
                <Link
                  href="/candidate/dashboard"
                  className={`px-3 py-2 rounded-lg text-sm font-medium ${
                    isCurrent('/candidate/dashboard') ? 'bg-brand-50 text-brand-700' : 'text-foreground hover:bg-muted'
                  }`}
                >
                  Dashboard
                </Link>
                <Link
                  href="/candidate/profile"
                  className="px-3 py-2 rounded-lg text-sm font-medium text-foreground hover:bg-muted"
                >
                  Profile & Resume
                </Link>
                <Link
                  href="/candidate/applications"
                  className="px-3 py-2 rounded-lg text-sm font-medium text-foreground hover:bg-muted"
                >
                  Applications
                </Link>
                <Link
                  href="/candidate/saved-jobs"
                  className="px-3 py-2 rounded-lg text-sm font-medium text-foreground hover:bg-muted"
                >
                  Saved Jobs
                </Link>
              </>
            )}

            {user?.role === 'EMPLOYER' && (
              <>
                <Link
                  href="/employer/dashboard"
                  className="px-3 py-2 rounded-lg text-sm font-medium text-foreground hover:bg-muted"
                >
                  Employer Dashboard
                </Link>
                <Link
                  href="/employer/jobs/new"
                  className="px-3 py-2 rounded-lg text-sm font-medium text-brand-600 hover:bg-brand-50"
                >
                  + Post a Job
                </Link>
                <Link
                  href="/employer/jobs"
                  className="px-3 py-2 rounded-lg text-sm font-medium text-foreground hover:bg-muted"
                >
                  Manage Jobs
                </Link>
                <Link
                  href="/employer/profile"
                  className="px-3 py-2 rounded-lg text-sm font-medium text-foreground hover:bg-muted"
                >
                  Company Profile
                </Link>
              </>
            )}

            {user?.role === 'ADMIN' && (
              <>
                <Link
                  href="/admin"
                  className="px-3 py-2 rounded-lg text-sm font-medium text-foreground hover:bg-muted"
                >
                  Admin Overview
                </Link>
                <Link
                  href="/admin/users"
                  className="px-3 py-2 rounded-lg text-sm font-medium text-foreground hover:bg-muted"
                >
                  Manage Users
                </Link>
                <Link
                  href="/admin/jobs"
                  className="px-3 py-2 rounded-lg text-sm font-medium text-foreground hover:bg-muted"
                >
                  Moderate Jobs
                </Link>
                <Link
                  href="/admin/categories"
                  className="px-3 py-2 rounded-lg text-sm font-medium text-foreground hover:bg-muted"
                >
                  Categories
                </Link>
              </>
            )}
          </div>

          {!user && (
            <div className="pt-2 border-t border-border flex flex-col gap-2">
              <Link href="/login" className="w-full">
                <Button variant="outline" className="w-full justify-center">
                  Sign In
                </Button>
              </Link>
              <Link href="/register" className="w-full">
                <Button className="w-full justify-center bg-brand-600 text-white">
                  Create Account
                </Button>
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
