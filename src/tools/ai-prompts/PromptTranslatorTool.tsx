import { useMemo, useState } from 'react';
import { Check, Copy, Download, RotateCcw, AlertCircle } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import { copyToClipboard, downloadBlob } from '@/src/utils/formatters';
import { PromptNotice } from '@/src/components/PromptNotice';

const LANGUAGES = ['Spanish', 'French', 'German', 'Japanese', 'Arabic', 'Portuguese (Brazil)', 'Chinese (Simplified)', 'Korean', 'Italian', 'Hindi', 'English'];

export default function PromptTranslatorTool({ tool }: { tool: ToolDefinition }) {
  const [sourceLang, setSourceLang] = useState('English');
  const [targetLang, setTargetLang] = useState('Spanish');
  const [register, setRegister] = useState('Neutral Business');
  const [preserveFormatting, setPreserveFormatting] = useState(true);
  const [glossary, setGlossary] = useState('ToolDeck -> ToolDeck (do not translate)\nworkspace -> espacio de trabajo');
  const [sourceText, setSourceText] = useState('Welcome to your new workspace. Export your report anytime with zero server uploads.');
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const outputPrompt = useMemo(() => {
    if (!sourceText.trim()) return '';
    return [
      `# Professional Localization & Translation Task`,
      `Translate the text below from ${sourceLang} into ${targetLang}.`,
      `## Localization Rules\n- Register & Tone: ${register}\n- Cultural Adaptation: Adapt idioms naturally for native ${targetLang} readers instead of translating word-for-word.${
        preserveFormatting ? '\n- Formatting: Preserve all Markdown, HTML tags, placeholders ({{var}}), and line breaks exactly.' : ''
      }`,
      glossary.trim() ? `## Required Glossary / Do-Not-Translate Terms\n${glossary.trim()}` : '',
      `## Source Text (${sourceLang})\n"""\n${sourceText.trim()}\n"""`,
      `## Output\nProvide only the final ${targetLang} translation without extra commentary.`,
    ]
      .filter(Boolean)
      .join('\n\n');
  }, [sourceLang, targetLang, register, preserveFormatting, glossary, sourceText]);

  const handleCopy = async () => {
    if (!outputPrompt) {
      setError('Enter source text to translate first.');
      return;
    }
    setError(null);
    const ok = await copyToClipboard(outputPrompt);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="space-y-5">
      <PromptNotice message="100% Client-Side Translation Prompt Builder: Structures high-precision localization instructions (tone, glossary, cultural rules) ready to paste into ChatGPT, Claude, or Gemini—no external translation API calls." />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label htmlFor="pt-src" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
            Source Language — {tool.name}
          </label>
          <select
            id="pt-src"
            value={sourceLang}
            onChange={(e) => setSourceLang(e.target.value)}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2.5 text-sm"
          >
            {LANGUAGES.map((l) => (
              <option key={l} value={l}>{l}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="pt-tgt" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
            Target Language
          </label>
          <select
            id="pt-tgt"
            value={targetLang}
            onChange={(e) => setTargetLang(e.target.value)}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2.5 text-sm"
          >
            {LANGUAGES.map((l) => (
              <option key={l} value={l}>{l}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="pt-reg" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
            Tone / Register
          </label>
          <select
            id="pt-reg"
            value={register}
            onChange={(e) => setRegister(e.target.value)}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2.5 text-sm"
          >
            <option value="Neutral Business">Neutral Business</option>
            <option value="Formal / Legal">Formal / Legal</option>
            <option value="Casual / Conversational">Casual / Conversational</option>
            <option value="Marketing / Persuasive">Marketing / Persuasive</option>
            <option value="Technical Documentation">Technical Documentation</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="pt-text" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
            Text to Translate
          </label>
          <textarea
            id="pt-text"
            rows={5}
            value={sourceText}
            onChange={(e) => {
              setError(null);
              setSourceText(e.target.value);
            }}
            placeholder="Paste content you want translated..."
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3.5 text-sm focus:border-blue-600 focus:outline-none"
          />
        </div>
        <div>
          <label htmlFor="pt-glossary" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
            Glossary / Brand Terms (optional)
          </label>
          <textarea
            id="pt-glossary"
            rows={5}
            value={glossary}
            onChange={(e) => setGlossary(e.target.value)}
            placeholder="term -> preferred translation"
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3.5 text-sm focus:border-blue-600 focus:outline-none"
          />
        </div>
      </div>

      <label className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
        <input
          type="checkbox"
          checked={preserveFormatting}
          onChange={(e) => setPreserveFormatting(e.target.checked)}
          className="rounded accent-blue-600"
        />
        Preserve Markdown, HTML tags, and {'{{variable}}'} placeholders
      </label>

      <div>
        <label htmlFor="pt-out" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
          Generated Translation Prompt
        </label>
        <textarea
          id="pt-out"
          readOnly
          rows={9}
          value={outputPrompt}
          className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 font-mono text-xs leading-relaxed focus:outline-none"
        />
      </div>

      {error && (
        <div role="alert" className="flex items-center gap-2 rounded-lg border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-sm text-red-700 dark:text-red-300">
          <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
        >
          {copied ? <Check className="w-4 h-4" aria-hidden="true" /> : <Copy className="w-4 h-4" aria-hidden="true" />}
          {copied ? 'Copied' : 'Copy Translation Prompt'}
        </button>
        <button
          type="button"
          disabled={!outputPrompt}
          onClick={() => downloadBlob(new Blob([outputPrompt], { type: 'text/plain;charset=utf-8' }), 'translation-prompt.txt')}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          Download .TXT
        </button>
        <button
          type="button"
          onClick={() => {
            setSourceText('');
            setGlossary('');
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
