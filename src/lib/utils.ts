import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { formatDistanceToNow, format } from 'date-fns';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return format(d, 'MMM d, yyyy');
}

export function formatRelativeDate(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return formatDistanceToNow(d, { addSuffix: true });
}

export function formatSalary(min?: number | null, max?: number | null, currency = 'PKR', period = 'monthly'): string {
  if (!min && !max) return 'Salary not disclosed';

  const fmt = (n: number) =>
    new Intl.NumberFormat('en-PK', {
      style: 'currency',
      currency,
      maximumFractionDigits: 0,
    }).format(n);

  const periodLabel = period === 'monthly' ? '/mo' : period === 'yearly' ? '/yr' : '';

  if (min && max) return `${fmt(min)} – ${fmt(max)}${periodLabel}`;
  if (min) return `From ${fmt(min)}${periodLabel}`;
  if (max) return `Up to ${fmt(max)}${periodLabel}`;
  return 'Salary not disclosed';
}

export function generateSlug(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function getInitials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

export function truncate(str: string, length: number): string {
  if (str.length <= length) return str;
  return str.slice(0, length) + '...';
}

export function calculateProfileCompletion(profile: {
  headline?: string | null;
  bio?: string | null;
  location?: string | null;
  resumeUrl?: string | null;
  skills: string[];
  experiences?: unknown[];
  educations?: unknown[];
}): number {
  let score = 0;
  const checks = [
    { value: profile.headline, weight: 20 },
    { value: profile.bio, weight: 15 },
    { value: profile.location, weight: 10 },
    { value: profile.resumeUrl, weight: 25 },
    { value: profile.skills?.length > 0, weight: 15 },
    { value: (profile.experiences?.length ?? 0) > 0, weight: 10 },
    { value: (profile.educations?.length ?? 0) > 0, weight: 5 },
  ];

  for (const check of checks) {
    if (check.value) score += check.weight;
  }

  return Math.min(100, score);
}

export function getEmploymentTypeLabel(type: string): string {
  const labels: Record<string, string> = {
    FULL_TIME: 'Full Time',
    PART_TIME: 'Part Time',
    CONTRACT: 'Contract',
    INTERNSHIP: 'Internship',
    CASUAL: 'Casual',
    VOLUNTEER: 'Volunteer',
  };
  return labels[type] ?? type;
}

export function getWorkplaceTypeLabel(type: string): string {
  const labels: Record<string, string> = {
    ON_SITE: 'On-site',
    REMOTE: 'Remote',
    HYBRID: 'Hybrid',
  };
  return labels[type] ?? type;
}

export function getExperienceLevelLabel(level: string): string {
  const labels: Record<string, string> = {
    ENTRY: 'Entry Level',
    MID: 'Mid Level',
    SENIOR: 'Senior Level',
    EXECUTIVE: 'Executive',
  };
  return labels[level] ?? level;
}

export function getApplicationStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    APPLIED: 'Applied',
    REVIEWING: 'Under Review',
    SHORTLISTED: 'Shortlisted',
    INTERVIEW: 'Interview',
    OFFERED: 'Offer Extended',
    HIRED: 'Hired',
    REJECTED: 'Not Selected',
    WITHDRAWN: 'Withdrawn',
  };
  return labels[status] ?? status;
}

export function buildJobUrl(slug: string): string {
  return `/jobs/${slug}`;
}

export function debounce<T extends (...args: unknown[]) => unknown>(
  func: T,
  wait: number,
): (...args: Parameters<T>) => void {
  let timeout: ReturnType<typeof setTimeout>;
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}
