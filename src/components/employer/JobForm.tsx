'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { createJobAction, updateJobAction } from '@/server/actions/jobs';
import {
  EMPLOYMENT_TYPES,
  WORKPLACE_TYPES,
  EXPERIENCE_LEVELS,
  PAKISTAN_CITIES,
} from '@/lib/constants';
import { Plus, X, AlertCircle, CheckCircle2, Save, Send } from 'lucide-react';
import type { JobStatus } from '@prisma/client';

interface JobFormProps {
  categories: { id: string; name: string; icon?: string | null }[];
  initialData?: {
    id: string;
    title: string;
    categoryId: string;
    location: string;
    employmentType: string;
    workplaceType: string;
    experienceLevel: string;
    description: string;
    responsibilities: string[];
    qualifications: string[];
    skills: string[];
    benefits: string[];
    salaryMin?: number | null;
    salaryMax?: number | null;
    salaryVisible: boolean;
    salaryCurrency: string;
    salaryPeriod: string;
    closingDate?: Date | string | null;
    status: JobStatus;
  };
}

export function JobForm({ categories, initialData }: JobFormProps) {
  const router = useRouter();
  const isEditing = Boolean(initialData);

  // Form states
  const [title, setTitle] = useState(initialData?.title || '');
  const [categoryId, setCategoryId] = useState(initialData?.categoryId || (categories[0]?.id ?? ''));
  const [location, setLocation] = useState(initialData?.location || 'Lahore, Pakistan');
  const [employmentType, setEmploymentType] = useState(initialData?.employmentType || 'FULL_TIME');
  const [workplaceType, setWorkplaceType] = useState(initialData?.workplaceType || 'ON_SITE');
  const [experienceLevel, setExperienceLevel] = useState(initialData?.experienceLevel || 'MID');
  const [description, setDescription] = useState(initialData?.description || '');

  // Salary
  const [salaryMin, setSalaryMin] = useState<string>(initialData?.salaryMin?.toString() || '');
  const [salaryMax, setSalaryMax] = useState<string>(initialData?.salaryMax?.toString() || '');
  const [salaryVisible, setSalaryVisible] = useState(initialData?.salaryVisible ?? true);
  const [salaryPeriod, setSalaryPeriod] = useState(initialData?.salaryPeriod || 'monthly');
  const [closingDate, setClosingDate] = useState<string>(
    initialData?.closingDate ? new Date(initialData.closingDate).toISOString().split('T')[0] : ''
  );

  // Array fields
  const [responsibilities, setResponsibilities] = useState<string[]>(
    initialData?.responsibilities || ['Supervise daily retail operations and floor staff']
  );
  const [newResp, setNewResp] = useState('');

  const [qualifications, setQualifications] = useState<string[]>(
    initialData?.qualifications || ['Intermediate / Bachelors degree or relevant experience']
  );
  const [newQual, setNewQual] = useState('');

  const [skills, setSkills] = useState<string[]>(
    initialData?.skills || ['POS Operations', 'Customer Service', 'Cash Handling']
  );
  const [newSkill, setNewSkill] = useState('');

  const [benefits, setBenefits] = useState<string[]>(
    initialData?.benefits || ['Performance bonus', 'Annual paid leave', 'Medical allowance']
  );
  const [newBenefit, setNewBenefit] = useState('');

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  // Add Item Handlers
  const addResp = () => {
    if (newResp.trim()) {
      setResponsibilities([...responsibilities, newResp.trim()]);
      setNewResp('');
    }
  };

  const addQual = () => {
    if (newQual.trim()) {
      setQualifications([...qualifications, newQual.trim()]);
      setNewQual('');
    }
  };

  const addSkill = () => {
    if (newSkill.trim() && !skills.includes(newSkill.trim())) {
      setSkills([...skills, newSkill.trim()]);
      setNewSkill('');
    }
  };

  const addBenefit = () => {
    if (newBenefit.trim()) {
      setBenefits([...benefits, newBenefit.trim()]);
      setNewBenefit('');
    }
  };

  const handleSave = async (asDraft = false) => {
    setError('');

    if (!title || !description || !location || !categoryId) {
      setError('Please fill in all required fields (Title, Category, Location, Description).');
      return;
    }

    if (description.length < 100) {
      setError('Description must be at least 100 characters to provide sufficient clarity to applicants.');
      return;
    }

    setIsLoading(true);

    const payload = {
      title,
      categoryId,
      location,
      employmentType,
      workplaceType,
      experienceLevel,
      description,
      responsibilities: responsibilities.filter(Boolean),
      qualifications: qualifications.filter(Boolean),
      skills: skills.filter(Boolean),
      benefits: benefits.filter(Boolean),
      salaryMin: salaryMin ? parseInt(salaryMin, 10) : null,
      salaryMax: salaryMax ? parseInt(salaryMax, 10) : null,
      salaryVisible,
      salaryCurrency: 'PKR',
      salaryPeriod,
      closingDate: closingDate ? closingDate : null,
    };

    try {
      if (isEditing && initialData) {
        const res = await updateJobAction(initialData.id, payload);
        if (res.success) {
          router.push('/employer/jobs');
        } else {
          setError(res.error || 'Failed to update job');
        }
      } else {
        const res = await createJobAction(payload, asDraft);
        if (res.success) {
          router.push('/employer/jobs');
        } else {
          setError(res.error || 'Failed to create job');
        }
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

      {/* ─── SECTION 1: ROLE OVERVIEW ─── */}
      <div className="space-y-4">
        <h3 className="font-bold text-base text-foreground pb-2 border-b border-border/60">
          1. Role Title & Category
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5 sm:col-span-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Job Title *
            </label>
            <Input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Store Supervisor / Senior Cashier / Inventory Controller"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Job Category *
            </label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full rounded-lg border border-input bg-background px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.icon ? `${c.icon} ` : ''}
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Location / Area *
            </label>
            <Input
              required
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g. Gulberg III, Lahore"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Employment Type
            </label>
            <select
              value={employmentType}
              onChange={(e) => setEmploymentType(e.target.value)}
              className="w-full rounded-lg border border-input bg-background px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            >
              {EMPLOYMENT_TYPES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Workplace Model
            </label>
            <select
              value={workplaceType}
              onChange={(e) => setWorkplaceType(e.target.value)}
              className="w-full rounded-lg border border-input bg-background px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            >
              {WORKPLACE_TYPES.map((w) => (
                <option key={w.value} value={w.value}>
                  {w.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Experience Level
            </label>
            <select
              value={experienceLevel}
              onChange={(e) => setExperienceLevel(e.target.value)}
              className="w-full rounded-lg border border-input bg-background px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            >
              {EXPERIENCE_LEVELS.map((exp) => (
                <option key={exp.value} value={exp.value}>
                  {exp.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* ─── SECTION 2: SALARY & CLOSING DATE ─── */}
      <div className="space-y-4">
        <h3 className="font-bold text-base text-foreground pb-2 border-b border-border/60">
          2. Compensation & Timeline
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Minimum Salary (PKR)
            </label>
            <Input
              type="number"
              value={salaryMin}
              onChange={(e) => setSalaryMin(e.target.value)}
              placeholder="e.g. 50000"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Maximum Salary (PKR)
            </label>
            <Input
              type="number"
              value={salaryMax}
              onChange={(e) => setSalaryMax(e.target.value)}
              placeholder="e.g. 75000"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Closing Deadline
            </label>
            <Input
              type="date"
              value={closingDate}
              onChange={(e) => setClosingDate(e.target.value)}
            />
          </div>
        </div>

        <label className="flex items-center gap-2 text-xs font-medium text-foreground cursor-pointer select-none">
          <input
            type="checkbox"
            checked={salaryVisible}
            onChange={(e) => setSalaryVisible(e.target.checked)}
            className="rounded border-input text-brand-600 focus:ring-brand-500 h-4 w-4"
          />
          <span>Show salary range publicly to attract 40% more qualified applicants</span>
        </label>
      </div>

      {/* ─── SECTION 3: DESCRIPTION & RESPONSIBILITIES ─── */}
      <div className="space-y-4">
        <h3 className="font-bold text-base text-foreground pb-2 border-b border-border/60">
          3. Job Description & Responsibilities
        </h3>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Role Summary & Context * (Min 100 chars)
          </label>
          <Textarea
            rows={5}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Provide comprehensive details about the daily workflow, shift requirements, and department environment..."
          />
          <p className="text-[11px] text-muted-foreground">
            {description.length} characters (100 minimum required)
          </p>
        </div>

        {/* Responsibilities list manager */}
        <div className="space-y-2 pt-2">
          <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Key Responsibilities ({responsibilities.length})
          </label>

          <div className="flex gap-2">
            <Input
              value={newResp}
              onChange={(e) => setNewResp(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addResp())}
              placeholder="e.g. Balance daily cash registers and review POS receipts"
            />
            <Button type="button" variant="outline" onClick={addResp}>
              <Plus className="h-4 w-4" />
            </Button>
          </div>

          <div className="space-y-2 pt-2">
            {responsibilities.map((r, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between p-2.5 rounded-lg bg-muted/40 text-xs border border-border/60"
              >
                <span>{r}</span>
                <button
                  type="button"
                  onClick={() => setResponsibilities(responsibilities.filter((_, i) => i !== idx))}
                  className="text-muted-foreground hover:text-destructive p-1"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Qualifications list manager */}
        <div className="space-y-2 pt-2">
          <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Qualifications & Experience Requirements ({qualifications.length})
          </label>

          <div className="flex gap-2">
            <Input
              value={newQual}
              onChange={(e) => setNewQual(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addQual())}
              placeholder="e.g. 2+ years supervisory experience in retail stores"
            />
            <Button type="button" variant="outline" onClick={addQual}>
              <Plus className="h-4 w-4" />
            </Button>
          </div>

          <div className="space-y-2 pt-2">
            {qualifications.map((q, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between p-2.5 rounded-lg bg-muted/40 text-xs border border-border/60"
              >
                <span>{q}</span>
                <button
                  type="button"
                  onClick={() => setQualifications(qualifications.filter((_, i) => i !== idx))}
                  className="text-muted-foreground hover:text-destructive p-1"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Skills Tags */}
        <div className="space-y-2 pt-2">
          <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Required Skills ({skills.length})
          </label>

          <div className="flex gap-2">
            <Input
              value={newSkill}
              onChange={(e) => setNewSkill(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
              placeholder="e.g. POS Systems, Cash Reconciliation, Inventory Audits"
            />
            <Button type="button" variant="outline" onClick={addSkill}>
              <Plus className="h-4 w-4" />
            </Button>
          </div>

          <div className="flex flex-wrap gap-2 pt-2">
            {skills.map((s, idx) => (
              <span
                key={idx}
                className="inline-flex items-center gap-1.5 bg-brand-50 text-brand-700 border border-brand-200/80 px-3 py-1 rounded-lg text-xs font-semibold"
              >
                <span>{s}</span>
                <button
                  type="button"
                  onClick={() => setSkills(skills.filter((_, i) => i !== idx))}
                  className="text-brand-400 hover:text-brand-700"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>
        </div>

        {/* Perks & Benefits */}
        <div className="space-y-2 pt-2">
          <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Benefits & Incentives ({benefits.length})
          </label>

          <div className="flex gap-2">
            <Input
              value={newBenefit}
              onChange={(e) => setNewBenefit(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addBenefit())}
              placeholder="e.g. Fuel allowance, Quarterly sales bonus, Medical OPD"
            />
            <Button type="button" variant="outline" onClick={addBenefit}>
              <Plus className="h-4 w-4" />
            </Button>
          </div>

          <div className="space-y-2 pt-2">
            {benefits.map((b, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between p-2.5 rounded-lg bg-muted/40 text-xs border border-border/60"
              >
                <span>{b}</span>
                <button
                  type="button"
                  onClick={() => setBenefits(benefits.filter((_, i) => i !== idx))}
                  className="text-muted-foreground hover:text-destructive p-1"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Form Submission Actions */}
      <div className="pt-6 border-t border-border/80 flex flex-col sm:flex-row items-center justify-between gap-4">
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push('/employer/jobs')}
          className="w-full sm:w-auto rounded-xl"
        >
          Cancel
        </Button>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          {!isEditing && (
            <Button
              type="button"
              variant="outline"
              onClick={() => handleSave(true)}
              isLoading={isLoading}
              className="w-full sm:w-auto rounded-xl gap-2 font-semibold"
            >
              <Save className="h-4 w-4" />
              <span>Save Draft</span>
            </Button>
          )}

          <Button
            type="button"
            onClick={() => handleSave(false)}
            isLoading={isLoading}
            className="w-full sm:w-auto bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-xl px-8 shadow-md shadow-brand-600/20 gap-2"
          >
            <Send className="h-4 w-4" />
            <span>{isEditing ? 'Save Changes' : 'Publish Job Listing'}</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
