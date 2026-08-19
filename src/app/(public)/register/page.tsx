'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Briefcase,
  User,
  Building,
  Lock,
  Mail,
  ArrowRight,
  Globe,
  CheckCircle2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { registerCandidateAction, registerEmployerAction, loginAction } from '@/server/actions/auth';

export default function RegisterPage() {
  const router = useRouter();
  const [role, setRole] = useState<'CANDIDATE' | 'EMPLOYER'>('CANDIDATE');

  // Candidate fields
  const [candidateName, setCandidateName] = useState('');
  const [candidateEmail, setCandidateEmail] = useState('');
  const [candidatePassword, setCandidatePassword] = useState('');
  const [candidateConfirmPassword, setCandidateConfirmPassword] = useState('');

  // Employer fields
  const [employerName, setEmployerName] = useState('');
  const [employerEmail, setEmployerEmail] = useState('');
  const [employerPassword, setEmployerPassword] = useState('');
  const [employerConfirmPassword, setEmployerConfirmPassword] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [companyWebsite, setCompanyWebsite] = useState('');

  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      if (role === 'CANDIDATE') {
        const res = await registerCandidateAction({
          name: candidateName,
          email: candidateEmail,
          password: candidatePassword,
          confirmPassword: candidateConfirmPassword,
        });

        if (!res.success) {
          setError(res.error || 'Registration failed');
          setIsLoading(false);
          return;
        }

        // Auto-login candidate
        const loginRes = await loginAction({
          email: candidateEmail,
          password: candidatePassword,
        });

        if (loginRes.success) {
          window.location.href = '/candidate/dashboard';
        } else {
          router.push('/login');
        }
      } else {
        const res = await registerEmployerAction({
          name: employerName,
          email: employerEmail,
          password: employerPassword,
          confirmPassword: employerConfirmPassword,
          companyName,
          companyWebsite: companyWebsite || undefined,
        });

        if (!res.success) {
          setError(res.error || 'Registration failed');
          setIsLoading(false);
          return;
        }

        // Auto-login employer
        const loginRes = await loginAction({
          email: employerEmail,
          password: employerPassword,
        });

        if (loginRes.success) {
          window.location.href = '/employer/dashboard';
        } else {
          router.push('/login');
        }
      }
    } catch {
      setError('An unexpected error occurred. Please try again.');
      setIsLoading(false);
    }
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
            Create an Account
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground">
            Join Local Solutions to discover job opportunities or hire verified staff
          </p>
        </div>

        {/* Role Selector Tabs */}
        <div className="grid grid-cols-2 gap-2 p-1.5 rounded-2xl bg-muted/80 border border-border/80">
          <button
            type="button"
            onClick={() => {
              setRole('CANDIDATE');
              setError('');
            }}
            className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold transition-all ${
              role === 'CANDIDATE'
                ? 'bg-card text-brand-600 shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <User className="h-4 w-4" />
            <span>Job Seeker</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setRole('EMPLOYER');
              setError('');
            }}
            className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold transition-all ${
              role === 'EMPLOYER'
                ? 'bg-card text-brand-600 shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <Building className="h-4 w-4" />
            <span>Employer / HR</span>
          </button>
        </div>

        {/* Registration Form Card */}
        <div className="rounded-2xl border border-border/80 bg-card p-8 shadow-sm">
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-700">
                {error}
              </div>
            )}

            {role === 'CANDIDATE' ? (
              <>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-foreground uppercase tracking-wider">
                    Full Name
                  </label>
                  <Input
                    type="text"
                    required
                    value={candidateName}
                    onChange={(e) => setCandidateName(e.target.value)}
                    placeholder="e.g. John Doe"
                    icon={<User className="h-4 w-4" />}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-foreground uppercase tracking-wider">
                    Email Address
                  </label>
                  <Input
                    type="email"
                    required
                    value={candidateEmail}
                    onChange={(e) => setCandidateEmail(e.target.value)}
                    placeholder="name@example.com"
                    icon={<Mail className="h-4 w-4" />}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-foreground uppercase tracking-wider">
                    Password (Min 8 chars, 1 uppercase, 1 number)
                  </label>
                  <Input
                    type="password"
                    required
                    value={candidatePassword}
                    onChange={(e) => setCandidatePassword(e.target.value)}
                    placeholder="••••••••"
                    icon={<Lock className="h-4 w-4" />}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-foreground uppercase tracking-wider">
                    Confirm Password
                  </label>
                  <Input
                    type="password"
                    required
                    value={candidateConfirmPassword}
                    onChange={(e) => setCandidateConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    icon={<Lock className="h-4 w-4" />}
                  />
                </div>
              </>
            ) : (
              <>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-foreground uppercase tracking-wider">
                    Your Name (Hiring Lead)
                  </label>
                  <Input
                    type="text"
                    required
                    value={employerName}
                    onChange={(e) => setEmployerName(e.target.value)}
                    placeholder="e.g. Tariq Mehmood"
                    icon={<User className="h-4 w-4" />}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-foreground uppercase tracking-wider">
                    Company Name
                  </label>
                  <Input
                    type="text"
                    required
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="e.g. Apex Retail Services"
                    icon={<Building className="h-4 w-4" />}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-foreground uppercase tracking-wider">
                    Official Work Email
                  </label>
                  <Input
                    type="email"
                    required
                    value={employerEmail}
                    onChange={(e) => setEmployerEmail(e.target.value)}
                    placeholder="hr@company.com"
                    icon={<Mail className="h-4 w-4" />}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-foreground uppercase tracking-wider">
                    Company Website (Optional)
                  </label>
                  <Input
                    type="url"
                    value={companyWebsite}
                    onChange={(e) => setCompanyWebsite(e.target.value)}
                    placeholder="https://company.com"
                    icon={<Globe className="h-4 w-4" />}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-foreground uppercase tracking-wider">
                    Password (Min 8 chars, 1 uppercase, 1 number)
                  </label>
                  <Input
                    type="password"
                    required
                    value={employerPassword}
                    onChange={(e) => setEmployerPassword(e.target.value)}
                    placeholder="••••••••"
                    icon={<Lock className="h-4 w-4" />}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-foreground uppercase tracking-wider">
                    Confirm Password
                  </label>
                  <Input
                    type="password"
                    required
                    value={employerConfirmPassword}
                    onChange={(e) => setEmployerConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    icon={<Lock className="h-4 w-4" />}
                  />
                </div>
              </>
            )}

            <Button
              type="submit"
              size="lg"
              isLoading={isLoading}
              className="w-full bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-xl shadow-md shadow-brand-600/20 mt-2"
            >
              <span>{role === 'CANDIDATE' ? 'Create Candidate Profile' : 'Register Employer Account'}</span>
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          </form>

          <div className="mt-6 pt-6 border-t border-border/80 text-center text-xs text-muted-foreground">
            Already have an account?{' '}
            <Link href="/login" className="font-semibold text-brand-600 hover:underline">
              Sign in
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
