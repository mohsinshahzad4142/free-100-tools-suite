import { useMemo, useState } from 'react';
import { Check, Copy, Plus, RotateCcw, Trash2 } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import { copyToClipboard } from '@/src/utils/formatters';

interface GradientStop {
  id: number;
  color: string;
  position: number;
}

export default function CssGradientGeneratorTool({ tool }: { tool: ToolDefinition }) {
  const [kind, setKind] = useState<'linear' | 'radial'>('linear');
  const [angle, setAngle] = useState(135);
  const [stops, setStops] = useState<GradientStop[]>([
    { id: 1, color: '#2563eb', position: 0 },
    { id: 2, color: '#7c3aed', position: 50 },
    { id: 3, color: '#ec4899', position: 100 },
  ]);
  const [copied, setCopied] = useState(false);

  const gradientValue = useMemo(() => {
    const sorted = [...stops].sort((a, b) => a.position - b.position);
    const stopsStr = sorted.map((s) => `${s.color} ${s.position}%`).join(', ');
    return kind === 'linear' ? `linear-gradient(${angle}deg, ${stopsStr})` : `radial-gradient(circle at center, ${stopsStr})`;
  }, [kind, angle, stops]);

  const cssRule = `background: ${gradientValue};`;

  const updateStop = (id: number, field: 'color' | 'position', value: string | number) => {
    setStops((prev) => prev.map((s) => (s.id === id ? { ...s, [field]: value } : s)));
  };

  const handleCopy = async () => {
    const ok = await copyToClipboard(cssRule);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="space-y-5">
      <div
        className="h-44 w-full rounded-xl border border-slate-200 dark:border-slate-800"
        style={{ background: gradientValue }}
        aria-label="Live CSS gradient preview"
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
        <div>
          <span className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
            Gradient Type — {tool.name}
          </span>
          <div className="inline-flex gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            {(['linear', 'radial'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setKind(t)}
                className={`rounded-md px-4 py-1.5 text-xs font-medium capitalize transition-colors ${
                  kind === t ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm' : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {kind === 'linear' && (
          <div>
            <div className="flex items-center justify-between mb-1">
              <label htmlFor="cgg-angle" className="text-xs font-medium text-slate-600 dark:text-slate-400">Angle</label>
              <span className="font-mono tabular-nums text-xs text-slate-700 dark:text-slate-300">{angle}deg</span>
            </div>
            <input
              id="cgg-angle"
              type="range"
              min={0}
              max={360}
              value={angle}
              onChange={(e) => setAngle(Number(e.target.value))}
              className="w-full accent-blue-600"
            />
          </div>
        )}
      </div>

      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-slate-600 dark:text-slate-400">Color Stops</span>
          <button
            type="button"
            disabled={stops.length >= 6}
            onClick={() =>
              setStops((prev) => [...prev, { id: Date.now(), color: '#0ea5e9', position: 75 }])
            }
            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            Add Stop
          </button>
        </div>

        <div className="space-y-2">
          {stops.map((stop, idx) => (
            <div
              key={stop.id}
              className="grid grid-cols-[auto_100px_1fr_auto] gap-3 items-center rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 px-3 py-2"
            >
              <input
                type="color"
                value={stop.color}
                onChange={(e) => updateStop(stop.id, 'color', e.target.value)}
                aria-label={`Color stop ${idx + 1}`}
                className="h-8 w-10 cursor-pointer rounded border border-slate-300 dark:border-slate-700 bg-transparent p-0.5"
              />
              <input
                type="text"
                value={stop.color}
                onChange={(e) => updateStop(stop.id, 'color', e.target.value)}
                aria-label={`Hex code for stop ${idx + 1}`}
                className="rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-xs font-mono text-slate-900 dark:text-slate-100"
              />
              <div className="flex items-center gap-2">
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={stop.position}
                  onChange={(e) => updateStop(stop.id, 'position', Number(e.target.value))}
                  aria-label={`Position percent for stop ${idx + 1}`}
                  className="w-full accent-blue-600"
                />
                <span className="font-mono tabular-nums text-xs text-slate-600 dark:text-slate-400 w-10 text-right">
                  {stop.position}%
                </span>
              </div>
              <button
                type="button"
                disabled={stops.length <= 2}
                onClick={() => setStops((prev) => prev.filter((s) => s.id !== stop.id))}
                aria-label={`Remove stop ${idx + 1}`}
                className="p-1.5 text-slate-400 hover:text-red-600 disabled:opacity-30"
              >
                <Trash2 className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4">
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">Generated CSS Rule</p>
        <pre className="font-mono text-xs text-slate-900 dark:text-slate-100 overflow-x-auto">{cssRule}</pre>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={handleCopy} className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700">
          {copied ? <Check className="w-4 h-4" aria-hidden="true" /> : <Copy className="w-4 h-4" aria-hidden="true" />}
          {copied ? 'Copied CSS' : 'Copy CSS Gradient'}
        </button>
        <button
          type="button"
          onClick={() => {
            setKind('linear');
            setAngle(135);
            setStops([
              { id: 1, color: '#2563eb', position: 0 },
              { id: 2, color: '#7c3aed', position: 50 },
              { id: 3, color: '#ec4899', position: 100 },
            ]);
          }}
          className="inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
          Reset
        </button>
      </div>
    </div>
  );
}
