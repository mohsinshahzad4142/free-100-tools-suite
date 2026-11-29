import { useCallback, useEffect, useState } from 'react';
import { Check, Copy, Download, RefreshCw, ShieldAlert, ShieldCheck, AlertCircle } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import { copyToClipboard, downloadBlob } from '@/src/utils/formatters';

interface PasswordOptions {
  length: number;
  upper: boolean;
  lower: boolean;
  numbers: boolean;
  symbols: boolean;
}

function getRandomInt(max: number): number {
  const array = new Uint32Array(1);
  const limit = Math.floor(0xffffffff / max) * max;
  let val = 0;
  do {
    crypto.getRandomValues(array);
    val = array[0];
  } while (val >= limit);
  return val % max;
}

function createPassword(opts: PasswordOptions): string {
  const pools: string[] = [];
  if (opts.upper) pools.push('ABCDEFGHIJKLMNOPQRSTUVWXYZ');
  if (opts.lower) pools.push('abcdefghijklmnopqrstuvwxyz');
  if (opts.numbers) pools.push('0123456789');
  if (opts.symbols) pools.push('!@#$%^&*()-_=+[]{};:,.<>?');

  if (pools.length === 0) return '';
  const allChars = pools.join('');
  const chars: string[] = [];

  // Guarantee at least one character from each enabled pool
  for (const pool of pools) {
    if (chars.length < opts.length) {
      chars.push(pool[getRandomInt(pool.length)]);
    }
  }

  while (chars.length < opts.length) {
    chars.push(allChars[getRandomInt(allChars.length)]);
  }

  // Fisher-Yates shuffle via Web Crypto
  for (let i = chars.length - 1; i > 0; i--) {
    const j = getRandomInt(i + 1);
    const tmp = chars[i];
    chars[i] = chars[j];
    chars[j] = tmp;
  }

  return chars.join('');
}

function computeStrength(opts: PasswordOptions): { bits: number; label: string; colorClass: string; pct: number } {
  let poolSize = 0;
  if (opts.upper) poolSize += 26;
  if (opts.lower) poolSize += 26;
  if (opts.numbers) poolSize += 10;
  if (opts.symbols) poolSize += 24;
  if (poolSize === 0) return { bits: 0, label: 'Invalid', colorClass: 'bg-red-600', pct: 0 };

  const bits = Math.round(opts.length * Math.log2(poolSize));
  if (bits < 45) return { bits, label: 'Weak', colorClass: 'bg-red-600', pct: 25 };
  if (bits < 65) return { bits, label: 'Moderate', colorClass: 'bg-amber-500', pct: 55 };
  if (bits < 90) return { bits, label: 'Strong', colorClass: 'bg-blue-600', pct: 80 };
  return { bits, label: 'Very Strong', colorClass: 'bg-emerald-600', pct: 100 };
}

export default function PasswordGeneratorTool({ tool }: { tool: ToolDefinition }) {
  const [opts, setOpts] = useState<PasswordOptions>({
    length: 16,
    upper: true,
    lower: true,
    numbers: true,
    symbols: true,
  });
  const [password, setPassword] = useState('');
  const [copied, setCopied] = useState(false);

  const hasPool = opts.upper || opts.lower || opts.numbers || opts.symbols;

  const regenerate = useCallback(
    (nextOpts: PasswordOptions = opts) => {
      setPassword(createPassword(nextOpts));
    },
    [opts]
  );

  useEffect(() => {
    regenerate(opts);
  }, [opts, regenerate]);

  const strength = computeStrength(opts);

  const handleCopy = async () => {
    if (!password) return;
    const ok = await copyToClipboard(password);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 sm:p-5 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <code className="font-mono text-base sm:text-lg font-semibold text-slate-900 dark:text-white break-all select-all">
            {password || 'Select at least one character set'}
          </code>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={!hasPool}
              onClick={() => regenerate()}
              aria-label={`Generate new password for ${tool.name}`}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50"
            >
              <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
              New
            </button>
            <button
              type="button"
              disabled={!password}
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {copied ? <Check className="w-3.5 h-3.5" aria-hidden="true" /> : <Copy className="w-3.5 h-3.5" aria-hidden="true" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
        </div>

        <div className="space-y-1.5 pt-1">
          <div className="flex items-center justify-between text-xs">
            <span className="inline-flex items-center gap-1.5 font-medium text-slate-700 dark:text-slate-300">
              {strength.bits >= 65 ? (
                <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
              ) : (
                <ShieldAlert className="w-4 h-4 text-amber-600 dark:text-amber-400" aria-hidden="true" />
              )}
              Strength: {strength.label}
            </span>
            <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
              ~{strength.bits} bits entropy
            </span>
          </div>
          <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <div className={`h-full transition-all ${strength.colorClass}`} style={{ width: `${strength.pct}%` }} />
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-4">
        <div>
          <div className="flex justify-between text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
            <label htmlFor="pw-len">Password Length</label>
            <span className="font-mono tabular-nums text-slate-900 dark:text-white">{opts.length} characters</span>
          </div>
          <input
            id="pw-len"
            type="range"
            min={6}
            max={64}
            value={opts.length}
            onChange={(e) => setOpts((o) => ({ ...o, length: Number(e.target.value) }))}
            className="w-full accent-blue-600"
          />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          {(
            [
              ['upper', 'Uppercase (A–Z)'],
              ['lower', 'Lowercase (a–z)'],
              ['numbers', 'Numbers (0–9)'],
              ['symbols', 'Symbols (!@#$...)'],
            ] as const
          ).map(([key, label]) => (
            <label
              key={key}
              className="flex items-center gap-2 rounded-lg border border-slate-200 dark:border-slate-800 px-3 py-2.5 cursor-pointer text-slate-700 dark:text-slate-300"
            >
              <input
                type="checkbox"
                checked={opts[key]}
                onChange={(e) => setOpts((o) => ({ ...o, [key]: e.target.checked }))}
                className="accent-blue-600"
              />
              <span>{label}</span>
            </label>
          ))}
        </div>
      </div>

      {!hasPool && (
        <div role="alert" className="flex items-center gap-2 rounded-lg border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-sm text-red-700 dark:text-red-300">
          <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Enable at least one character type to generate a password.</span>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          disabled={!password}
          onClick={() => downloadBlob(new Blob([password], { type: 'text/plain;charset=utf-8' }), 'generated-password.txt')}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          Download .TXT
        </button>
        <button
          type="button"
          onClick={() => setOpts({ length: 16, upper: true, lower: true, numbers: true, symbols: true })}
          className="inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          Reset Defaults
        </button>
      </div>
    </div>
  );
}
