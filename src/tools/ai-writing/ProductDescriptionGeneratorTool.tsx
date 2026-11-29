import { useMemo, useState } from 'react';
import { Check, Copy, Download, RotateCcw, AlertCircle } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import { copyToClipboard, downloadBlob } from '@/src/utils/formatters';
import { PromptNotice } from '@/src/components/PromptNotice';

export default function ProductDescriptionGeneratorTool({ tool }: { tool: ToolDefinition }) {
  const [productName, setProductName] = useState('Ridgeway Insulated Travel Mug (16 oz)');
  const [audience, setAudience] = useState('Daily commuters and remote workers');
  const [featuresText, setFeaturesText] = useState(
    'Double-wall vacuum stainless steel -> Keeps coffee hot for 8 hours without burning your hands\n360-degree leakproof locking lid -> Toss it in your backpack with zero spills\nFits standard car cup holders -> Ready for morning drives and train commutes'
  );
  const [specs, setSpecs] = useState('Capacity: 16 oz (473 ml) · Weight: 290 g · BPA-free · Dishwasher-safe lid');
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const output = useMemo(() => {
    if (!productName.trim()) return '';
    const rows = featuresText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const [feat, benefit] = line.split('->').map((s) => s.trim());
        return benefit ? `- **${feat}:** ${benefit}.` : `- **${feat}:** Built for everyday reliability.`;
      });

    return [
      `## ${productName.trim()}`,
      `Designed for ${audience.trim() || 'everyday customers'}, the ${productName.trim()} combines durable build quality with practical comfort so you get dependable performance every day.`,
      rows.length ? `### Why You Will Love It\n${rows.join('\n')}` : '',
      specs.trim() ? `### Key Specifications\n${specs.trim()}` : '',
    ]
      .filter(Boolean)
      .join('\n\n');
  }, [productName, audience, featuresText, specs]);

  const handleCopy = async () => {
    if (!output) {
      setError('Enter a product name before copying.');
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
      <PromptNotice message="100% Client-Side Copy Builder: Converts 'Feature -> Benefit' pairs into clean e-commerce product descriptions locally—ready for Shopify, Amazon, or AI copy polish." />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="pdg-name" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
            Product Name * — {tool.name}
          </label>
          <input id="pdg-name" type="text" value={productName} onChange={(e) => { setError(null); setProductName(e.target.value); }} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm focus:border-blue-600 focus:outline-none" />
        </div>
        <div>
          <label htmlFor="pdg-aud" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Target Buyer</label>
          <input id="pdg-aud" type="text" value={audience} onChange={(e) => setAudience(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm focus:border-blue-600 focus:outline-none" />
        </div>
      </div>

      <div>
        <label htmlFor="pdg-fb" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
          Features to Benefits (format: Feature -&gt; Customer Benefit, one per line)
        </label>
        <textarea id="pdg-fb" rows={4} value={featuresText} onChange={(e) => setFeaturesText(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3.5 text-sm focus:border-blue-600 focus:outline-none" />
      </div>

      <div>
        <label htmlFor="pdg-specs" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Specifications Line</label>
        <input id="pdg-specs" type="text" value={specs} onChange={(e) => setSpecs(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm focus:border-blue-600 focus:outline-none" />
      </div>

      <div>
        <label htmlFor="pdg-out" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">Formatted Product Description</label>
        <textarea id="pdg-out" readOnly rows={8} value={output} className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 font-mono text-xs leading-relaxed focus:outline-none" />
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
          {copied ? 'Copied' : 'Copy Description'}
        </button>
        <button
          type="button"
          disabled={!output}
          onClick={() => downloadBlob(new Blob([output], { type: 'text/markdown;charset=utf-8' }), 'product-description.md')}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          Download .MD
        </button>
        <button
          type="button"
          onClick={() => {
            setProductName('');
            setAudience('');
            setFeaturesText('');
            setSpecs('');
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
