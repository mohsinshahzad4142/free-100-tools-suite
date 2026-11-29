import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, Download, Edit3, Plus, Search, Trash2, Upload, AlertCircle } from 'lucide-react';
import { z } from 'zod';
import type { ToolDefinition } from '@/src/types/tool';
import { copyToClipboard, downloadBlob } from '@/src/utils/formatters';
import { PromptNotice } from '@/src/components/PromptNotice';

const STORAGE_KEY = 'tooldeck_prompt_library_v1';

interface SavedPrompt {
  id: string;
  title: string;
  tag: string;
  content: string;
  updatedAt: string;
}

const PromptSchema = z.array(
  z.object({
    id: z.string().min(1),
    title: z.string().min(1),
    tag: z.string().default('General'),
    content: z.string().min(1),
    updatedAt: z.string().optional(),
  })
);

const DEFAULT_PROMPTS: SavedPrompt[] = [
  {
    id: 'starter-1',
    title: 'TypeScript Code Reviewer',
    tag: 'Coding',
    content: 'Review the TypeScript snippet below for runtime edge cases, type safety gaps, and unnecessary re-renders. Return concise bullet findings.',
    updatedAt: '2026-11-25',
  },
  {
    id: 'starter-2',
    title: 'SEO Meta Description Writer',
    tag: 'SEO',
    content: 'Write 3 meta descriptions (135–155 characters each) for the page summary below. Include an action verb and avoid clickbait.',
    updatedAt: '2026-11-25',
  },
  {
    id: 'starter-3',
    title: 'Executive Weekly Update',
    tag: 'Writing',
    content: 'Summarize these raw bullet notes into a 3-part weekly update: Shipped, In Progress, and Blockers. Keep under 180 words.',
    updatedAt: '2026-11-25',
  },
];

function loadPrompts(): SavedPrompt[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROMPTS;
    const parsed = PromptSchema.safeParse(JSON.parse(raw));
    if (!parsed.success) return DEFAULT_PROMPTS;
    return parsed.data.map((p) => ({ ...p, updatedAt: p.updatedAt || new Date().toISOString().slice(0, 10) }));
  } catch {
    return DEFAULT_PROMPTS;
  }
}

export default function PromptLibraryManagerTool({ tool }: { tool: ToolDefinition }) {
  const [prompts, setPrompts] = useState<SavedPrompt[]>(() => loadPrompts());
  const [search, setSearch] = useState('');
  const [activeTag, setActiveTag] = useState('All');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [tag, setTag] = useState('Coding');
  const [content, setContent] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(prompts));
    } catch {
      // Ignore quota issues silently
    }
  }, [prompts]);

  const tags = useMemo(() => {
    const unique = Array.from(new Set(prompts.map((p) => p.tag.trim() || 'General'))).sort();
    return ['All', ...unique];
  }, [prompts]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return prompts.filter((p) => {
      const matchesTag = activeTag === 'All' || p.tag === activeTag;
      const matchesQuery =
        !q || p.title.toLowerCase().includes(q) || p.content.toLowerCase().includes(q) || p.tag.toLowerCase().includes(q);
      return matchesTag && matchesQuery;
    });
  }, [prompts, search, activeTag]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      setError('Both a prompt title and prompt body are required.');
      return;
    }
    setError(null);
    const today = new Date().toISOString().slice(0, 10);
    if (editingId) {
      setPrompts((prev) =>
        prev.map((p) =>
          p.id === editingId ? { ...p, title: title.trim(), tag: tag.trim() || 'General', content: content.trim(), updatedAt: today } : p
        )
      );
      setEditingId(null);
    } else {
      setPrompts((prev) => [
        { id: `prompt-${Date.now()}`, title: title.trim(), tag: tag.trim() || 'General', content: content.trim(), updatedAt: today },
        ...prev,
      ]);
    }
    setTitle('');
    setContent('');
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = PromptSchema.safeParse(JSON.parse(text));
      if (!parsed.success) {
        setError('Invalid JSON format. Expected an array of { id, title, tag, content } objects.');
        return;
      }
      setError(null);
      const imported = parsed.data.map((p) => ({ ...p, updatedAt: p.updatedAt || new Date().toISOString().slice(0, 10) }));
      setPrompts((prev) => {
        const existingIds = new Set(prev.map((x) => x.id));
        const merged = [...imported.filter((x) => !existingIds.has(x.id)), ...prev];
        return merged;
      });
    } catch {
      setError('Unable to read or parse the selected JSON file.');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-6">
      <PromptNotice message="100% Browser Local Storage: Prompts are stored privately inside your browser's localStorage and can be exported or imported anytime as a portable JSON file." />

      <form onSubmit={handleSave} className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
            {editingId ? 'Edit Saved Prompt' : `Add New Prompt — ${tool.name}`}
          </h3>
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setTitle('');
                setContent('');
                setError(null);
              }}
              className="text-xs text-slate-500 hover:text-slate-900 dark:hover:text-white"
            >
              Cancel Edit
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            type="text"
            value={title}
            onChange={(e) => {
              setError(null);
              setTitle(e.target.value);
            }}
            placeholder="Prompt title (e.g. SQL Query Optimizer)"
            className="sm:col-span-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
          />
          <input
            type="text"
            value={tag}
            onChange={(e) => setTag(e.target.value)}
            placeholder="Tag (e.g. Coding, SEO)"
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
          />
        </div>

        <textarea
          rows={3}
          value={content}
          onChange={(e) => {
            setError(null);
            setContent(e.target.value);
          }}
          placeholder="Paste or write your reusable prompt template..."
          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3 text-sm focus:border-blue-600 focus:outline-none"
        />

        {error && (
          <div role="alert" className="flex items-center gap-2 rounded-lg border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 px-3 py-2 text-xs text-red-700 dark:text-red-300">
            <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs sm:text-sm font-medium text-white hover:bg-blue-700"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            {editingId ? 'Update Prompt' : 'Save to Library'}
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <input ref={fileInputRef} type="file" accept=".json,application/json" onChange={handleImport} className="hidden" />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700"
            >
              <Upload className="w-3.5 h-3.5" aria-hidden="true" />
              Import JSON
            </button>
            <button
              type="button"
              onClick={() =>
                downloadBlob(new Blob([JSON.stringify(prompts, null, 2)], { type: 'application/json;charset=utf-8' }), 'tooldeck-prompt-library.json')
              }
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              Export JSON ({prompts.length})
            </button>
          </div>
        </div>
      </form>

      <div className="flex flex-col sm:flex-row gap-3 justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" aria-hidden="true" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search saved prompts..."
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 py-2 pl-9 pr-3 text-sm focus:border-blue-600 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {tags.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setActiveTag(t)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                activeTag === t
                  ? 'border-blue-600 bg-blue-600 text-white'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-blue-500'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {filtered.length > 0 ? (
        <div className="space-y-3">
          {filtered.map((item) => (
            <div key={item.id} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 p-4 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h4 className="text-sm font-semibold text-slate-900 dark:text-white">{item.title}</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                    {item.tag} · Updated {item.updatedAt}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={async () => {
                      const ok = await copyToClipboard(item.content);
                      if (ok) {
                        setCopiedId(item.id);
                        setTimeout(() => setCopiedId(null), 1500);
                      }
                    }}
                    className="inline-flex items-center gap-1 rounded-md bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700"
                  >
                    {copiedId === item.id ? <Check className="w-3.5 h-3.5" aria-hidden="true" /> : <Copy className="w-3.5 h-3.5" aria-hidden="true" />}
                    {copiedId === item.id ? 'Copied' : 'Copy'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(item.id);
                      setTitle(item.title);
                      setTag(item.tag);
                      setContent(item.content);
                    }}
                    aria-label={`Edit ${item.title}`}
                    className="inline-flex items-center gap-1 rounded-md border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setPrompts((prev) => prev.filter((p) => p.id !== item.id))}
                    aria-label={`Delete ${item.title}`}
                    className="inline-flex items-center gap-1 rounded-md border border-red-200 dark:border-red-900/60 px-2.5 py-1.5 text-xs text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
              <p className="text-xs font-mono leading-relaxed text-slate-700 dark:text-slate-300 whitespace-pre-wrap">
                {item.content}
              </p>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-8 text-center text-xs text-slate-500 dark:text-slate-400">
          No prompts matched your filter. Add a prompt above or clear the search box.
        </div>
      )}
    </div>
  );
}
