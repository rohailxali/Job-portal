import React from 'react';
import Link from 'next/link';
import {
  Search,
  MapPin,
  Briefcase,
  ArrowRight,
  ShieldCheck,
  Zap,
  LineChart,
  Users,
  CheckCircle2,
  Building2,
  ChevronRight,
  Star,
  Sparkles,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { JobCard } from '@/components/shared/JobCard';
import { getFeaturedJobs, getCategories } from '@/server/queries/jobs';
import { auth } from '@/lib/auth';

export const revalidate = 60; // Revalidate public landing every minute

export default async function LandingPage() {
  const session = await auth();
  const [featuredJobs, categories] = await Promise.all([
    getFeaturedJobs(6),
    getCategories(),
  ]);

  const isCandidate = session?.user?.role === 'CANDIDATE';

  return (
    <div className="flex flex-col">
      {/* ─────────────────────────────────────────────────────────────
          1. HERO SECTION
          ───────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-gradient-to-b from-brand-50/60 via-background to-background pt-12 pb-20 md:pt-20 md:pb-28 border-b border-border/40">
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(to_right,#e2e8f0_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f0_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-40" />

        <div className="page-container">
          <div className="max-w-3xl mx-auto text-center space-y-5">
            {/* Top pill badge */}
            <div className="inline-flex items-center gap-2 rounded-full border border-brand-200/80 bg-brand-50 px-3.5 py-1 text-xs font-semibold text-brand-700 shadow-xs">
              <Sparkles className="h-3.5 w-3.5 text-brand-600" />
              <span>Smart Recruitment for Local Solutions & Commercial Employers</span>
            </div>

            {/* Main Headline */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-foreground text-balance leading-[1.1]">
              Find the right opportunity.{' '}
              <span className="gradient-text">Build your next chapter.</span>
            </h1>

            {/* Supporting description */}
            <p className="text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              Explore verified roles in retail supervision, inventory, cash handling, customer care, and logistics across Pakistan with transparent salaries and live tracking.
            </p>

            {/* Direct Hero Search Bar */}
            <div className="pt-3 max-w-2xl mx-auto">
              <form
                action="/jobs"
                method="GET"
                className="flex flex-col sm:flex-row items-center gap-2 p-2 rounded-2xl bg-card border border-border/90 shadow-elevated"
              >
                <div className="relative flex-1 w-full">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <input
                    type="text"
                    name="query"
                    placeholder="Job title, keyword (e.g. Supervisor, Cashier)..."
                    className="w-full pl-10 pr-3 py-2.5 rounded-xl text-sm bg-transparent border-0 focus:outline-none focus:ring-0 placeholder:text-muted-foreground"
                  />
                </div>

                <div className="hidden sm:block h-6 w-px bg-border shrink-0" />

                <div className="relative w-full sm:w-48">
                  <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <input
                    type="text"
                    name="location"
                    placeholder="City (e.g. Lahore)..."
                    className="w-full pl-10 pr-3 py-2.5 rounded-xl text-sm bg-transparent border-0 focus:outline-none focus:ring-0 placeholder:text-muted-foreground"
                  />
                </div>

                <Button
                  type="submit"
                  size="lg"
                  className="w-full sm:w-auto bg-brand-600 hover:bg-brand-700 text-white rounded-xl px-6 font-semibold shadow-md shadow-brand-600/20"
                >
                  Search Jobs
                </Button>
              </form>

              {/* Quick trending tags */}
              <div className="mt-3 flex items-center justify-center gap-2 flex-wrap text-xs text-muted-foreground">
                <span className="font-medium text-foreground">Popular:</span>
                {['Store Supervisor', 'Cashier', 'Inventory Control', 'Sales Associate', 'Customer Care'].map((tag) => (
                  <Link
                    key={tag}
                    href={`/jobs?query=${encodeURIComponent(tag)}`}
                    className="bg-background/80 hover:bg-brand-50 hover:text-brand-700 px-2.5 py-1 rounded-md border border-border/60 transition-colors"
                  >
                    {tag}
                  </Link>
                ))}
              </div>
            </div>

            {/* Action buttons if not searched */}
            <div className="pt-4 flex flex-wrap items-center justify-center gap-3">
              <Link href="/jobs">
                <Button size="lg" className="bg-brand-600 hover:bg-brand-700 text-white rounded-xl px-6 font-semibold">
                  Browse All Openings
                </Button>
              </Link>
              {!session && (
                <Link href="/register">
                  <Button variant="outline" size="lg" className="rounded-xl px-6 font-semibold">
                    Create Free Profile
                  </Button>
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────
          2. FEATURED CATEGORIES
          ───────────────────────────────────────────────────────── */}
      <section className="section-padding bg-background">
        <div className="page-container space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-1">
              <span className="text-xs font-semibold uppercase tracking-wider text-brand-600">
                Explore Sectors
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
                Featured Job Categories
              </h2>
            </div>
            <Link
              href="/jobs"
              className="text-xs font-semibold text-brand-600 hover:text-brand-700 flex items-center gap-1 group"
            >
              <span>Explore all categories</span>
              <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {categories.slice(0, 10).map((category) => (
              <Link
                key={category.id}
                href={`/jobs?categoryId=${category.id}`}
                className="group rounded-2xl border border-border/80 bg-card p-5 shadow-xs transition-all duration-200 hover:border-brand-300 hover:shadow-card-hover hover:-translate-y-0.5"
              >
                <div className="text-3xl mb-3 group-hover:scale-110 transition-transform origin-left">
                  {category.icon || '💼'}
                </div>
                <h3 className="font-semibold text-sm text-foreground group-hover:text-brand-600 transition-colors line-clamp-1">
                  {category.name}
                </h3>
                <p className="text-xs text-muted-foreground mt-1">
                  {category._count?.jobs ?? 0} active openings
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────
          3. FEATURED JOBS
          ───────────────────────────────────────────────────────── */}
      <section className="section-padding bg-slate-50/70 border-y border-border/60">
        <div className="page-container space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-1">
              <span className="text-xs font-semibold uppercase tracking-wider text-brand-600">
                Fresh Opportunities
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
                Verified Job Openings
              </h2>
            </div>
            <Link href="/jobs">
              <Button variant="outline" size="sm" className="gap-1.5 rounded-lg">
                <span>View all {featuredJobs.length}+ positions</span>
                <ChevronRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {featuredJobs.map((job) => (
              <JobCard
                key={job.id}
                job={{
                  id: job.id,
                  title: job.title,
                  slug: job.slug,
                  description: job.description,
                  location: job.location,
                  employmentType: job.employmentType,
                  workplaceType: job.workplaceType,
                  experienceLevel: job.experienceLevel,
                  salaryMin: job.salaryMin,
                  salaryMax: job.salaryMax,
                  salaryVisible: job.salaryVisible,
                  salaryCurrency: job.salaryCurrency,
                  salaryPeriod: job.salaryPeriod,
                  skills: job.skills,
                  publishedAt: job.publishedAt,
                  employer: job.employer,
                  category: job.category,
                }}
                isCandidate={isCandidate}
              />
            ))}
          </div>
        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────
          4. WHY LOCAL SOLUTIONS?
          ───────────────────────────────────────────────────────── */}
      <section className="section-padding bg-background">
        <div className="page-container space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-brand-600">
              Built For Real Operations
            </span>
            <h2 className="text-3xl font-bold tracking-tight text-foreground">
              Why Local Solutions?
            </h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              We eliminate guesswork from commercial recruitment by providing transparent hiring pipelines and verified positions.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="rounded-2xl border border-border/80 bg-card p-6 shadow-xs space-y-3">
              <div className="h-12 w-12 rounded-xl bg-brand-50 text-brand-600 border border-brand-100 flex items-center justify-center">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <h3 className="font-semibold text-base text-foreground">Verified Employers</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Every employer is screened and validated to ensure legitimate employment contracts and prompt salary processing.
              </p>
            </div>

            <div className="rounded-2xl border border-border/80 bg-card p-6 shadow-xs space-y-3">
              <div className="h-12 w-12 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100 flex items-center justify-center">
                <Zap className="h-6 w-6" />
              </div>
              <h3 className="font-semibold text-base text-foreground">Direct Apply Flow</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                One-click applications with your stored resume or quick step-by-step submission. No third-party redirects.
              </p>
            </div>

            <div className="rounded-2xl border border-border/80 bg-card p-6 shadow-xs space-y-3">
              <div className="h-12 w-12 rounded-xl bg-purple-50 text-purple-600 border border-purple-100 flex items-center justify-center">
                <LineChart className="h-6 w-6" />
              </div>
              <h3 className="font-semibold text-base text-foreground">Live Status Tracking</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Never wonder about your resume status. Receive real-time milestones: Reviewing, Shortlisted, Interview, or Offered.
              </p>
            </div>

            <div className="rounded-2xl border border-border/80 bg-card p-6 shadow-xs space-y-3">
              <div className="h-12 w-12 rounded-xl bg-cyan-50 text-cyan-600 border border-cyan-100 flex items-center justify-center">
                <Building2 className="h-6 w-6" />
              </div>
              <h3 className="font-semibold text-base text-foreground">Structured Role Profiles</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Clear responsibilities, verified salary brackets, and exact shift locations tailored for store and logistics staff.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────
          5. HOW IT WORKS
          ───────────────────────────────────────────────────────── */}
      <section className="section-padding bg-slate-900 text-white">
        <div className="page-container space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-brand-400">
              Simple 3-Step Process
            </span>
            <h2 className="text-3xl font-bold tracking-tight">
              How Local Solutions Works
            </h2>
            <p className="text-sm text-slate-400">
              Fast, intuitive onboarding for candidates and hiring managers.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
            <div className="space-y-4 text-center md:text-left">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-600/30 border border-brand-500/40 text-brand-400 font-bold text-lg">
                1
              </div>
              <h3 className="font-semibold text-lg text-white">Create Your Profile</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Set up your candidate account, add your retail or operational experience, upload your resume, and tag your core skills.
              </p>
            </div>

            <div className="space-y-4 text-center md:text-left">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-600/30 border border-brand-500/40 text-brand-400 font-bold text-lg">
                2
              </div>
              <h3 className="font-semibold text-lg text-white">Discover & Apply</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Search openings by city, category, or salary. Review detailed role expectations and apply directly with custom cover notes.
              </p>
            </div>

            <div className="space-y-4 text-center md:text-left">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-600/30 border border-brand-500/40 text-brand-400 font-bold text-lg">
                3
              </div>
              <h3 className="font-semibold text-lg text-white">Interview & Get Hired</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Receive direct feedback from hiring managers, attend scheduled interviews, and review official job offers on your dashboard.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────
          6. EMPLOYER CTA
          ───────────────────────────────────────────────────────── */}
      <section className="section-padding bg-background">
        <div className="page-container">
          <div className="rounded-3xl border border-border/80 bg-gradient-to-r from-brand-600 to-brand-800 p-8 sm:p-12 text-white shadow-elevated flex flex-col lg:flex-row items-center justify-between gap-8">
            <div className="space-y-3 max-w-xl text-center lg:text-left">
              <span className="inline-block px-3 py-1 rounded-full bg-white/10 text-xs font-semibold uppercase tracking-wider text-brand-100">
                For Employers & Recruiters
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                Hiring staff for retail, warehouse, or customer care?
              </h2>
              <p className="text-sm text-brand-100 leading-relaxed">
                Publish openings in minutes, manage candidate pipelines with automated stage transitions, and build your team faster.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto shrink-0">
              <Link href="/register" className="w-full sm:w-auto">
                <Button
                  size="lg"
                  className="w-full bg-white hover:bg-slate-100 text-brand-700 font-bold rounded-xl px-8 shadow-md"
                >
                  Post a Job Today
                </Button>
              </Link>
              <Link href="/login" className="w-full sm:w-auto">
                <Button
                  variant="outline"
                  size="lg"
                  className="w-full border-white/30 text-white hover:bg-white/10 rounded-xl px-6"
                >
                  Employer Sign In
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
