'use client';

import React, { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { updateResumeUrlAction } from '@/server/actions/profile';
import { FileText, Upload, CheckCircle2, AlertCircle, Trash2, Download } from 'lucide-react';
import { MAX_FILE_SIZE_MB } from '@/lib/constants';

interface ResumeUploadProps {
  initialResumeUrl?: string | null;
  initialResumeFileName?: string | null;
}

export function ResumeUpload({ initialResumeUrl, initialResumeFileName }: ResumeUploadProps) {
  const [resumeUrl, setResumeUrl] = useState(initialResumeUrl || '');
  const [fileName, setFileName] = useState(initialResumeFileName || '');
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError('');
    setSuccess(false);

    // Validate client-side size
    if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
      setError(`File size exceeds ${MAX_FILE_SIZE_MB}MB limit.`);
      return;
    }

    const formData = new FormData();
    formData.append('file', file);
    formData.append('type', 'resume');

    setIsUploading(true);

    try {
      const uploadRes = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await uploadRes.json();
      if (!uploadRes.ok) {
        setError(data.error || 'Failed to upload file');
        setIsUploading(false);
        return;
      }

      // Save URL to candidate profile in database
      const saveRes = await updateResumeUrlAction(data.url, data.fileName || file.name);
      if (saveRes.success) {
        setResumeUrl(data.url);
        setFileName(data.fileName || file.name);
        setSuccess(true);
      } else {
        setError(saveRes.error || 'Failed to link resume');
      }
    } catch {
      setError('An error occurred during upload');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleRemoveResume = async () => {
    if (!confirm('Are you sure you want to remove your resume?')) return;
    await updateResumeUrlAction('', '');
    setResumeUrl('');
    setFileName('');
    setSuccess(false);
  };

  return (
    <div className="space-y-4">
      <div>
        <h3 className="font-bold text-base text-foreground">Resume Document</h3>
        <p className="text-xs text-muted-foreground">
          Upload your CV (PDF or Word document, max 5MB) for easy 1-click job applications
        </p>
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-red-50 text-red-700 text-xs font-medium border border-red-200 flex items-center gap-2">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="p-3 rounded-lg bg-emerald-50 text-emerald-800 text-xs font-medium border border-emerald-200 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          <span>Resume updated successfully!</span>
        </div>
      )}

      {resumeUrl ? (
        <div className="rounded-2xl border border-brand-200/80 bg-brand-50/50 p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-brand-600 text-white flex items-center justify-center shrink-0 shadow-xs">
              <FileText className="h-5 w-5" />
            </div>
            <div>
              <p className="font-bold text-sm text-foreground truncate max-w-xs">
                {fileName || 'Your Resume File'}
              </p>
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700">
                <CheckCircle2 className="h-3 w-3" />
                <span>Ready for 1-click applications</span>
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <a
              href={resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-lg border border-brand-300 bg-white text-brand-700 hover:bg-brand-50 transition-colors"
            >
              <Download className="h-3.5 w-3.5" />
              <span>View</span>
            </a>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
              isLoading={isUploading}
              className="rounded-lg text-xs"
            >
              Replace
            </Button>

            <button
              type="button"
              onClick={handleRemoveResume}
              className="text-muted-foreground hover:text-destructive p-1.5 rounded-lg transition-colors"
              title="Delete resume"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>
      ) : (
        <div
          onClick={() => fileInputRef.current?.click()}
          className="border-2 border-dashed border-border/80 rounded-2xl p-8 text-center bg-card hover:border-brand-400 hover:bg-brand-50/30 cursor-pointer transition-all space-y-3"
        >
          <div className="h-12 w-12 rounded-2xl bg-brand-50 text-brand-600 flex items-center justify-center mx-auto shadow-xs">
            <Upload className="h-6 w-6" />
          </div>

          <div className="space-y-1">
            <p className="font-bold text-sm text-foreground">
              {isUploading ? 'Uploading file...' : 'Click to browse and upload your resume'}
            </p>
            <p className="text-xs text-muted-foreground">
              Supports PDF, DOCX, DOC files up to 5MB
            </p>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            isLoading={isUploading}
            className="rounded-xl font-semibold text-xs"
          >
            Select File from Device
          </Button>
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,.doc,.docx"
        onChange={handleFileChange}
        className="hidden"
      />
    </div>
  );
}
