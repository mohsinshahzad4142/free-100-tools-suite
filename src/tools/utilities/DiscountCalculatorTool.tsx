import { useMemo, useState } from 'react';
import { Check, Copy, Download, RotateCcw, AlertCircle } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import { copyToClipboard, downloadBlob } from '@/src/utils/formatters';

function money(val: number): string {
  return `$${val.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export default function DiscountCalculatorTool({ tool }: { tool: ToolDefinition }) {
  const [originalPrice, setOriginalPrice] = useState('120');
  const [discountPct, setDiscountPct] = useState('25');
  const [taxPct, setTaxPct] = useState('8.25');
  const [copied, setCopied] = useState(false);

  const calc = useMemo<
    | { ok: false; error: string }
    | { ok: true; price: number; disc: number; tax: number; savings: number; discountedPrice: number; taxAmount: number; finalTotal: number }
  >(() => {
    if (originalPrice.trim() === '' || discountPct.trim() === '' || taxPct.trim() === '') {
      return { ok: false, error: 'Please fill in price, discount, and tax fields.' };
    }
    const price = Number(originalPrice);
    const disc = Number(discountPct);
    const tax = Number(taxPct);

    if (!Number.isFinite(price) || price < 0) return { ok: false, error: 'Original price must be 0 or greater.' };
    if (!Number.isFinite(disc) || disc < 0 || disc > 100) return { ok: false, error: 'Discount percentage must be between 0% and 100%.' };
    if (!Number.isFinite(tax) || tax < 0 || tax > 100) return { ok: false, error: 'Tax percentage must be between 0% and 100%.' };

    const savings = (price * disc) / 100;
    const discountedPrice = price - savings;
    const taxAmount = (discountedPrice * tax) / 100;
    const finalTotal = discountedPrice + taxAmount;

    return { ok: true, price, disc, tax, savings, discountedPrice, taxAmount, finalTotal };
  }, [originalPrice, discountPct, taxPct]);

  const summary = calc.ok
    ? `Original Price: ${money(calc.price)}\nDiscount (${calc.disc}%): -${money(calc.savings)}\nPrice After Discount: ${money(calc.discountedPrice)}\nSales Tax (${calc.tax}%): +${money(calc.taxAmount)}\nFinal Price: ${money(calc.finalTotal)}`
    : '';

  const handleCopy = async () => {
    if (!summary) return;
    const ok = await copyToClipboard(summary);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label htmlFor="dc-price" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
            Original Price ($) — {tool.name}
          </label>
          <input
            id="dc-price"
            type="number"
            min={0}
            step="0.01"
            value={originalPrice}
            onChange={(e) => setOriginalPrice(e.target.value)}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm font-mono tabular-nums"
          />
        </div>
        <div>
          <label htmlFor="dc-disc" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
            Discount (%)
          </label>
          <input
            id="dc-disc"
            type="number"
            min={0}
            max={100}
            step="0.5"
            value={discountPct}
            onChange={(e) => setDiscountPct(e.target.value)}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm font-mono tabular-nums"
          />
        </div>
        <div>
          <label htmlFor="dc-tax" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
            Sales Tax (%)
          </label>
          <input
            id="dc-tax"
            type="number"
            min={0}
            max={100}
            step="0.05"
            value={taxPct}
            onChange={(e) => setTaxPct(e.target.value)}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm font-mono tabular-nums"
          />
        </div>
      </div>

      {!calc.ok ? (
        <div role="alert" className="flex items-center gap-2 rounded-lg border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-sm text-red-700 dark:text-red-300">
          <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{calc.error}</span>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
          <div className="rounded-lg border border-blue-200 dark:border-blue-900/60 bg-blue-50/60 dark:bg-blue-950/30 p-4">
            <p className="text-xs text-blue-700 dark:text-blue-300">Final Price</p>
            <p className="mt-1 font-mono tabular-nums text-xl font-bold text-slate-900 dark:text-white">
              {money(calc.finalTotal)}
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-4">
            <p className="text-xs text-slate-500 dark:text-slate-400">You Save</p>
            <p className="mt-1 font-mono tabular-nums text-xl font-bold text-emerald-600 dark:text-emerald-400">
              {money(calc.savings)}
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-4">
            <p className="text-xs text-slate-500 dark:text-slate-400">Subtotal After Discount</p>
            <p className="mt-1 font-mono tabular-nums text-lg font-semibold text-slate-900 dark:text-white">
              {money(calc.discountedPrice)}
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-4">
            <p className="text-xs text-slate-500 dark:text-slate-400">Tax Amount</p>
            <p className="mt-1 font-mono tabular-nums text-lg font-semibold text-slate-900 dark:text-white">
              {money(calc.taxAmount)}
            </p>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          disabled={!calc.ok}
          onClick={handleCopy}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {copied ? <Check className="w-4 h-4" aria-hidden="true" /> : <Copy className="w-4 h-4" aria-hidden="true" />}
          {copied ? 'Copied' : 'Copy Breakdown'}
        </button>
        <button
          type="button"
          disabled={!calc.ok}
          onClick={() => downloadBlob(new Blob([summary], { type: 'text/plain;charset=utf-8' }), 'discount-calculation.txt')}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          Download .TXT
        </button>
        <button
          type="button"
          onClick={() => {
            setOriginalPrice('120');
            setDiscountPct('25');
            setTaxPct('8.25');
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
