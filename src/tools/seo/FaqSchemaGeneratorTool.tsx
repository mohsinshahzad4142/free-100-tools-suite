import { useMemo, useState } from 'react';
import { Check, Copy, Download, Plus, RotateCcw, Trash2, AlertCircle } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import { copyToClipboard, downloadBlob } from '@/src/utils/formatters';

interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export default function FaqSchemaGeneratorTool({ tool }: { tool: ToolDefinition }) {
  const [items, setItems] = useState<FaqItem[]>([
    {
      id: '1',
      question: 'Are files uploaded to your server?',
      answer: 'No. Every tool runs locally inside your browser tab using Web APIs.',
    },
    {
      id: '2',
      question: 'Is this suite free to use?',
      answer: 'Yes. All utilities are free without account registration or watermarks.',
    },
  ]);
  const [wrapScriptTag, setWrapScriptTag] = useState(true);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const schemaOutput = useMemo(() => {
    const valid = items.filter((i) => i.question.trim() && i.answer.trim());
    if (valid.length === 0) return '';
    const payload = {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: valid.map((i) => ({
        '@type': 'Question',
        name: i.question.trim(),
        acceptedAnswer: {
          '@type': 'Answer',
          text: i.answer.trim(),
        },
      })),
    };
    const json = JSON.stringify(payload, null, 2);
    return wrapScriptTag ? `<script type="application/ld+json">\n${json}\n</script>` : json;
  }, [items, wrapScriptTag]);

  const handleCopy = async () => {
    if (!schemaOutput) {
      setError('Add at least one complete Question & Answer pair before copying.');
      return;
    }
    setError(null);
    const ok = await copyToClipboard(schemaOutput);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-slate-600 dark:text-slate-400">
          Add Q&amp;A entries for {tool.name} ({items.filter((i) => i.question.trim() && i.answer.trim()).length} valid)
        </p>
        <div className="flex items-center gap-4">
          <label className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
            <input type="checkbox" checked={wrapScriptTag} onChange={(e) => setWrapScriptTag(e.target.checked)} className="rounded accent-blue-600" />
            Wrap in &lt;script&gt; tag
          </label>
          <button
            type="button"
            onClick={() => setItems((prev) => [...prev, { id: String(Date.now()), question: '', answer: '' }])}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-medium hover:border-blue-500"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            Add Q&amp;A
          </button>
        </div>
      </div>

      <div className="space-y-3">
        {items.map((item, idx) => (
          <div key={item.id} className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-2.5">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span className="font-mono">FAQ #{idx + 1}</span>
              {items.length > 1 && (
                <button
                  type="button"
                  onClick={() => setItems((prev) => prev.filter((x) => x.id !== item.id))}
                  className="inline-flex items-center gap-1 text-red-600 dark:text-red-400 hover:underline"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  Remove
                </button>
              )}
            </div>
            <input
              type="text"
              value={item.question}
              aria-label={`Question ${idx + 1}`}
              onChange={(e) => {
                setError(null);
                setItems((prev) => prev.map((x) => (x.id === item.id ? { ...x, question: e.target.value } : x)));
              }}
              placeholder="Question..."
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
            />
            <textarea
              rows={2}
              value={item.answer}
              aria-label={`Answer ${idx + 1}`}
              onChange={(e) => {
                setError(null);
                setItems((prev) => prev.map((x) => (x.id === item.id ? { ...x, answer: e.target.value } : x)));
              }}
              placeholder="Answer..."
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3 text-sm focus:border-blue-600 focus:outline-none"
            />
          </div>
        ))}
      </div>

      <div>
        <label htmlFor="faq-out" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
          Generated Schema.org FAQPage JSON-LD
        </label>
        <textarea id="faq-out" readOnly rows={11} value={schemaOutput} className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 font-mono text-xs leading-relaxed focus:outline-none" />
      </div>

      {error && (
        <div role="alert" className="flex items-center gap-2 rounded-lg border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-sm text-red-700 dark:text-red-300">
          <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={handleCopy} className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700">
          {copied ? <Check className="w-4 h-4" aria-hidden="true" /> : <Copy className="w-4 h-4" aria-hidden="true" />}
          {copied ? 'Copied JSON-LD' : 'Copy JSON-LD'}
        </button>
        <button
          type="button"
          disabled={!schemaOutput}
          onClick={() => downloadBlob(new Blob([schemaOutput], { type: 'application/json;charset=utf-8' }), wrapScriptTag ? 'faq-schema.html' : 'faq-schema.json')}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          Download
        </button>
        <button
          type="button"
          onClick={() => {
            setItems([{ id: String(Date.now()), question: '', answer: '' }]);
            setError(null);
          }}
          className="inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
          Clear
        </button>
      </div>
    </div>
  );
}
