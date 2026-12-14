interface AdSlotProps {
  slot: 'leaderboard' | 'in-content' | 'sidebar';
  className?: string;
}

const SLOT_SPECS: Record<
  AdSlotProps['slot'],
  { label: string; minHeightClass: string; dimensions: string }
> = {
  leaderboard: {
    label: 'Advertisement',
    minHeightClass: 'min-h-[96px]',
    dimensions: 'Responsive Leaderboard · 728 × 90',
  },
  'in-content': {
    label: 'Advertisement',
    minHeightClass: 'min-h-[120px]',
    dimensions: 'Responsive In-Article · Auto',
  },
  sidebar: {
    label: 'Advertisement',
    minHeightClass: 'min-h-[250px]',
    dimensions: 'Medium Rectangle · 300 × 250',
  },
};

/**
 * CLS-safe Google AdSense reserved ad container with fixed minimum height
 * to guarantee zero Cumulative Layout Shift during page load.
 */
export function AdSlot({ slot, className = '' }: AdSlotProps) {
  const spec = SLOT_SPECS[slot];

  return (
    <aside
      aria-label="Advertisement container"
      data-ad-slot={slot}
      className={`w-full rounded-xl border border-dashed border-slate-200 dark:border-slate-800 bg-slate-100/60 dark:bg-slate-900/40 flex flex-col items-center justify-center px-4 py-3 text-center select-none ${spec.minHeightClass} ${className}`}
    >
      <span className="text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
        {spec.label}
      </span>
      <span className="mt-0.5 text-[11px] font-mono tabular-nums text-slate-400 dark:text-slate-500">
        CLS-Safe Ad Container ({spec.dimensions})
      </span>
    </aside>
  );
}
