import { useMemo, useState } from 'react';
import { Check, Copy, Download, RotateCcw, AlertCircle } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import { copyToClipboard, downloadBlob } from '@/src/utils/formatters';
import { PromptNotice } from '@/src/components/PromptNotice';

export default function AiAgentWorkflowPromptBuilderTool({ tool }: { tool: ToolDefinition }) {
  const [agentName, setAgentName] = useState('Support Triage Coordinator');
  const [goal, setGoal] = useState('Classify inbound support tickets, look up recent order status, and draft an accurate response for human review.');
  const [trigger, setTrigger] = useState('New ticket event containing ticket_id, customer_email, and message_body');
  const [toolsList, setToolsList] = useState('1. getCustomerOrder(email) -> returns order status & tracking\n2. searchKnowledgeBase(query) -> returns top 3 help articles\n3. createDraftReply(ticket_id, body) -> saves agent draft');
  const [fallbackRules, setFallbackRules] = useState('- Never issue refunds automatically.\n- If confidence < 80% or billing dispute exceeds $200, escalate to Tier-2 queue.\n- If any tool call fails, log the error and pause for human review.');
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const output = useMemo(() => {
    if (!goal.trim()) return '';
    return [
      `# Agent System Specification: ${agentName.trim() || 'Workflow Agent'}`,
      `## Primary Objective\n${goal.trim()}`,
      trigger.trim() ? `## Trigger & Expected Inputs\n${trigger.trim()}` : '',
      toolsList.trim() ? `## Available Tools & Actions\n${toolsList.trim()}` : '',
      `## Execution Loop\n1. Validate required trigger inputs.\n2. Call only the necessary read-only tools first to gather verified state.\n3. Execute the final write/draft action.\n4. Return a structured status summary.`,
      fallbackRules.trim() ? `## Safety, Escalation & Fallback Rules\n${fallbackRules.trim()}` : '',
    ]
      .filter(Boolean)
      .join('\n\n');
  }, [agentName, goal, trigger, toolsList, fallbackRules]);

  const handleCopy = async () => {
    if (!output) {
      setError('Define the agent objective before copying.');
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
      <PromptNotice />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="awp-name" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
            Agent Name — {tool.name}
          </label>
          <input id="awp-name" type="text" value={agentName} onChange={(e) => setAgentName(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm focus:border-blue-600 focus:outline-none" />
        </div>
        <div>
          <label htmlFor="awp-trig" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
            Trigger Event / Input Payload
          </label>
          <input id="awp-trig" type="text" value={trigger} onChange={(e) => setTrigger(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm focus:border-blue-600 focus:outline-none" />
        </div>
      </div>

      <div>
        <label htmlFor="awp-goal" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">Primary Goal *</label>
        <textarea id="awp-goal" rows={2} value={goal} onChange={(e) => { setError(null); setGoal(e.target.value); }} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3.5 text-sm focus:border-blue-600 focus:outline-none" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="awp-tools" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Step-by-Step Tools / Actions</label>
          <textarea id="awp-tools" rows={4} value={toolsList} onChange={(e) => setToolsList(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3 font-mono text-xs focus:border-blue-600 focus:outline-none" />
        </div>
        <div>
          <label htmlFor="awp-fall" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Fallback &amp; Escalation Rules</label>
          <textarea id="awp-fall" rows={4} value={fallbackRules} onChange={(e) => setFallbackRules(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3 text-xs sm:text-sm focus:border-blue-600 focus:outline-none" />
        </div>
      </div>

      <div>
        <label htmlFor="awp-out" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">Generated Agent System Prompt</label>
        <textarea id="awp-out" readOnly rows={10} value={output} className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 font-mono text-xs leading-relaxed focus:outline-none" />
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
          {copied ? 'Copied' : 'Copy Agent Prompt'}
        </button>
        <button
          type="button"
          disabled={!output}
          onClick={() => downloadBlob(new Blob([output], { type: 'text/markdown;charset=utf-8' }), 'agent-workflow-prompt.md')}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          Download .MD
        </button>
        <button
          type="button"
          onClick={() => {
            setAgentName('');
            setGoal('');
            setTrigger('');
            setToolsList('');
            setFallbackRules('');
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
