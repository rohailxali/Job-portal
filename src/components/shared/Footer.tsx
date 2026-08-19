import React from 'react';
import Link from 'next/link';
import { Briefcase, MapPin, Mail, Phone, ExternalLink } from 'lucide-react';

export function Footer() {
  return (
    <footer className="border-t border-border/80 bg-slate-900 text-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          {/* Brand Column */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="h-9 w-9 rounded-xl bg-brand-500 flex items-center justify-center text-white shadow-md shadow-brand-500/20">
                <Briefcase className="h-5 w-5" />
              </div>
              <div className="flex flex-col">
                <span className="font-bold text-lg tracking-tight text-white">
                  Local Solutions
                </span>
                <span className="text-[10px] font-medium text-slate-400 uppercase tracking-wider -mt-0.5">
                  Smart Job Portal
                </span>
              </div>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed max-w-sm">
              Connecting qualified talent with verified local businesses, retail operations, logistics centers, and commercial employers across Pakistan.
            </p>
            <div className="space-y-2 text-xs text-slate-400">
              <div className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 text-brand-400 shrink-0" />
                <span>Lahore, Karachi, Islamabad & Nationwide</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 text-brand-400 shrink-0" />
                <span>support@localsolutions.example.pk</span>
              </div>
            </div>
          </div>

          {/* Job Seekers Links */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-100">
              For Job Seekers
            </h4>
            <ul className="space-y-2 text-sm text-slate-400">
              <li>
                <Link href="/jobs" className="hover:text-white transition-colors">
                  Browse All Jobs
                </Link>
              </li>
              <li>
                <Link href="/jobs?employmentType=FULL_TIME" className="hover:text-white transition-colors">
                  Full-Time Positions
                </Link>
              </li>
              <li>
                <Link href="/jobs?workplaceType=REMOTE" className="hover:text-white transition-colors">
                  Remote Opportunities
                </Link>
              </li>
              <li>
                <Link href="/register" className="hover:text-white transition-colors">
                  Create Candidate Profile
                </Link>
              </li>
              <li>
                <Link href="/candidate/dashboard" className="hover:text-white transition-colors">
                  Application Tracker
                </Link>
              </li>
            </ul>
          </div>

          {/* Employers Links */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-100">
              For Employers
            </h4>
            <ul className="space-y-2 text-sm text-slate-400">
              <li>
                <Link href="/employer/jobs/new" className="hover:text-white transition-colors">
                  Post a Job
                </Link>
              </li>
              <li>
                <Link href="/employer/dashboard" className="hover:text-white transition-colors">
                  Employer Dashboard
                </Link>
              </li>
              <li>
                <Link href="/employer/jobs" className="hover:text-white transition-colors">
                  Applicant Pipeline
                </Link>
              </li>
              <li>
                <Link href="/register" className="hover:text-white transition-colors">
                  Register Company
                </Link>
              </li>
            </ul>
          </div>

          {/* Top Categories */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-100">
              Top Categories
            </h4>
            <ul className="space-y-2 text-sm text-slate-400">
              <li>
                <Link href="/jobs?categoryId=retail" className="hover:text-white transition-colors">
                  Retail & Store Front
                </Link>
              </li>
              <li>
                <Link href="/jobs?categoryId=inventory" className="hover:text-white transition-colors">
                  Inventory & Stock Control
                </Link>
              </li>
              <li>
                <Link href="/jobs?categoryId=management" className="hover:text-white transition-colors">
                  Store Management
                </Link>
              </li>
              <li>
                <Link href="/jobs?categoryId=customer-service" className="hover:text-white transition-colors">
                  Customer Care
                </Link>
              </li>
              <li>
                <Link href="/jobs?categoryId=warehouse" className="hover:text-white transition-colors">
                  Warehouse Logistics
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>© {new Date().getFullYear()} Local Solutions. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <span>Production Deployment Ready</span>
            <span>•</span>
            <span>Role-Based Access Control</span>
            <span>•</span>
            <span>Vercel Optimized</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
