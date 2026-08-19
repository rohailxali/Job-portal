'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { addEducationAction, deleteEducationAction } from '@/server/actions/profile';
import { GraduationCap, Plus, Trash2, Calendar } from 'lucide-react';
import { formatDate } from '@/lib/utils';

interface EducationItem {
  id: string;
  degree: string;
  institution: string;
  fieldOfStudy?: string | null;
  startDate: Date | string;
  endDate?: Date | string | null;
  isCurrent: boolean;
  grade?: string | null;
}

interface EducationSectionProps {
  educations: EducationItem[];
}

export function EducationSection({ educations }: EducationSectionProps) {
  const [open, setOpen] = useState(false);
  const [degree, setDegree] = useState('');
  const [institution, setInstitution] = useState('');
  const [fieldOfStudy, setFieldOfStudy] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [isCurrent, setIsCurrent] = useState(false);
  const [grade, setGrade] = useState('');

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const res = await addEducationAction({
        degree,
        institution,
        fieldOfStudy: fieldOfStudy || undefined,
        startDate,
        endDate: endDate || undefined,
        isCurrent,
        grade: grade || undefined,
      });

      if (res.success) {
        setOpen(false);
        setDegree('');
        setInstitution('');
        setFieldOfStudy('');
        setStartDate('');
        setEndDate('');
        setIsCurrent(false);
        setGrade('');
      } else {
        setError(res.error || 'Failed to add education');
      }
    } catch {
      setError('An unexpected error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this education entry?')) return;
    await deleteEducationAction(id);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-bold text-base text-foreground">Education & Qualifications</h3>
          <p className="text-xs text-muted-foreground">
            Degrees, intermediate certificates, diplomas, or vocational training
          </p>
        </div>

        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm" variant="outline" className="gap-1.5 rounded-xl">
              <Plus className="h-4 w-4" />
              <span>Add Education</span>
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Add Education Record</DialogTitle>
            </DialogHeader>

            <form onSubmit={handleAdd} className="space-y-4 pt-2">
              {error && (
                <div className="p-3 rounded-lg bg-red-50 text-red-700 text-xs font-medium border border-red-200">
                  {error}
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Degree / Certificate
                </label>
                <Input
                  required
                  value={degree}
                  onChange={(e) => setDegree(e.target.value)}
                  placeholder="e.g. Bachelor of Commerce (B.Com) or Intermediate"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  School / College / University
                </label>
                <Input
                  required
                  value={institution}
                  onChange={(e) => setInstitution(e.target.value)}
                  placeholder="e.g. University of the Punjab"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Field of Study (Optional)
                </label>
                <Input
                  value={fieldOfStudy}
                  onChange={(e) => setFieldOfStudy(e.target.value)}
                  placeholder="e.g. Commerce / Accounting"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Start Date
                  </label>
                  <Input
                    type="date"
                    required
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    End Date
                  </label>
                  <Input
                    type="date"
                    disabled={isCurrent}
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 text-xs font-medium text-foreground cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={isCurrent}
                  onChange={(e) => setIsCurrent(e.target.checked)}
                  className="rounded border-input text-brand-600 focus:ring-brand-500 h-4 w-4"
                />
                <span>Currently studying here</span>
              </label>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Grade / CGPA (Optional)
                </label>
                <Input
                  value={grade}
                  onChange={(e) => setGrade(e.target.value)}
                  placeholder="e.g. 3.5 CGPA or Grade A"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
                  Cancel
                </Button>
                <Button
                  type="submit"
                  isLoading={isLoading}
                  className="bg-brand-600 hover:bg-brand-700 text-white font-semibold rounded-xl"
                >
                  Save Record
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {educations.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border/80 p-8 text-center bg-card/40">
          <GraduationCap className="h-8 w-8 text-muted-foreground mx-auto mb-2 opacity-50" />
          <p className="text-xs text-muted-foreground">
            No education records added yet. Add your academic background.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {educations.map((edu) => (
            <div
              key={edu.id}
              className="rounded-xl border border-border/80 bg-card p-4 shadow-xs flex items-start justify-between gap-4"
            >
              <div className="space-y-1">
                <h4 className="font-bold text-sm text-foreground">{edu.degree}</h4>
                <p className="text-xs font-medium text-brand-600">
                  {edu.institution} {edu.fieldOfStudy ? `• ${edu.fieldOfStudy}` : ''}
                </p>

                <div className="flex items-center gap-3 text-[11px] text-muted-foreground pt-1">
                  <div className="flex items-center gap-1">
                    <Calendar className="h-3 w-3" />
                    <span>
                      {formatDate(edu.startDate)} – {edu.isCurrent ? 'Present' : edu.endDate ? formatDate(edu.endDate) : ''}
                    </span>
                  </div>

                  {edu.grade && (
                    <span className="bg-slate-100 px-2 py-0.5 rounded text-slate-600 font-medium">
                      {edu.grade}
                    </span>
                  )}
                </div>
              </div>

              <button
                onClick={() => handleDelete(edu.id)}
                className="text-muted-foreground hover:text-destructive p-1 rounded transition-colors"
                title="Delete entry"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
