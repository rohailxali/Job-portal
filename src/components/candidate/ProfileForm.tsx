'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { updateCandidateProfileAction } from '@/server/actions/profile';
import { X, Plus, Check } from 'lucide-react';

interface ProfileFormProps {
  initialData: {
    name: string;
    phone?: string | null;
    headline?: string | null;
    bio?: string | null;
    location?: string | null;
    skills: string[];
  };
}

export function ProfileForm({ initialData }: ProfileFormProps) {
  const [name, setName] = useState(initialData.name || '');
  const [phone, setPhone] = useState(initialData.phone || '');
  const [headline, setHeadline] = useState(initialData.headline || '');
  const [bio, setBio] = useState(initialData.bio || '');
  const [location, setLocation] = useState(initialData.location || '');
  const [skills, setSkills] = useState<string[]>(initialData.skills || []);
  const [newSkill, setNewSkill] = useState('');

  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleAddSkill = (e: React.KeyboardEvent | React.MouseEvent) => {
    if ('key' in e && e.key !== 'Enter') return;
    e.preventDefault();
    const trimmed = newSkill.trim();
    if (trimmed && !skills.includes(trimmed) && skills.length < 30) {
      setSkills([...skills, trimmed]);
      setNewSkill('');
    }
  };

  const handleRemoveSkill = (skillToRemove: string) => {
    setSkills(skills.filter((s) => s !== skillToRemove));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage(null);

    try {
      const res = await updateCandidateProfileAction({
        name,
        phone: phone || undefined,
        headline: headline || undefined,
        bio: bio || undefined,
        location: location || undefined,
        skills,
      });

      if (res.success) {
        setMessage({ type: 'success', text: 'Profile updated successfully!' });
      } else {
        setMessage({ type: 'error', text: res.error || 'Failed to update profile' });
      }
    } catch {
      setMessage({ type: 'error', text: 'An unexpected error occurred' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {message && (
        <div
          className={`p-3.5 rounded-xl text-xs font-medium ${
            message.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
              : 'bg-red-50 text-red-800 border border-red-200'
          }`}
        >
          {message.text}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Full Name
          </label>
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            placeholder="e.g. John Doe"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Phone Number
          </label>
          <Input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+92 300 1234567"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Professional Headline
        </label>
        <Input
          value={headline}
          onChange={(e) => setHeadline(e.target.value)}
          placeholder="e.g. Experienced Retail Store Supervisor & Team Lead"
        />
        <p className="text-[11px] text-muted-foreground">
          A concise summary of your target role and expertise.
        </p>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Location / City
        </label>
        <Input
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder="e.g. Gulberg, Lahore"
        />
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Professional Bio
        </label>
        <Textarea
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          rows={4}
          placeholder="Describe your background, key retail/operations achievements, and career goals..."
        />
      </div>

      {/* Skills Manager */}
      <div className="space-y-2 pt-2 border-t border-border/60">
        <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Core Skills & Competencies ({skills.length}/30)
        </label>

        <div className="flex gap-2">
          <Input
            value={newSkill}
            onChange={(e) => setNewSkill(e.target.value)}
            onKeyDown={handleAddSkill}
            placeholder="Type a skill and press Enter (e.g. POS Operations, Cash Handling)"
          />
          <Button
            type="button"
            onClick={handleAddSkill}
            variant="outline"
            className="shrink-0"
          >
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline ml-1">Add</span>
          </Button>
        </div>

        {/* Skill Chips */}
        <div className="flex flex-wrap gap-2 pt-2">
          {skills.map((skill) => (
            <span
              key={skill}
              className="inline-flex items-center gap-1.5 bg-brand-50 text-brand-700 border border-brand-200/80 px-3 py-1 rounded-lg text-xs font-semibold"
            >
              <span>{skill}</span>
              <button
                type="button"
                onClick={() => handleRemoveSkill(skill)}
                className="text-brand-400 hover:text-brand-700 focus:outline-none"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
          {skills.length === 0 && (
            <p className="text-xs text-muted-foreground italic">
              No skills added yet. Add relevant competencies to improve recruiter matching.
            </p>
          )}
        </div>
      </div>

      <div className="pt-4 flex justify-end">
        <Button
          type="submit"
          isLoading={isLoading}
          className="bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-xl px-6"
        >
          Save Profile Details
        </Button>
      </div>
    </form>
  );
}
