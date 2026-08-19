'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Briefcase, Lock, Mail, ArrowRight, ShieldCheck, UserCheck, Building } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { loginAction } from '@/server/actions/auth';

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get('callbackUrl') || '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const res = await loginAction({ email, password });
      if (res.success) {
        // Force full refresh to sync server session across App Router
        window.location.href = callbackUrl;
      } else {
        setError(res.error || 'Invalid credentials');
        setIsLoading(false);
      }
    } catch {
      setError('An unexpected error occurred. Please try again.');
      setIsLoading(false);
    }
  };

  const fillDemoAccount = (demoEmail: string, demoPass: string) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    setError('');
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-slate-50/50">
      <div className="w-full max-w-md space-y-8">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="mx-auto h-12 w-12 rounded-2xl bg-brand-600 flex items-center justify-center text-white shadow-md shadow-brand-600/20">
            <Briefcase className="h-6 w-6" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
            Sign in to Local Solutions
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground">
            Access your applications, manage job postings, or review platform analytics
          </p>
        </div>

        {/* Demo Account Quick Pickers (Reviewer-Friendly) */}
        <div className="rounded-2xl border border-brand-200/80 bg-brand-50/70 p-4 space-y-3 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-brand-800">
              ⚡ Quick Demo Sign-In
            </span>
            <span className="text-[11px] text-brand-600 font-medium">Click to fill</span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => fillDemoAccount('admin@localsolutions.com', 'Admin@123')}
              className="flex flex-col items-center justify-center p-2 rounded-xl bg-white border border-brand-200 hover:border-brand-400 hover:shadow-xs text-xs font-semibold text-foreground transition-all"
            >
              <ShieldCheck className="h-4 w-4 text-purple-600 mb-1" />
              <span>Admin</span>
            </button>

            <button
              type="button"
              onClick={() => fillDemoAccount('hr@localsolutions.com', 'Employer@123')}
              className="flex flex-col items-center justify-center p-2 rounded-xl bg-white border border-brand-200 hover:border-brand-400 hover:shadow-xs text-xs font-semibold text-foreground transition-all"
            >
              <Building className="h-4 w-4 text-brand-600 mb-1" />
              <span>Employer</span>
            </button>

            <button
              type="button"
              onClick={() => fillDemoAccount('john.doe@example.com', 'Candidate@123')}
              className="flex flex-col items-center justify-center p-2 rounded-xl bg-white border border-brand-200 hover:border-brand-400 hover:shadow-xs text-xs font-semibold text-foreground transition-all"
            >
              <UserCheck className="h-4 w-4 text-emerald-600 mb-1" />
              <span>Candidate</span>
            </button>
          </div>
        </div>

        {/* Form Card */}
        <div className="rounded-2xl border border-border/80 bg-card p-8 shadow-sm">
          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-700">
                {error}
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground uppercase tracking-wider">
                Email Address
              </label>
              <Input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                icon={<Mail className="h-4 w-4" />}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground uppercase tracking-wider">
                Password
              </label>
              <Input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                icon={<Lock className="h-4 w-4" />}
              />
            </div>

            <Button
              type="submit"
              size="lg"
              isLoading={isLoading}
              className="w-full bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-xl shadow-md shadow-brand-600/20"
            >
              <span>Sign In</span>
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          </form>

          <div className="mt-6 pt-6 border-t border-border/80 text-center text-xs text-muted-foreground">
            Don&apos;t have an account yet?{' '}
            <Link href="/register" className="font-semibold text-brand-600 hover:underline">
              Create account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
