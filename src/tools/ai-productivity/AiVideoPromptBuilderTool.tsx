import { useMemo, useState } from 'react';
import { Check, Copy, Download, RotateCcw, AlertCircle } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import { copyToClipboard, downloadBlob } from '@/src/utils/formatters';
import { PromptNotice } from '@/src/components/PromptNotice';

const CAMERA_MOTIONS = ['Slow push-in dolly', 'Smooth lateral tracking shot', 'Gentle aerial drone orbit', 'Locked static tripod shot', 'Handheld documentary follow'] as const;
const PACING = ['Slow & contemplative', 'Steady natural motion', 'Crisp commercial pacing', 'High-energy dynamic cuts'] as const;
const DURATIONS = ['4 seconds', '6 seconds', '8 seconds', '10 seconds'] as const;

export default function AiVideoPromptBuilderTool({ tool }: { tool: ToolDefinition }) {
  const [scene, setScene] = useState('Misty cedar forest trail at dawn with warm sunbeams filtering through tall trees');
  const [subjectAction, setSubjectAction] = useState('A trail runner passes smoothly along the wet pine-needle path, kicking up fine morning mist');
  const [cameraMotion, setCameraMotion] = useState<string>('Smooth lateral tracking shot');
  const [lighting, setLighting] = useState('Volumetric golden sunrise rays, crisp shadows, natural film grain');
  const [pacing, setPacing] = useState<string>('Steady natural motion');
  const [duration, setDuration] = useState<string>('6 seconds');
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const output = useMemo(() => {
    if (!scene.trim() && !subjectAction.trim()) return '';
    return [
      `Scene: ${scene.trim()}.`,
      subjectAction.trim() ? `Action: ${subjectAction.trim()}.` : '',
      `Camera Motion: ${cameraMotion}.`,
      lighting.trim() ? `Lighting & Atmosphere: ${lighting.trim()}.` : '',
      `Pacing & Duration: ${pacing}, ${duration} single continuous shot, realistic physics, no morphing artifacts.`,
    ]
      .filter(Boolean)
      .join(' ');
  }, [scene, subjectAction, cameraMotion, lighting, pacing, duration]);

  const handleCopy = async () => {
    if (!output) {
      setError('Describe the scene or subject action before copying.');
      return;
    }
    setError(null);
    const ok = await copyToClipboard(output);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="space-y-5">
      <PromptNotice message="100% Client-Side Video Prompt Builder: Structures scene, subject movement, camera motion, lighting, and shot duration—ready to paste into Veo, Sora, Runway, or Kling." />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="avp-scene" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
            Scene &amp; Environment * — {tool.name}
          </label>
          <textarea id="avp-scene" rows={3} value={scene} onChange={(e) => { setError(null); setScene(e.target.value); }} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3 text-sm focus:border-blue-600 focus:outline-none" />
        </div>
        <div>
          <label htmlFor="avp-act" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
            Subject &amp; Motion Action *
          </label>
          <textarea id="avp-act" rows={3} value={subjectAction} onChange={(e) => { setError(null); setSubjectAction(e.target.value); }} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3 text-sm focus:border-blue-600 focus:outline-none" />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label htmlFor="avp-cam" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Camera Motion</label>
          <select id="avp-cam" value={cameraMotion} onChange={(e) => setCameraMotion(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm">
            {CAMERA_MOTIONS.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="avp-pace" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Pacing</label>
          <select id="avp-pace" value={pacing} onChange={(e) => setPacing(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm">
            {PACING.map((p) => <option key={p} value={p}>{p}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="avp-dur" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Shot Duration</label>
          <select id="avp-dur" value={duration} onChange={(e) => setDuration(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm">
            {DURATIONS.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="avp-light" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Lighting &amp; Color Mood</label>
        <input id="avp-light" type="text" value={lighting} onChange={(e) => setLighting(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm focus:border-blue-600 focus:outline-none" />
      </div>

      <div>
        <label htmlFor="avp-out" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">Generated Video Prompt</label>
        <textarea id="avp-out" readOnly rows={5} value={output} className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 font-mono text-xs leading-relaxed focus:outline-none" />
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
          {copied ? 'Copied' : 'Copy Video Prompt'}
        </button>
        <button
          type="button"
          disabled={!output}
          onClick={() => downloadBlob(new Blob([output], { type: 'text/plain;charset=utf-8' }), 'video-prompt.txt')}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          Download .TXT
        </button>
        <button
          type="button"
          onClick={() => {
            setScene('');
            setSubjectAction('');
            setLighting('');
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
