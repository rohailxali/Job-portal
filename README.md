# Local Solutions — Smart Job Portal

A complete, production-grade recruitment platform built for **Local Solutions**, designed to streamline the hiring process for cashiers, logistics staff, retail supervisors, and commercial roles across Pakistan.

## Features & Architecture

Built with modern web technologies focused on performance, accessibility, and high conversion rates:

### 1. Technology Stack
- **Framework:** [Next.js 14](https://nextjs.org/) (App Router, Server Actions, React Server Components)
- **Language:** [TypeScript](https://www.typescriptlang.org/) (Strict mode)
- **Styling:** [Tailwind CSS](https://tailwindcss.com/) with custom design tokens and Radix UI primitives
- **Database:** PostgreSQL via [Prisma ORM](https://www.prisma.io/)
- **Authentication:** [NextAuth.js v5 (Auth.js)](https://authjs.dev/) with credential-based login and Role-Based Access Control (RBAC)
- **Validation:** [Zod](https://zod.dev/) (End-to-end type safety for forms and APIs)
- **Icons:** [Lucide React](https://lucide.dev/)
- **File Uploads:** Ready for [Vercel Blob](https://vercel.com/docs/storage/vercel-blob) with automatic local Base64 fallback for development

### 2. Role-Based Portals

The application implements three distinct access levels and dashboards:

#### Candidate Portal (`/candidate/*`)
- **Profile Builder:** Resume upload, work experience, education, and skills tagging.
- **Application Tracking:** Real-time timeline view of job application progress (Applied → Reviewing → Shortlisted → Interview → Hired).
- **Saved Jobs:** Bookmark listings for later application.
- **5-Step Application Wizard:** Contextual resume selection, dynamic cover letter generation, and duplicate-prevention constraints.

#### Employer Portal (`/employer/*`)
- **Dashboard:** Key performance indicators (Active Jobs, Candidates, Conversion Rates).
- **Job Management:** Post, edit, pause, and close listings with rich text capabilities.
- **Applicant Pipeline:** Kanban-style status management for reviewing candidates, updating statuses, and adding internal recruiter notes.
- **Verified Company Profile:** Enhance employer brand with a verified trust badge.

#### Admin Control Centre (`/admin/*`)
- **Platform Analytics:** Real-time monitoring of user activity and system health.
- **User Management:** Audit, suspend, and activate accounts across the platform.
- **Job Moderation:** Approve, reject, or archive new job listings to ensure quality control.
- **Taxonomy Management:** Add and toggle job categories.
- **Audit Log:** Comprehensive tracking of all critical system actions.

## Local Development Setup

1. **Clone & Install**
   ```bash
   npm install
   ```

2. **Database Configuration**
   - Copy `.env.example` to `.env.local`
   - Set `DATABASE_URL` to your local PostgreSQL connection string. (For quick local testing without PostgreSQL, you can change the provider in `prisma/schema.prisma` to `sqlite` and run `npx prisma migrate dev`).

3. **Initialize Database**
   ```bash
   npx prisma generate
   npx prisma db push
   
   # Note: For seeding, add `"prisma": { "seed": "ts-node prisma/seed.ts" }` to package.json
   # and run `npx prisma db seed`
   ```

4. **Run Development Server**
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000`. You can use the quick login buttons on the `/login` page to test the different roles immediately.

## Vercel Deployment Guide

This application is architected to deploy seamlessly on Vercel.

1. **Push to GitHub / GitLab**
   Ensure your code is pushed to a repository.

2. **Connect to Vercel**
   Import the project into Vercel. Vercel will automatically detect the Next.js framework.

3. **Provision Vercel Postgres (Optional)**
   In the Vercel dashboard, go to the **Storage** tab and create a new **Postgres** database. Vercel will automatically populate the necessary `POSTGRES_*` environment variables.

4. **Set Environment Variables**
   Ensure the following are set in your Vercel Project Settings:
   - `DATABASE_URL`: Your PostgreSQL connection string.
   - `AUTH_SECRET`: Generate a random string (`openssl rand -base64 32`).
   - `BLOB_READ_WRITE_TOKEN`: (Optional) If you provision Vercel Blob for file uploads.

5. **Set Build Command**
   Override the build command to ensure Prisma generates the client correctly:
   ```bash
   npx prisma generate && next build
   ```

6. **Deploy**
   Click Deploy! The edge middleware, server components, and database queries are fully compatible with Vercel's serverless infrastructure.

## Project Structure Highlights

- `src/app`: Next.js App Router endpoints, grouped by route groups (`(public)`, `(candidate)`, `(employer)`, `(admin)`).
- `src/components`: UI components organized by domain (`ui/`, `shared/`, `candidate/`, `employer/`, `admin/`).
- `src/server/actions`: Server Actions for all mutations (creates, updates, deletes).
- `src/server/queries`: Centralized Server Components data fetching layer.
- `src/lib`: Utilities, NextAuth configuration, Zod schemas, constants, and Prisma client instantiation.
- `prisma/`: Database schema and seed script.

---
*Developed for Local Solutions.*
