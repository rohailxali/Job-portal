import { z } from 'zod';

// ─── Auth Schemas ─────────────────────────────────────────────

export const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const registerCandidateSchema = z
  .object({
    name: z.string().min(2, 'Name must be at least 2 characters').max(100),
    email: z.string().email('Please enter a valid email address'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
      .regex(/[0-9]/, 'Password must contain at least one number'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export const registerEmployerSchema = z
  .object({
    name: z.string().min(2, 'Your name must be at least 2 characters').max(100),
    email: z.string().email('Please enter a valid email address'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
      .regex(/[0-9]/, 'Password must contain at least one number'),
    confirmPassword: z.string(),
    companyName: z.string().min(2, 'Company name is required').max(200),
    companyWebsite: z.string().url('Please enter a valid URL').optional().or(z.literal('')),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

// ─── Profile Schemas ──────────────────────────────────────────

export const candidateProfileSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(100),
  phone: z.string().optional(),
  headline: z.string().max(150, 'Headline must be under 150 characters').optional(),
  bio: z.string().max(2000, 'Bio must be under 2000 characters').optional(),
  location: z.string().max(100).optional(),
  skills: z.array(z.string()).max(30, 'Maximum 30 skills allowed'),
});

export const experienceSchema = z.object({
  jobTitle: z.string().min(1, 'Job title is required').max(100),
  company: z.string().min(1, 'Company is required').max(200),
  location: z.string().optional(),
  startDate: z.string().min(1, 'Start date is required'),
  endDate: z.string().optional(),
  isCurrent: z.boolean().default(false),
  description: z.string().max(1000).optional(),
});

export const educationSchema = z.object({
  degree: z.string().min(1, 'Degree is required').max(100),
  institution: z.string().min(1, 'Institution is required').max(200),
  fieldOfStudy: z.string().optional(),
  startDate: z.string().min(1, 'Start date is required'),
  endDate: z.string().optional(),
  isCurrent: z.boolean().default(false),
  grade: z.string().optional(),
});

export const employerProfileSchema = z.object({
  companyName: z.string().min(2).max(200),
  tagline: z.string().max(200).optional(),
  description: z.string().max(3000).optional(),
  industry: z.string().optional(),
  companySize: z.string().optional(),
  location: z.string().max(100).optional(),
  website: z.string().url().optional().or(z.literal('')),
  linkedIn: z.string().url().optional().or(z.literal('')),
  twitter: z.string().optional(),
});

// ─── Job Schemas ──────────────────────────────────────────────

export const jobSchema = z.object({
  title: z.string().min(3, 'Job title must be at least 3 characters').max(200),
  categoryId: z.string().min(1, 'Please select a category'),
  location: z.string().min(1, 'Location is required').max(200),
  employmentType: z.enum(['FULL_TIME', 'PART_TIME', 'CONTRACT', 'INTERNSHIP', 'CASUAL', 'VOLUNTEER']),
  workplaceType: z.enum(['ON_SITE', 'REMOTE', 'HYBRID']),
  experienceLevel: z.enum(['ENTRY', 'MID', 'SENIOR', 'EXECUTIVE']),
  description: z.string().min(100, 'Description must be at least 100 characters').max(10000),
  responsibilities: z.array(z.string().min(1)).max(20),
  qualifications: z.array(z.string().min(1)).max(20),
  skills: z.array(z.string()).max(20),
  benefits: z.array(z.string()).max(20),
  salaryMin: z.number().int().positive().optional().nullable(),
  salaryMax: z.number().int().positive().optional().nullable(),
  salaryVisible: z.boolean().default(true),
  salaryCurrency: z.string().default('PKR'),
  salaryPeriod: z.string().default('monthly'),
  closingDate: z.string().optional().nullable(),
});

export type JobFormData = z.infer<typeof jobSchema>;

// ─── Application Schema ───────────────────────────────────────

export const applicationSchema = z.object({
  jobId: z.string().min(1),
  coverLetter: z.string().max(3000).optional(),
  useProfileResume: z.boolean().default(true),
});

// ─── Admin Schemas ────────────────────────────────────────────

export const categorySchema = z.object({
  name: z.string().min(2, 'Category name must be at least 2 characters').max(100),
  icon: z.string().optional(),
});

export const userStatusSchema = z.object({
  userId: z.string(),
  status: z.enum(['ACTIVE', 'SUSPENDED']),
});

export const jobModerationSchema = z.object({
  jobId: z.string(),
  action: z.enum(['APPROVE', 'REJECT', 'REMOVE']),
  reason: z.string().optional(),
});

// ─── Search/Filter Schemas ────────────────────────────────────

export const jobSearchSchema = z.object({
  query: z.string().optional(),
  location: z.string().optional(),
  categoryId: z.string().optional(),
  employmentType: z.string().optional(),
  workplaceType: z.string().optional(),
  experienceLevel: z.string().optional(),
  salaryMin: z.string().optional(),
  datePosted: z.string().optional(),
  sort: z.enum(['newest', 'oldest', 'salary_high', 'salary_low']).optional(),
  page: z.string().optional(),
});

export type LoginData = z.infer<typeof loginSchema>;
export type RegisterCandidateData = z.infer<typeof registerCandidateSchema>;
export type RegisterEmployerData = z.infer<typeof registerEmployerSchema>;
export type CandidateProfileData = z.infer<typeof candidateProfileSchema>;
export type EmployerProfileData = z.infer<typeof employerProfileSchema>;
export type ExperienceData = z.infer<typeof experienceSchema>;
export type EducationData = z.infer<typeof educationSchema>;
export type CategoryData = z.infer<typeof categorySchema>;
