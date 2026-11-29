import { useMemo, useState } from 'react';
import { jsPDF } from 'jspdf';
import { Download, Plus, Printer, RotateCcw, Trash2 } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';

interface LineItem {
  id: number;
  description: string;
  qty: number;
  rate: number;
}

const CURRENCIES = ['$', '€', '£', '¥', 'CAD ', 'AUD '] as const;

export default function InvoiceGeneratorTool({ tool }: { tool: ToolDefinition }) {
  const today = useMemo(() => new Date().toISOString().slice(0, 10), []);
  const [fromName, setFromName] = useState('Northstar Digital Studio');
  const [fromEmail, setFromEmail] = useState('billing@northstardigital.example');
  const [toName, setToName] = useState('Acme Retail Co.');
  const [toEmail, setToEmail] = useState('accounts@acmeretail.example');
  const [invoiceNumber, setInvoiceNumber] = useState('INV-2026-042');
  const [issueDate, setIssueDate] = useState(today);
  const [dueDate, setDueDate] = useState(today);
  const [currency, setCurrency] = useState<string>('$');
  const [taxRate, setTaxRate] = useState('8.5');
  const [discountRate, setDiscountRate] = useState('0');
  const [notes, setNotes] = useState('Thank you for your business. Please remit payment within 14 days.');
  const [items, setItems] = useState<LineItem[]>([
    { id: 1, description: 'Technical SEO Audit & Core Web Vitals Optimization', qty: 1, rate: 850 },
    { id: 2, description: 'Schema.org JSON-LD Implementation', qty: 3, rate: 120 },
  ]);

  const totals = useMemo(() => {
    const subtotal = items.reduce((acc, it) => acc + Math.max(0, it.qty) * Math.max(0, it.rate), 0);
    const discPct = Math.max(0, Math.min(100, Number(discountRate) || 0));
    const taxPct = Math.max(0, Math.min(100, Number(taxRate) || 0));
    const discountAmount = subtotal * (discPct / 100);
    const taxable = Math.max(0, subtotal - discountAmount);
    const taxAmount = taxable * (taxPct / 100);
    const grandTotal = taxable + taxAmount;
    return { subtotal, discountAmount, taxAmount, grandTotal, discPct, taxPct };
  }, [items, discountRate, taxRate]);

  const fmt = (n: number) => `${currency}${n.toFixed(2)}`;

  const handleDownloadPdf = () => {
    const doc = new jsPDF({ unit: 'pt', format: 'a4' });
    const left = 48;
    const right = 547;
    let y = 56;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(22);
    doc.text('INVOICE', left, y);

    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(`Invoice #: ${invoiceNumber || '—'}`, right, y - 10, { align: 'right' });
    doc.text(`Issue Date: ${issueDate}`, right, y + 4, { align: 'right' });
    doc.text(`Due Date: ${dueDate}`, right, y + 18, { align: 'right' });

    y += 42;
    doc.setFont('helvetica', 'bold');
    doc.text('From:', left, y);
    doc.text('Bill To:', 310, y);
    y += 15;
    doc.setFont('helvetica', 'normal');
    doc.text(fromName || '—', left, y);
    doc.text(toName || '—', 310, y);
    y += 14;
    doc.text(fromEmail || '', left, y);
    doc.text(toEmail || '', 310, y);

    y += 32;
    doc.setFillColor(241, 245, 249);
    doc.rect(left, y - 14, right - left, 22, 'F');
    doc.setFont('helvetica', 'bold');
    doc.text('Description', left + 8, y);
    doc.text('Qty', 370, y, { align: 'right' });
    doc.text('Rate', 450, y, { align: 'right' });
    doc.text('Amount', right - 8, y, { align: 'right' });

    y += 22;
    doc.setFont('helvetica', 'normal');
    for (const item of items) {
      if (y > 720) {
        doc.addPage();
        y = 56;
      }
      const lineTotal = Math.max(0, item.qty) * Math.max(0, item.rate);
      const descLines = doc.splitTextToSize(item.description || 'Line item', 270);
      doc.text(descLines, left + 8, y);
      doc.text(String(item.qty), 370, y, { align: 'right' });
      doc.text(fmt(item.rate), 450, y, { align: 'right' });
      doc.text(fmt(lineTotal), right - 8, y, { align: 'right' });
      y += Math.max(20, descLines.length * 14 + 6);
    }

    y += 12;
    doc.line(330, y, right, y);
    y += 18;
    doc.text('Subtotal:', 420, y, { align: 'right' });
    doc.text(fmt(totals.subtotal), right - 8, y, { align: 'right' });

    if (totals.discountAmount > 0) {
      y += 16;
      doc.text(`Discount (${totals.discPct}%):`, 420, y, { align: 'right' });
      doc.text(`-${fmt(totals.discountAmount)}`, right - 8, y, { align: 'right' });
    }

    y += 16;
    doc.text(`Tax (${totals.taxPct}%):`, 420, y, { align: 'right' });
    doc.text(fmt(totals.taxAmount), right - 8, y, { align: 'right' });

    y += 20;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.text('Total Due:', 420, y, { align: 'right' });
    doc.text(fmt(totals.grandTotal), right - 8, y, { align: 'right' });

    if (notes.trim()) {
      y += 40;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.text(doc.splitTextToSize(`Notes: ${notes.trim()}`, right - left), left, y);
    }

    doc.save(`${(invoiceNumber || 'invoice').toLowerCase()}.pdf`);
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div>
          <label htmlFor="inv-num" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
            Invoice # — {tool.name}
          </label>
          <input id="inv-num" type="text" value={invoiceNumber} onChange={(e) => setInvoiceNumber(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none" />
        </div>
        <div>
          <label htmlFor="inv-curr" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Currency</label>
          <select id="inv-curr" value={currency} onChange={(e) => setCurrency(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none">
            {CURRENCIES.map((c) => <option key={c} value={c}>{c.trim()}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="inv-issue" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Issue Date</label>
          <input id="inv-issue" type="date" value={issueDate} onChange={(e) => setIssueDate(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono tabular-nums text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none" />
        </div>
        <div>
          <label htmlFor="inv-due" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Due Date</label>
          <input id="inv-due" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono tabular-nums text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none" />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2 rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 bg-slate-50/50 dark:bg-slate-950/50">
          <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">From (Your Business)</p>
          <input type="text" placeholder="Business Name" value={fromName} onChange={(e) => setFromName(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-sm text-slate-900 dark:text-slate-100" />
          <input type="email" placeholder="Billing Email" value={fromEmail} onChange={(e) => setFromEmail(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-mono text-slate-900 dark:text-slate-100" />
        </div>
        <div className="space-y-2 rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 bg-slate-50/50 dark:bg-slate-950/50">
          <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">Bill To (Client)</p>
          <input type="text" placeholder="Client Name" value={toName} onChange={(e) => setToName(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-sm text-slate-900 dark:text-slate-100" />
          <input type="email" placeholder="Client Email" value={toEmail} onChange={(e) => setToEmail(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-mono text-slate-900 dark:text-slate-100" />
        </div>
      </div>

      {/* Line Items */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-slate-600 dark:text-slate-400">Line Items</span>
          <button
            type="button"
            onClick={() => setItems((prev) => [...prev, { id: Date.now(), description: '', qty: 1, rate: 0 }])}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            Add Item
          </button>
        </div>
        <div className="space-y-2">
          {items.map((item) => (
            <div key={item.id} className="grid grid-cols-1 sm:grid-cols-[1fr_80px_110px_100px_auto] gap-2 items-center rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-2.5">
              <input
                type="text"
                placeholder="Service or item description"
                value={item.description}
                onChange={(e) => setItems((prev) => prev.map((it) => (it.id === item.id ? { ...it, description: e.target.value } : it)))}
                className="rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2.5 py-1.5 text-xs text-slate-900 dark:text-slate-100"
              />
              <input
                type="number"
                min={0}
                value={item.qty}
                aria-label="Quantity"
                onChange={(e) => setItems((prev) => prev.map((it) => (it.id === item.id ? { ...it, qty: Number(e.target.value) } : it)))}
                className="rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2.5 py-1.5 text-xs font-mono tabular-nums text-slate-900 dark:text-slate-100"
              />
              <input
                type="number"
                min={0}
                step="0.01"
                value={item.rate}
                aria-label="Unit rate"
                onChange={(e) => setItems((prev) => prev.map((it) => (it.id === item.id ? { ...it, rate: Number(e.target.value) } : it)))}
                className="rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2.5 py-1.5 text-xs font-mono tabular-nums text-slate-900 dark:text-slate-100"
              />
              <span className="font-mono tabular-nums text-xs font-semibold text-right text-slate-800 dark:text-slate-200">
                {fmt(Math.max(0, item.qty) * Math.max(0, item.rate))}
              </span>
              <button
                type="button"
                disabled={items.length <= 1}
                onClick={() => setItems((prev) => prev.filter((it) => it.id !== item.id))}
                aria-label="Remove item"
                className="p-1 text-slate-400 hover:text-red-600 disabled:opacity-30"
              >
                <Trash2 className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-start">
        <div className="sm:col-span-2 grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="inv-tax" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Tax Rate (%)</label>
            <input id="inv-tax" type="number" min={0} max={100} step="0.1" value={taxRate} onChange={(e) => setTaxRate(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono tabular-nums text-slate-900 dark:text-slate-100" />
          </div>
          <div>
            <label htmlFor="inv-disc" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Discount (%)</label>
            <input id="inv-disc" type="number" min={0} max={100} step="0.1" value={discountRate} onChange={(e) => setDiscountRate(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono tabular-nums text-slate-900 dark:text-slate-100" />
          </div>
          <div className="col-span-2">
            <label htmlFor="inv-notes" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Payment Terms / Notes</label>
            <input id="inv-notes" type="text" value={notes} onChange={(e) => setNotes(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100" />
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 space-y-2 text-xs font-mono tabular-nums">
          <div className="flex justify-between text-slate-600 dark:text-slate-400">
            <span>Subtotal</span>
            <span>{fmt(totals.subtotal)}</span>
          </div>
          {totals.discountAmount > 0 && (
            <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
              <span>Discount ({totals.discPct}%)</span>
              <span>-{fmt(totals.discountAmount)}</span>
            </div>
          )}
          <div className="flex justify-between text-slate-600 dark:text-slate-400">
            <span>Tax ({totals.taxPct}%)</span>
            <span>{fmt(totals.taxAmount)}</span>
          </div>
          <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex justify-between text-base font-bold text-slate-900 dark:text-white">
            <span>Total Due</span>
            <span>{fmt(totals.grandTotal)}</span>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={handleDownloadPdf} className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700">
          <Download className="w-4 h-4" aria-hidden="true" />
          Download Invoice PDF
        </button>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700"
        >
          <Printer className="w-4 h-4" aria-hidden="true" />
          Print Page
        </button>
        <button
          type="button"
          onClick={() => setItems([{ id: Date.now(), description: '', qty: 1, rate: 0 }])}
          className="inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
          Reset Items
        </button>
      </div>
    </div>
  );
}
