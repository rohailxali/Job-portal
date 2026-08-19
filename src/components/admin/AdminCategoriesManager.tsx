'use client';

import React, { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  createCategoryAction,
  updateCategoryAction,
  toggleCategoryStatusAction,
} from '@/server/actions/admin';
import {
  Plus,
  Pencil,
  Eye,
  EyeOff,
  Check,
  X,
  Briefcase,
  AlertCircle,
} from 'lucide-react';

interface Category {
  id: string;
  name: string;
  slug: string;
  icon: string | null;
  isActive: boolean;
  _count: { jobs: number };
}

interface AdminCategoriesManagerProps {
  categories: Category[];
}

export function AdminCategoriesManager({ categories }: AdminCategoriesManagerProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  // Create state
  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState('');
  const [newIcon, setNewIcon] = useState('');
  const [createError, setCreateError] = useState('');

  // Edit state
  const [editId, setEditId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editIcon, setEditIcon] = useState('');

  const handleCreate = () => {
    if (!newName.trim()) { setCreateError('Category name is required.'); return; }
    setCreateError('');
    startTransition(async () => {
      const res = await createCategoryAction({ name: newName.trim(), icon: newIcon.trim() || undefined });
      if (res.success) {
        setNewName('');
        setNewIcon('');
        setShowCreate(false);
        router.refresh();
      } else {
        setCreateError(res.error || 'Failed to create category');
      }
    });
  };

  const handleUpdate = (id: string) => {
    if (!editName.trim()) return;
    startTransition(async () => {
      await updateCategoryAction(id, { name: editName.trim(), icon: editIcon.trim() || undefined });
      setEditId(null);
      router.refresh();
    });
  };

  const handleToggle = (id: string) => {
    startTransition(async () => {
      await toggleCategoryStatusAction(id);
      router.refresh();
    });
  };

  return (
    <div className="space-y-6">
      {/* Create Category */}
      <div className="rounded-2xl border border-border/80 bg-card p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-base text-foreground">Create New Category</h2>
          {!showCreate && (
            <Button
              size="sm"
              onClick={() => setShowCreate(true)}
              className="bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-xl gap-1.5"
            >
              <Plus className="h-4 w-4" />
              Add Category
            </Button>
          )}
        </div>

        {showCreate && (
          <div className="space-y-3">
            {createError && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2">
                <AlertCircle className="h-3.5 w-3.5" />
                {createError}
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Category Name *
                </label>
                <Input
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Retail Operations"
                  onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Icon Emoji (optional)
                </label>
                <Input
                  value={newIcon}
                  onChange={(e) => setNewIcon(e.target.value)}
                  placeholder="e.g. 🛒"
                />
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Button
                onClick={handleCreate}
                disabled={isPending}
                className="bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-xl px-6"
              >
                {isPending ? 'Creating…' : 'Create Category'}
              </Button>
              <Button variant="outline" onClick={() => setShowCreate(false)} className="rounded-xl">
                Cancel
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Categories List */}
      <div className="rounded-2xl border border-border/80 bg-card overflow-hidden shadow-sm divide-y divide-border/60">
        {categories.map((cat) => (
          <div
            key={cat.id}
            className={`p-5 flex flex-col sm:flex-row sm:items-center gap-4 transition-colors ${
              cat.isActive ? 'hover:bg-muted/20' : 'bg-muted/30 opacity-70'
            }`}
          >
            {editId === cat.id ? (
              /* Edit Mode */
              <div className="flex-1 flex items-center gap-3">
                <Input
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="max-w-xs"
                  onKeyDown={(e) => e.key === 'Enter' && handleUpdate(cat.id)}
                />
                <Input
                  value={editIcon}
                  onChange={(e) => setEditIcon(e.target.value)}
                  className="w-20"
                  placeholder="Icon"
                />
                <button
                  onClick={() => handleUpdate(cat.id)}
                  className="p-2 rounded-lg bg-emerald-50 text-emerald-600 hover:bg-emerald-100 border border-emerald-200"
                >
                  <Check className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setEditId(null)}
                  className="p-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 border border-red-200"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ) : (
              /* Display Mode */
              <div className="flex-1 flex items-center gap-3 min-w-0">
                {cat.icon && (
                  <span className="text-2xl" role="img" aria-label={cat.name}>
                    {cat.icon}
                  </span>
                )}
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-foreground">{cat.name}</span>
                    {!cat.isActive && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-100 text-slate-500 border">
                        INACTIVE
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-muted-foreground">
                    /{cat.slug} · {cat._count.jobs} jobs
                  </p>
                </div>
              </div>
            )}

            {editId !== cat.id && (
              <div className="flex items-center gap-2 shrink-0">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => { setEditId(cat.id); setEditName(cat.name); setEditIcon(cat.icon || ''); }}
                  className="text-xs"
                >
                  <Pencil className="h-3.5 w-3.5 mr-1" />
                  Edit
                </Button>

                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleToggle(cat.id)}
                  disabled={isPending}
                  className={`text-xs ${
                    cat.isActive ? 'text-amber-600 hover:bg-amber-50' : 'text-emerald-600 hover:bg-emerald-50'
                  }`}
                >
                  {cat.isActive ? (
                    <><EyeOff className="h-3.5 w-3.5 mr-1" />Deactivate</>
                  ) : (
                    <><Eye className="h-3.5 w-3.5 mr-1" />Activate</>
                  )}
                </Button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
