'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { updateEmployerProfileAction } from '@/server/actions/profile';
import { AlertCircle, CheckCircle2, ShieldCheck } from 'lucide-react';

const COMPANY_SIZES = [
  '1-10', '11-50', '51-200', '201-500', '500+',
];

const INDUSTRIES = [
  'Retail & FMCG',
  'Logistics & Supply Chain',
  'Warehousing & Distribution',
  'Hospitality & Food Service',
  'Construction & Real Estate',
  'Banking & Finance',
  'Healthcare',
  'Education & Training',
  'Manufacturing',
  'Technology & IT',
  'Other',
];

interface EmployerProfileFormProps {
  employer: {
    id: string;
    companyName: string;
    industry: string;
    companySize: string;
    website: string;
    description: string;
    location: string;
    logoUrl: string;
    isVerified: boolean;
  };
}

export function EmployerProfileForm({ employer }: EmployerProfileFormProps) {
  const [companyName, setCompanyName] = useState(employer.companyName);
  const [industry, setIndustry] = useState(employer.industry);
  const [companySize, setCompanySize] = useState(employer.companySize);
  const [website, setWebsite] = useState(employer.website);
  const [description, setDescription] = useState(employer.description);
  const [location, setLocation] = useState(employer.location);
  const [logoUrl, setLogoUrl] = useState(employer.logoUrl);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSave = async () => {
    setError('');
    setSuccess('');
    setIsLoading(true);

    try {
      const res = await updateEmployerProfileAction({
        companyName,
        industry,
        companySize,
        website,
        description,
        location,
        logoUrl,
      });

      if (res.success) {
        setSuccess('Company profile updated successfully!');
        setTimeout(() => setSuccess(''), 3000);
      } else {
        setError(res.error || 'Failed to update profile');
      }
    } catch {
      setError('An unexpected error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="rounded-3xl border border-border/80 bg-card p-6 sm:p-10 shadow-sm space-y-8">
      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-700 flex items-center gap-2">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {success && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-700 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {/* Verified Badge */}
      {employer.isVerified && (
        <div className="inline-flex items-center gap-2 bg-emerald-50 border border-emerald-200 text-emerald-700 px-4 py-2 rounded-xl text-xs font-bold">
          <ShieldCheck className="h-4 w-4" />
          Verified Employer · Candidates see a trust badge on your listings
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div className="sm:col-span-2 space-y-1.5">
          <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Company Name *
          </label>
          <Input value={companyName} onChange={(e) => setCompanyName(e.target.value)} />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Industry
          </label>
          <select
            value={industry}
            onChange={(e) => setIndustry(e.target.value)}
            className="w-full rounded-lg border border-input bg-background px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
          >
            <option value="">Select industry…</option>
            {INDUSTRIES.map((i) => <option key={i} value={i}>{i}</option>)}
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Company Size (Employees)
          </label>
          <select
            value={companySize}
            onChange={(e) => setCompanySize(e.target.value)}
            className="w-full rounded-lg border border-input bg-background px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
          >
            <option value="">Select size…</option>
            {COMPANY_SIZES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Headquarters / Location
          </label>
          <Input
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="e.g. Lahore, Pakistan"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Website URL
          </label>
          <Input
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
            placeholder="https://yourcompany.com"
          />
        </div>

        <div className="sm:col-span-2 space-y-1.5">
          <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Company Logo URL
          </label>
          <Input
            value={logoUrl}
            onChange={(e) => setLogoUrl(e.target.value)}
            placeholder="https://yourcompany.com/logo.png"
          />
        </div>

        <div className="sm:col-span-2 space-y-1.5">
          <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            About the Company
          </label>
          <Textarea
            rows={5}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe your company culture, operations, size, and why candidates should join your team…"
          />
        </div>
      </div>

      <div className="pt-4 border-t border-border/80">
        <Button
          onClick={handleSave}
          isLoading={isLoading}
          className="bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-xl px-8 shadow-md shadow-brand-600/20"
        >
          Save Company Profile
        </Button>
      </div>
    </div>
  );
}
