import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2',
  {
    variants: {
      variant: {
        default:
          'border-transparent bg-primary text-primary-foreground shadow',
        secondary:
          'border-transparent bg-secondary text-secondary-foreground hover:bg-secondary/80',
        destructive:
          'border-transparent bg-destructive text-destructive-foreground shadow',
        outline: 'text-foreground border border-border',
        // Status Variants
        applied: 'bg-blue-50 text-blue-700 border border-blue-200/80',
        reviewing: 'bg-amber-50 text-amber-800 border border-amber-200/80',
        shortlisted: 'bg-purple-50 text-purple-700 border border-purple-200/80',
        interview: 'bg-cyan-50 text-cyan-800 border border-cyan-200/80',
        offered: 'bg-emerald-50 text-emerald-800 border border-emerald-200/80',
        hired: 'bg-green-50 text-green-800 border border-green-200/80',
        rejected: 'bg-red-50 text-red-700 border border-red-200/80',
        withdrawn: 'bg-slate-100 text-slate-600 border border-slate-200/80',
        // Job Status
        published: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
        draft: 'bg-slate-100 text-slate-700 border border-slate-200',
        paused: 'bg-amber-50 text-amber-700 border border-amber-200',
        closed: 'bg-red-50 text-red-700 border border-red-200',
        archived: 'bg-gray-100 text-gray-500 border border-gray-200',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
