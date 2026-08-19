'use client';

import React, { useState, useTransition } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  Search,
  MapPin,
  Filter,
  RotateCcw,
  Briefcase,
  Building2,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  EMPLOYMENT_TYPES,
  WORKPLACE_TYPES,
  EXPERIENCE_LEVELS,
  DATE_POSTED_OPTIONS,
  PAKISTAN_CITIES,
} from '@/lib/constants';

interface CategoryOption {
  id: string;
  name: string;
  slug: string;
  icon?: string | null;
  _count?: { jobs: number };
}

interface JobFiltersProps {
  categories: CategoryOption[];
}

export function JobFilters({ categories }: JobFiltersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const [query, setQuery] = useState(searchParams.get('query') || '');
  const [location, setLocation] = useState(searchParams.get('location') || '');
  const [categoryId, setCategoryId] = useState(searchParams.get('categoryId') || '');
  const [employmentType, setEmploymentType] = useState(searchParams.get('employmentType') || '');
  const [workplaceType, setWorkplaceType] = useState(searchParams.get('workplaceType') || '');
  const [experienceLevel, setExperienceLevel] = useState(searchParams.get('experienceLevel') || '');
  const [datePosted, setDatePosted] = useState(searchParams.get('datePosted') || '');
  const [sort, setSort] = useState(searchParams.get('sort') || 'newest');

  const applyFilters = (overrides: Record<string, string> = {}) => {
    const params = new URLSearchParams();

    const current = {
      query,
      location,
      categoryId,
      employmentType,
      workplaceType,
      experienceLevel,
      datePosted,
      sort,
      ...overrides,
    };

    Object.entries(current).forEach(([key, val]) => {
      if (val && val !== 'all') {
        params.set(key, val);
      }
    });

    startTransition(() => {
      router.push(`/jobs?${params.toString()}`);
    });
  };

  const resetFilters = () => {
    setQuery('');
    setLocation('');
    setCategoryId('');
    setEmploymentType('');
    setWorkplaceType('');
    setExperienceLevel('');
    setDatePosted('');
    setSort('newest');

    startTransition(() => {
      router.push('/jobs');
    });
  };

  const hasActiveFilters = Boolean(
    query ||
      location ||
      categoryId ||
      employmentType ||
      workplaceType ||
      experienceLevel ||
      datePosted
  );

  return (
    <div className="space-y-6">
      {/* Top Main Search Bar */}
      <div className="rounded-2xl border border-border/80 bg-card p-4 shadow-sm">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            applyFilters();
          }}
          className="flex flex-col md:flex-row gap-3"
        >
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Job title, keywords, or company..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-input bg-background text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-brand-500 transition-colors"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="relative md:w-64">
            <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="City or location..."
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-input bg-background text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-brand-500 transition-colors"
            />
            {location && (
              <button
                type="button"
                onClick={() => setLocation('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <Button
            type="submit"
            isLoading={isPending}
            className="bg-brand-600 hover:bg-brand-700 text-white rounded-xl px-6 font-semibold shadow-sm"
          >
            Search Jobs
          </Button>
        </form>
      </div>

      {/* Sidebar Filter Panel */}
      <div className="rounded-2xl border border-border/80 bg-card p-5 shadow-sm space-y-6">
        <div className="flex items-center justify-between pb-3 border-b border-border/80">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-brand-600" />
            <span className="font-semibold text-sm text-foreground">Filter Roles</span>
          </div>

          {hasActiveFilters && (
            <button
              onClick={resetFilters}
              className="flex items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-700 transition-colors"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Reset</span>
            </button>
          )}
        </div>

        {/* Category Filter */}
        <div className="space-y-2">
          <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Category
          </label>
          <select
            value={categoryId}
            onChange={(e) => {
              setCategoryId(e.target.value);
              applyFilters({ categoryId: e.target.value });
            }}
            className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.icon ? `${c.icon} ` : ''}
                {c.name}
              </option>
            ))}
          </select>
        </div>

        {/* Employment Type */}
        <div className="space-y-2">
          <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Employment Type
          </label>
          <div className="space-y-1.5">
            {EMPLOYMENT_TYPES.map((type) => (
              <label
                key={type.value}
                className="flex items-center gap-2 text-sm text-foreground hover:text-brand-600 cursor-pointer select-none"
              >
                <input
                  type="radio"
                  name="employmentType"
                  checked={employmentType === type.value}
                  onChange={() => {
                    const newVal = employmentType === type.value ? '' : type.value;
                    setEmploymentType(newVal);
                    applyFilters({ employmentType: newVal });
                  }}
                  className="rounded border-input text-brand-600 focus:ring-brand-500 h-4 w-4"
                />
                <span>{type.label}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Workplace Type */}
        <div className="space-y-2">
          <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Workplace Model
          </label>
          <div className="space-y-1.5">
            {WORKPLACE_TYPES.map((wp) => (
              <label
                key={wp.value}
                className="flex items-center gap-2 text-sm text-foreground hover:text-brand-600 cursor-pointer select-none"
              >
                <input
                  type="radio"
                  name="workplaceType"
                  checked={workplaceType === wp.value}
                  onChange={() => {
                    const newVal = workplaceType === wp.value ? '' : wp.value;
                    setWorkplaceType(newVal);
                    applyFilters({ workplaceType: newVal });
                  }}
                  className="rounded border-input text-brand-600 focus:ring-brand-500 h-4 w-4"
                />
                <span>{wp.label}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Experience Level */}
        <div className="space-y-2">
          <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Experience Level
          </label>
          <div className="space-y-1.5">
            {EXPERIENCE_LEVELS.map((exp) => (
              <label
                key={exp.value}
                className="flex items-center gap-2 text-sm text-foreground hover:text-brand-600 cursor-pointer select-none"
              >
                <input
                  type="radio"
                  name="experienceLevel"
                  checked={experienceLevel === exp.value}
                  onChange={() => {
                    const newVal = experienceLevel === exp.value ? '' : exp.value;
                    setExperienceLevel(newVal);
                    applyFilters({ experienceLevel: newVal });
                  }}
                  className="rounded border-input text-brand-600 focus:ring-brand-500 h-4 w-4"
                />
                <span>{exp.label}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Date Posted */}
        <div className="space-y-2">
          <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Date Posted
          </label>
          <select
            value={datePosted}
            onChange={(e) => {
              setDatePosted(e.target.value);
              applyFilters({ datePosted: e.target.value });
            }}
            className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
          >
            <option value="">Any Time</option>
            {DATE_POSTED_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}
