import { Info } from 'lucide-react';

interface PromptNoticeProps {
  message?: string;
}

export function PromptNotice({
  message = '100% Client-Side Rule-Based Builder: Generates structured prompts locally in your browser with zero paid API calls. Copy and paste directly into ChatGPT, Claude, Gemini, Midjourney, or any AI tool.',
}: PromptNoticeProps) {
  return (
    <div className="flex items-start gap-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/60 px-3.5 py-2.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
      <Info className="w-4 h-4 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0" aria-hidden="true" />
      <span>{message}</span>
    </div>
  );
}
