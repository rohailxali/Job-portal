import {
  ApplicationStatus,
  EmploymentType,
  ExperienceLevel,
  JobStatus,
  WorkplaceType,
} from '@prisma/client';

export const APP_NAME = 'Local Solutions Job Portal';
export const APP_DESCRIPTION =
  'Find the right opportunity. Build your next chapter. Local Solutions connects talented professionals with leading employers.';

export const EMPLOYMENT_TYPES = [
  { value: EmploymentType.FULL_TIME, label: 'Full Time' },
  { value: EmploymentType.PART_TIME, label: 'Part Time' },
  { value: EmploymentType.CONTRACT, label: 'Contract' },
  { value: EmploymentType.INTERNSHIP, label: 'Internship' },
  { value: EmploymentType.CASUAL, label: 'Casual' },
  { value: EmploymentType.VOLUNTEER, label: 'Volunteer' },
] as const;

export const WORKPLACE_TYPES = [
  { value: WorkplaceType.ON_SITE, label: 'On-site' },
  { value: WorkplaceType.REMOTE, label: 'Remote' },
  { value: WorkplaceType.HYBRID, label: 'Hybrid' },
] as const;

export const EXPERIENCE_LEVELS = [
  { value: ExperienceLevel.ENTRY, label: 'Entry Level' },
  { value: ExperienceLevel.MID, label: 'Mid Level' },
  { value: ExperienceLevel.SENIOR, label: 'Senior Level' },
  { value: ExperienceLevel.EXECUTIVE, label: 'Executive' },
] as const;

export const APPLICATION_STATUSES = [
  { value: ApplicationStatus.APPLIED, label: 'Applied', color: 'blue' },
  { value: ApplicationStatus.REVIEWING, label: 'Under Review', color: 'amber' },
  { value: ApplicationStatus.SHORTLISTED, label: 'Shortlisted', color: 'purple' },
  { value: ApplicationStatus.INTERVIEW, label: 'Interview', color: 'cyan' },
  { value: ApplicationStatus.OFFERED, label: 'Offer Extended', color: 'emerald' },
  { value: ApplicationStatus.HIRED, label: 'Hired', color: 'green' },
  { value: ApplicationStatus.REJECTED, label: 'Not Selected', color: 'red' },
  { value: ApplicationStatus.WITHDRAWN, label: 'Withdrawn', color: 'gray' },
] as const;

export const JOB_STATUSES = [
  { value: JobStatus.DRAFT, label: 'Draft' },
  { value: JobStatus.PUBLISHED, label: 'Published' },
  { value: JobStatus.PAUSED, label: 'Paused' },
  { value: JobStatus.CLOSED, label: 'Closed' },
  { value: JobStatus.ARCHIVED, label: 'Archived' },
] as const;

export const SALARY_PERIODS = [
  { value: 'monthly', label: 'Per Month' },
  { value: 'yearly', label: 'Per Year' },
  { value: 'hourly', label: 'Per Hour' },
] as const;

export const COMPANY_SIZES = [
  { value: '1-10', label: '1–10 employees' },
  { value: '11-50', label: '11–50 employees' },
  { value: '51-200', label: '51–200 employees' },
  { value: '201-500', label: '201–500 employees' },
  { value: '501-1000', label: '501–1,000 employees' },
  { value: '1000+', label: '1,000+ employees' },
] as const;

export const PAGINATION_PAGE_SIZE = 12;
export const ADMIN_PAGE_SIZE = 20;

export const MAX_FILE_SIZE_MB = 5;
export const ALLOWED_RESUME_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
];
export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export const PAKISTAN_CITIES = [
  'Karachi',
  'Lahore',
  'Islamabad',
  'Rawalpindi',
  'Faisalabad',
  'Multan',
  'Peshawar',
  'Quetta',
  'Sialkot',
  'Gujranwala',
  'Hyderabad',
  'Bahawalpur',
  'Sargodha',
  'Sukkur',
  'Larkana',
  'Remote',
  'Anywhere in Pakistan',
] as const;

export const DATE_POSTED_OPTIONS = [
  { value: '1', label: 'Last 24 hours' },
  { value: '7', label: 'Last 7 days' },
  { value: '30', label: 'Last 30 days' },
  { value: '90', label: 'Last 3 months' },
] as const;

export const FEATURED_CATEGORY_ICONS: Record<string, string> = {
  retail: '🛍️',
  sales: '📊',
  administration: '📋',
  warehouse: '🏭',
  'customer-service': '🎧',
  management: '👔',
  'food-beverage': '🍽️',
  security: '🔒',
  delivery: '🚚',
  technology: '💻',
  finance: '💰',
  healthcare: '🏥',
  education: '📚',
  marketing: '📣',
  other: '💼',
};
