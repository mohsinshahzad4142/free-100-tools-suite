import { useMemo, useState } from 'react';
import { jsPDF } from 'jspdf';
import { Download, Plus, Printer, RotateCcw, Trash2 } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';

interface ReceiptItem {
  id: number;
  name: string;
  qty: number;
  price: number;
}

export default function ReceiptGeneratorTool({ tool }: { tool: ToolDefinition }) {
  const today = useMemo(() => new Date().toISOString().slice(0, 10), []);
  const [storeName, setStoreName] = useState('Roast & Craft Coffee');
  const [storeAddress, setStoreAddress] = useState('742 Pine Street, Seattle, WA');
  const [customerName, setCustomerName] = useState('Jordan Lee');
  const [receiptNo, setReceiptNo] = useState('RCP-88412');
  const [date, setDate] = useState(today);
  const [paymentMethod, setPaymentMethod] = useState('Visa •••• 4242');
  const [currency, setCurrency] = useState('$');
  const [taxRate, setTaxRate] = useState('9.25');
  const [items, setItems] = useState<ReceiptItem[]>([
    { id: 1, name: 'Single Origin Espresso Beans (340g)', qty: 2, price: 18.5 },
    { id: 2, name: 'Pour-Over Filter Pack (100ct)', qty: 1, price: 9.0 },
  ]);

  const totals = useMemo(() => {
    const subtotal = items.reduce((acc, it) => acc + Math.max(0, it.qty) * Math.max(0, it.price), 0);
    const pct = Math.max(0, Math.min(100, Number(taxRate) || 0));
    const tax = subtotal * (pct / 100);
    return { subtotal, tax, total: subtotal + tax, pct };
  }, [items, taxRate]);

  const fmt = (n: number) => `${currency}${n.toFixed(2)}`;

  const handleDownloadPdf = () => {
    const doc = new jsPDF({ unit: 'pt', format: [280, Math.max(420, 260 + items.length * 24)] });
    const center = 140;
    const left = 24;
    const right = 256;
    let y = 34;

    doc.setFont('courier', 'bold');
    doc.setFontSize(13);
    doc.text(storeName || 'RECEIPT', center, y, { align: 'center' });
    y += 14;
    doc.setFont('courier', 'normal');
    doc.setFontSize(8.5);
    if (storeAddress) {
      doc.text(storeAddress, center, y, { align: 'center' });
      y += 14;
    }

    doc.text('----------------------------------------', center, y, { align: 'center' });
    y += 14;
    doc.text(`Receipt: ${receiptNo}`, left, y);
    doc.text(date, right, y, { align: 'right' });
    y += 13;
    if (customerName) {
      doc.text(`Customer: ${customerName}`, left, y);
      y += 13;
    }
    doc.text(`Paid via: ${paymentMethod}`, left, y);
    y += 14;
    doc.text('----------------------------------------', center, y, { align: 'center' });
    y += 16;

    for (const item of items) {
      const lineTotal = Math.max(0, item.qty) * Math.max(0, item.price);
      const label = `${item.qty}x ${item.name || 'Item'}`.slice(0, 28);
      doc.text(label, left, y);
      doc.text(fmt(lineTotal), right, y, { align: 'right' });
      y += 16;
    }

    doc.text('----------------------------------------', center, y, { align: 'center' });
    y += 15;
    doc.text('Subtotal:', left, y);
    doc.text(fmt(totals.subtotal), right, y, { align: 'right' });
    y += 14;
    doc.text(`Tax (${totals.pct}%):`, left, y);
    doc.text(fmt(totals.tax), right, y, { align: 'right' });
    y += 16;
    doc.setFont('courier', 'bold');
    doc.setFontSize(11);
    doc.text('TOTAL PAID:', left, y);
    doc.text(fmt(totals.total), right, y, { align: 'right' });

    y += 28;
    doc.setFont('courier', 'normal');
    doc.setFontSize(8.5);
    doc.text('Thank you for your purchase!', center, y, { align: 'center' });

    doc.save(`${(receiptNo || 'receipt').toLowerCase()}.pdf`);
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        <div>
          <label htmlFor="rcp-store" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
            Merchant / Business Name — {tool.name}
          </label>
          <input id="rcp-store" type="text" value={storeName} onChange={(e) => setStoreName(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100" />
        </div>
        <div>
          <label htmlFor="rcp-addr" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Address / Contact</label>
          <input id="rcp-addr" type="text" value={storeAddress} onChange={(e) => setStoreAddress(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100" />
        </div>
        <div>
          <label htmlFor="rcp-cust" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Customer Name</label>
          <input id="rcp-cust" type="text" value={customerName} onChange={(e) => setCustomerName(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100" />
        </div>
        <div>
          <label htmlFor="rcp-num" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Receipt #</label>
          <input id="rcp-num" type="text" value={receiptNo} onChange={(e) => setReceiptNo(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono text-slate-900 dark:text-slate-100" />
        </div>
        <div>
          <label htmlFor="rcp-date" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Date</label>
          <input id="rcp-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono tabular-nums text-slate-900 dark:text-slate-100" />
        </div>
        <div>
          <label htmlFor="rcp-pay" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Payment Method</label>
          <input id="rcp-pay" type="text" value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100" />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-5 items-start">
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-600 dark:text-slate-400">Purchased Items</span>
            <button
              type="button"
              onClick={() => setItems((prev) => [...prev, { id: Date.now(), name: '', qty: 1, price: 0 }])}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              Add Item
            </button>
          </div>
          {items.map((item) => (
            <div key={item.id} className="grid grid-cols-[1fr_70px_90px_auto] gap-2 items-center rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-2">
              <input
                type="text"
                placeholder="Item description"
                value={item.name}
                onChange={(e) => setItems((prev) => prev.map((it) => (it.id === item.id ? { ...it, name: e.target.value } : it)))}
                className="rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2.5 py-1.5 text-xs text-slate-900 dark:text-slate-100"
              />
              <input
                type="number"
                min={0}
                value={item.qty}
                aria-label="Quantity"
                onChange={(e) => setItems((prev) => prev.map((it) => (it.id === item.id ? { ...it, qty: Number(e.target.value) } : it)))}
                className="rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2 py-1.5 text-xs font-mono tabular-nums text-slate-900 dark:text-slate-100"
              />
              <input
                type="number"
                min={0}
                step="0.01"
                value={item.price}
                aria-label="Unit price"
                onChange={(e) => setItems((prev) => prev.map((it) => (it.id === item.id ? { ...it, price: Number(e.target.value) } : it)))}
                className="rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2 py-1.5 text-xs font-mono tabular-nums text-slate-900 dark:text-slate-100"
              />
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

          <div className="grid grid-cols-2 gap-3 pt-2">
            <div>
              <label htmlFor="rcp-curr" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Currency</label>
              <select id="rcp-curr" value={currency} onChange={(e) => setCurrency(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100">
                {['$', '€', '£', '¥'].map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="rcp-tax" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Tax Rate (%)</label>
              <input id="rcp-tax" type="number" min={0} max={100} step="0.05" value={taxRate} onChange={(e) => setTaxRate(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono tabular-nums text-slate-900 dark:text-slate-100" />
            </div>
          </div>
        </div>

        {/* Thermal Receipt Preview */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-5 font-mono text-xs text-slate-800 dark:text-slate-200 space-y-2.5">
          <div className="text-center border-b border-dashed border-slate-300 dark:border-slate-700 pb-2.5">
            <p className="font-bold text-sm text-slate-900 dark:text-white">{storeName || 'Merchant'}</p>
            {storeAddress && <p className="text-[11px] text-slate-500 dark:text-slate-400">{storeAddress}</p>}
          </div>
          <div className="flex justify-between text-[11px] text-slate-500 dark:text-slate-400">
            <span>{receiptNo}</span>
            <span>{date}</span>
          </div>
          {customerName && <p className="text-[11px]">Customer: {customerName}</p>}
          <p className="text-[11px] border-b border-dashed border-slate-300 dark:border-slate-700 pb-2">Paid: {paymentMethod}</p>
          <div className="space-y-1">
            {items.map((it) => (
              <div key={it.id} className="flex justify-between gap-2">
                <span className="truncate">{it.qty}x {it.name || 'Item'}</span>
                <span className="tabular-nums shrink-0">{fmt(Math.max(0, it.qty) * Math.max(0, it.price))}</span>
              </div>
            ))}
          </div>
          <div className="border-t border-dashed border-slate-300 dark:border-slate-700 pt-2 space-y-1">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span className="tabular-nums">{fmt(totals.subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span>Tax ({totals.pct}%)</span>
              <span className="tabular-nums">{fmt(totals.tax)}</span>
            </div>
            <div className="flex justify-between font-bold text-sm text-slate-900 dark:text-white pt-1">
              <span>TOTAL</span>
              <span className="tabular-nums">{fmt(totals.total)}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={handleDownloadPdf} className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700">
          <Download className="w-4 h-4" aria-hidden="true" />
          Download Receipt PDF
        </button>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700"
        >
          <Printer className="w-4 h-4" aria-hidden="true" />
          Print Receipt
        </button>
        <button
          type="button"
          onClick={() => setItems([{ id: Date.now(), name: '', qty: 1, price: 0 }])}
          className="inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
          Reset Items
        </button>
      </div>
    </div>
  );
}
