import { useMemo, useState } from 'react';
import { ArrowLeftRight, Check, Copy, Download, RotateCcw, AlertCircle } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import { copyToClipboard, downloadBlob } from '@/src/utils/formatters';

type UnitCategory = 'length' | 'weight' | 'temperature' | 'area' | 'speed' | 'storage';

interface UnitDef {
  id: string;
  label: string;
  toBase: (v: number) => number;
  fromBase: (v: number) => number;
}

const UNIT_GROUPS: Record<UnitCategory, { title: string; units: UnitDef[] }> = {
  length: {
    title: 'Length (Base: Meter)',
    units: [
      { id: 'm', label: 'Meters (m)', toBase: (v) => v, fromBase: (v) => v },
      { id: 'km', label: 'Kilometers (km)', toBase: (v) => v * 1000, fromBase: (v) => v / 1000 },
      { id: 'cm', label: 'Centimeters (cm)', toBase: (v) => v / 100, fromBase: (v) => v * 100 },
      { id: 'mm', label: 'Millimeters (mm)', toBase: (v) => v / 1000, fromBase: (v) => v * 1000 },
      { id: 'mi', label: 'Miles (mi)', toBase: (v) => v * 1609.344, fromBase: (v) => v / 1609.344 },
      { id: 'yd', label: 'Yards (yd)', toBase: (v) => v * 0.9144, fromBase: (v) => v / 0.9144 },
      { id: 'ft', label: 'Feet (ft)', toBase: (v) => v * 0.3048, fromBase: (v) => v / 0.3048 },
      { id: 'in', label: 'Inches (in)', toBase: (v) => v * 0.0254, fromBase: (v) => v / 0.0254 },
    ],
  },
  weight: {
    title: 'Weight / Mass (Base: Kilogram)',
    units: [
      { id: 'kg', label: 'Kilograms (kg)', toBase: (v) => v, fromBase: (v) => v },
      { id: 'g', label: 'Grams (g)', toBase: (v) => v / 1000, fromBase: (v) => v * 1000 },
      { id: 'mg', label: 'Milligrams (mg)', toBase: (v) => v / 1e6, fromBase: (v) => v * 1e6 },
      { id: 'lb', label: 'Pounds (lb)', toBase: (v) => v * 0.45359237, fromBase: (v) => v / 0.45359237 },
      { id: 'oz', label: 'Ounces (oz)', toBase: (v) => v * 0.028349523125, fromBase: (v) => v / 0.028349523125 },
      { id: 't', label: 'Metric Tons (t)', toBase: (v) => v * 1000, fromBase: (v) => v / 1000 },
    ],
  },
  temperature: {
    title: 'Temperature',
    units: [
      { id: 'c', label: 'Celsius (°C)', toBase: (v) => v, fromBase: (v) => v },
      { id: 'f', label: 'Fahrenheit (°F)', toBase: (v) => ((v - 32) * 5) / 9, fromBase: (v) => (v * 9) / 5 + 32 },
      { id: 'k', label: 'Kelvin (K)', toBase: (v) => v - 273.15, fromBase: (v) => v + 273.15 },
    ],
  },
  area: {
    title: 'Area (Base: Square Meter)',
    units: [
      { id: 'sqm', label: 'Square Meters (m²)', toBase: (v) => v, fromBase: (v) => v },
      { id: 'sqkm', label: 'Square Kilometers (km²)', toBase: (v) => v * 1e6, fromBase: (v) => v / 1e6 },
      { id: 'sqft', label: 'Square Feet (ft²)', toBase: (v) => v * 0.09290304, fromBase: (v) => v / 0.09290304 },
      { id: 'acre', label: 'Acres', toBase: (v) => v * 4046.8564224, fromBase: (v) => v / 4046.8564224 },
      { id: 'ha', label: 'Hectares (ha)', toBase: (v) => v * 10000, fromBase: (v) => v / 10000 },
    ],
  },
  speed: {
    title: 'Speed (Base: m/s)',
    units: [
      { id: 'mps', label: 'Meters / sec (m/s)', toBase: (v) => v, fromBase: (v) => v },
      { id: 'kmh', label: 'Kilometers / hour (km/h)', toBase: (v) => v / 3.6, fromBase: (v) => v * 3.6 },
      { id: 'mph', label: 'Miles / hour (mph)', toBase: (v) => v * 0.44704, fromBase: (v) => v / 0.44704 },
      { id: 'kt', label: 'Knots (kn)', toBase: (v) => v * 0.514444, fromBase: (v) => v / 0.514444 },
    ],
  },
  storage: {
    title: 'Digital Storage (Binary IEC 1024)',
    units: [
      { id: 'b', label: 'Bytes (B)', toBase: (v) => v, fromBase: (v) => v },
      { id: 'kb', label: 'Kilobytes (KB / KiB)', toBase: (v) => v * 1024, fromBase: (v) => v / 1024 },
      { id: 'mb', label: 'Megabytes (MB / MiB)', toBase: (v) => v * 1024 ** 2, fromBase: (v) => v / 1024 ** 2 },
      { id: 'gb', label: 'Gigabytes (GB / GiB)', toBase: (v) => v * 1024 ** 3, fromBase: (v) => v / 1024 ** 3 },
      { id: 'tb', label: 'Terabytes (TB / TiB)', toBase: (v) => v * 1024 ** 4, fromBase: (v) => v / 1024 ** 4 },
    ],
  },
};

function formatConverted(num: number): string {
  if (!Number.isFinite(num)) return '—';
  if (Math.abs(num) >= 1e9 || (Math.abs(num) > 0 && Math.abs(num) < 1e-6)) {
    return num.toExponential(6);
  }
  return Number(num.toPrecision(8)).toString();
}

export default function UnitConverterTool({ tool }: { tool: ToolDefinition }) {
  const [category, setCategory] = useState<UnitCategory>('length');
  const [fromId, setFromId] = useState('m');
  const [toId, setToId] = useState('ft');
  const [rawValue, setRawValue] = useState('10');
  const [copied, setCopied] = useState(false);

  const group = UNIT_GROUPS[category];
  const fromUnit = group.units.find((u) => u.id === fromId) || group.units[0];
  const toUnit = group.units.find((u) => u.id === toId) || group.units[1] || group.units[0];

  const numericInput = Number(rawValue);
  const validInput = rawValue.trim() !== '' && Number.isFinite(numericInput);

  const convertedValue = useMemo(() => {
    if (!validInput) return NaN;
    const base = fromUnit.toBase(numericInput);
    return toUnit.fromBase(base);
  }, [validInput, numericInput, fromUnit, toUnit]);

  const handleCategoryChange = (nextCat: UnitCategory) => {
    setCategory(nextCat);
    const list = UNIT_GROUPS[nextCat].units;
    setFromId(list[0].id);
    setToId(list[1]?.id || list[0].id);
  };

  const resultLine = validInput
    ? `${rawValue} ${fromUnit.label} = ${formatConverted(convertedValue)} ${toUnit.label}`
    : '';

  const handleCopy = async () => {
    if (!resultLine) return;
    const ok = await copyToClipboard(resultLine);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-1.5">
        {(Object.keys(UNIT_GROUPS) as UnitCategory[]).map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => handleCategoryChange(cat)}
            className={`rounded-lg border px-3 py-1.5 text-xs font-medium capitalize transition-colors ${
              category === cat
                ? 'border-blue-600 bg-blue-600 text-white'
                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-11 gap-3 items-end">
        <div className="md:col-span-5 space-y-2">
          <label htmlFor="uc-val" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
            From Value ({tool.name})
          </label>
          <input
            id="uc-val"
            type="number"
            value={rawValue}
            onChange={(e) => setRawValue(e.target.value)}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm font-mono tabular-nums"
          />
          <select
            aria-label="Source unit"
            value={fromUnit.id}
            onChange={(e) => setFromId(e.target.value)}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
          >
            {group.units.map((u) => (
              <option key={u.id} value={u.id}>
                {u.label}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-1 flex justify-center pb-1">
          <button
            type="button"
            aria-label="Swap units"
            onClick={() => {
              const prevFrom = fromUnit.id;
              setFromId(toUnit.id);
              setToId(prevFrom);
            }}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <ArrowLeftRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="md:col-span-5 space-y-2">
          <span className="block text-xs font-medium text-slate-600 dark:text-slate-400">
            Converted Result
          </span>
          <div className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-3.5 py-2.5 text-sm font-mono tabular-nums font-semibold text-blue-600 dark:text-blue-400">
            {validInput ? formatConverted(convertedValue) : '—'}
          </div>
          <select
            aria-label="Target unit"
            value={toUnit.id}
            onChange={(e) => setToId(e.target.value)}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
          >
            {group.units.map((u) => (
              <option key={u.id} value={u.id}>
                {u.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {!validInput && (
        <div role="alert" className="flex items-center gap-2 rounded-lg border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-sm text-red-700 dark:text-red-300">
          <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Enter a valid numeric value to convert.</span>
        </div>
      )}

      {validInput && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
          <table className="w-full text-xs sm:text-sm">
            <thead className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
              <tr>
                <th className="px-4 py-2 text-left font-medium">{group.title}</th>
                <th className="px-4 py-2 text-right font-medium">Equivalent Value</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {group.units.map((u) => (
                <tr key={u.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="px-4 py-2 text-slate-700 dark:text-slate-300">{u.label}</td>
                  <td className="px-4 py-2 text-right font-mono tabular-nums font-medium text-slate-900 dark:text-white">
                    {formatConverted(u.fromBase(fromUnit.toBase(numericInput)))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          disabled={!resultLine}
          onClick={handleCopy}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {copied ? <Check className="w-4 h-4" aria-hidden="true" /> : <Copy className="w-4 h-4" aria-hidden="true" />}
          {copied ? 'Copied' : 'Copy Conversion'}
        </button>
        <button
          type="button"
          disabled={!resultLine}
          onClick={() => downloadBlob(new Blob([resultLine], { type: 'text/plain;charset=utf-8' }), `unit-conversion-${category}.txt`)}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          Download .TXT
        </button>
        <button
          type="button"
          onClick={() => setRawValue('10')}
          className="inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
          Reset
        </button>
      </div>
    </div>
  );
}
