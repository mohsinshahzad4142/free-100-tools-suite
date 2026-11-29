interface AdPlaceholderProps {
  slot: 'leaderboard' | 'in-content' | 'sidebar';
  className?: string;
}

const SLOT_SPECS: Record<
  AdPlaceholderProps['slot'],
  { label: string; minHeightClass: string; dimensions: string }
> = {
  leaderboard: {
    label: 'Advertisement · Responsive Banner Slot',
    minHeightClass: 'min-h-[90px]',
    dimensions: '728 × 90 / Responsive',
  },
  'in-content': {
    label: 'Advertisement · In-Article Responsive Slot',
    minHeightClass: 'min-h-[110px]',
    dimensions: 'Responsive Display',
  },
  sidebar: {
    label: 'Advertisement · Vertical Slot',
    minHeightClass: 'min-h-[250px]',
    dimensions: '300 × 250',
  },
};

export function AdPlaceholder({ slot, className = '' }: AdPlaceholderProps) {
  const spec = SLOT_SPECS[slot];

  return (
    <aside
      aria-label="Reserved advertisement placement"
      className={`w-full rounded-xl border border-dashed border-slate-200 dark:border-slate-800 bg-slate-100/60 dark:bg-slate-900/40 flex flex-col items-center justify-center px-4 py-3 text-center select-none ${spec.minHeightClass} ${className}`}
    >
      <span className="text-[11px] font-medium tracking-wide text-slate-500 dark:text-slate-400">
        {spec.label}
      </span>
      <span className="mt-0.5 text-[11px] font-mono tabular-nums text-slate-400 dark:text-slate-500">
        Reserved AdSense Container ({spec.dimensions})
      </span>
    </aside>
  );
}
