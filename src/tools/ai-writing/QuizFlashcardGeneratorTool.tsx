import { useMemo, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, Copy, Download, RotateCcw, Shuffle } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import { copyToClipboard, downloadBlob } from '@/src/utils/formatters';
import { PromptNotice } from '@/src/components/PromptNotice';

interface Card {
  id: number;
  term: string;
  definition: string;
}

const SAMPLE_NOTES = `Idempotency: Producing the same result whether an operation is applied once or multiple times.
CAP Theorem: A distributed data store can guarantee at most two of Consistency, Availability, and Partition Tolerance.
Backpressure: Slowing down a data producer when a downstream consumer cannot keep up with incoming throughput.
Connection Pool: A cache of reusable database connections maintained to reduce handshake overhead.`;

function parseNotesToCards(raw: string): Card[] {
  const lines = raw
    .split('\n')
    .map((l) => l.replace(/^[-*•\d.)\s]+/, '').trim())
    .filter(Boolean);

  const cards: Card[] = [];
  for (const line of lines) {
    const colonIdx = line.indexOf(':');
    const arrowIdx = line.indexOf('->');
    if (arrowIdx > 1) {
      cards.push({ id: cards.length + 1, term: line.slice(0, arrowIdx).trim(), definition: line.slice(arrowIdx + 2).trim() });
    } else if (colonIdx > 1 && colonIdx < 80) {
      cards.push({ id: cards.length + 1, term: line.slice(0, colonIdx).trim(), definition: line.slice(colonIdx + 1).trim() });
    } else if (line.includes(' - ')) {
      const idx = line.indexOf(' - ');
      cards.push({ id: cards.length + 1, term: line.slice(0, idx).trim(), definition: line.slice(idx + 3).trim() });
    }
  }
  return cards;
}

export default function QuizFlashcardGeneratorTool({ tool }: { tool: ToolDefinition }) {
  const [notes, setNotes] = useState(SAMPLE_NOTES);
  const [mode, setMode] = useState<'flashcards' | 'quiz'>('flashcards');
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [seed, setSeed] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, string>>({});
  const [copied, setCopied] = useState(false);

  const cards = useMemo(() => {
    const parsed = parseNotesToCards(notes);
    if (seed === 0) return parsed;
    const copy = [...parsed];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = (i * 7 + seed) % (i + 1);
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }, [notes, seed]);

  const safeIndex = cards.length > 0 ? Math.min(cardIndex, cards.length - 1) : 0;
  const activeCard = cards[safeIndex];

  const quizQuestions = useMemo(() => {
    if (cards.length < 2) return [];
    return cards.map((card, idx) => {
      const distractors = cards
        .filter((c) => c.id !== card.id)
        .slice(0, 3)
        .map((c) => c.definition);
      const allOptions = [card.definition, ...distractors];
      // Deterministic rotation so correct answer isn't always first
      const shift = (idx + 1) % allOptions.length;
      const rotated = [...allOptions.slice(shift), ...allOptions.slice(0, shift)];
      return { card, options: rotated };
    });
  }, [cards]);

  const csvExport = useMemo(
    () => cards.map((c) => `"${c.term.replace(/"/g, '""')}","${c.definition.replace(/"/g, '""')}"`).join('\n'),
    [cards]
  );

  const handleCopy = async () => {
    if (!cards.length) return;
    const text = cards.map((c, i) => `${i + 1}. ${c.term}: ${c.definition}`).join('\n');
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="space-y-5">
      <PromptNotice message="100% Client-Side Study Deck & Quiz Maker: Parses 'Term: Definition' or 'Concept -> Answer' lines locally into interactive flashcards, self-quizzes, and Anki-compatible CSV exports." />

      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label htmlFor="qfg-notes" className="text-xs font-medium text-slate-600 dark:text-slate-400">
            Study Notes (Use &ldquo;Term: Definition&rdquo; or &ldquo;Question -&gt; Answer&rdquo; per line) — {tool.name}
          </label>
          <span className="font-mono tabular-nums text-xs text-slate-500 dark:text-slate-400">
            {cards.length} cards parsed
          </span>
        </div>
        <textarea
          id="qfg-notes"
          rows={5}
          value={notes}
          onChange={(e) => {
            setNotes(e.target.value);
            setCardIndex(0);
            setFlipped(false);
            setSelectedAnswers({});
          }}
          placeholder="Term: Definition (one per line)"
          className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3.5 text-sm focus:border-blue-600 focus:outline-none"
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          {(
            [
              ['flashcards', 'Interactive Flashcards'],
              ['quiz', 'Multiple-Choice Quiz'],
            ] as const
          ).map(([k, label]) => (
            <button
              key={k}
              type="button"
              onClick={() => setMode(k)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                mode === k ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm' : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <button
          type="button"
          disabled={cards.length < 2}
          onClick={() => {
            setSeed((s) => s + 1);
            setCardIndex(0);
            setFlipped(false);
          }}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-medium hover:border-blue-500 disabled:opacity-50"
        >
          <Shuffle className="w-3.5 h-3.5" aria-hidden="true" />
          Shuffle Deck
        </button>
      </div>

      {cards.length === 0 ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-8 text-center text-xs text-slate-500 dark:text-slate-400">
          Add at least one line formatted like <span className="font-mono">Term: Definition</span> above to build flashcards.
        </div>
      ) : mode === 'flashcards' && activeCard ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-6 space-y-4">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span className="font-mono tabular-nums">Card {safeIndex + 1} of {cards.length}</span>
            <span>{flipped ? 'Answer / Definition' : 'Prompt / Term'}</span>
          </div>
          <button
            type="button"
            onClick={() => setFlipped((f) => !f)}
            className="w-full min-h-36 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 text-center flex flex-col items-center justify-center hover:border-blue-500 transition-colors"
          >
            <p className="text-base sm:text-lg font-semibold text-slate-900 dark:text-white leading-relaxed">
              {flipped ? activeCard.definition : activeCard.term}
            </p>
            <span className="mt-3 text-xs text-blue-600 dark:text-blue-400">
              Click card to flip
            </span>
          </button>
          <div className="flex items-center justify-between">
            <button
              type="button"
              disabled={safeIndex === 0}
              onClick={() => { setCardIndex((i) => Math.max(0, i - 1)); setFlipped(false); }}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-medium disabled:opacity-40"
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              Previous
            </button>
            <button
              type="button"
              disabled={safeIndex >= cards.length - 1}
              onClick={() => { setCardIndex((i) => Math.min(cards.length - 1, i + 1)); setFlipped(false); }}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-medium disabled:opacity-40"
            >
              Next
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {quizQuestions.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400">Add at least 2 cards to generate a multiple-choice quiz.</p>
          ) : (
            quizQuestions.map(({ card, options }, qIdx) => {
              const picked = selectedAnswers[card.id];
              return (
                <div key={card.id} className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-2.5">
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">
                    {qIdx + 1}. Which definition matches &ldquo;{card.term}&rdquo;?
                  </p>
                  <div className="space-y-1.5">
                    {options.map((opt) => {
                      const isSelected = picked === opt;
                      const isCorrect = opt === card.definition;
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setSelectedAnswers((prev) => ({ ...prev, [card.id]: opt }))}
                          className={`w-full text-left rounded-lg border px-3 py-2 text-xs transition-colors ${
                            !picked
                              ? 'border-slate-200 dark:border-slate-800 hover:border-blue-500'
                              : isSelected && isCorrect
                                ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200'
                                : isSelected && !isCorrect
                                  ? 'border-red-400 bg-red-50 dark:bg-red-950/40 text-red-800 dark:text-red-200'
                                  : isCorrect
                                    ? 'border-emerald-500/60 text-emerald-700 dark:text-emerald-300'
                                    : 'border-slate-200 dark:border-slate-800 opacity-70'
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <button type="button" disabled={!cards.length} onClick={handleCopy} className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50">
          {copied ? <Check className="w-4 h-4" aria-hidden="true" /> : <Copy className="w-4 h-4" aria-hidden="true" />}
          {copied ? 'Copied Deck' : 'Copy Flashcards'}
        </button>
        <button
          type="button"
          disabled={!cards.length}
          onClick={() => downloadBlob(new Blob([csvExport], { type: 'text/csv;charset=utf-8' }), 'flashcards-anki.csv')}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          Download Anki .CSV
        </button>
        <button
          type="button"
          onClick={() => {
            setNotes('');
            setSelectedAnswers({});
            setCardIndex(0);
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
