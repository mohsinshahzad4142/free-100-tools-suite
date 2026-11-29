import { useMemo, useState } from 'react';
import DOMPurify from 'dompurify';
import { Check, Copy, Download, RotateCcw } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import { copyToClipboard, downloadBlob } from '@/src/utils/formatters';

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderInlineMarkdown(text: string): string {
  let out = escapeHtml(text);
  // Inline code first so formatting inside backticks is untouched
  const codeSegments: string[] = [];
  out = out.replace(/`([^`]+)`/g, (_, code) => {
    const idx = codeSegments.length;
    codeSegments.push(`<code class="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-800 font-mono text-[0.85em]">${code}</code>`);
    return `__INLINE_CODE_${idx}__`;
  });

  // Links [label](url) - allow only safe http/https/mailto/relative URLs
  out = out.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, rawHref) => {
    const href = rawHref.trim();
    const isSafe = /^(https?:\/\/|mailto:|\/|#)/i.test(href);
    const cleanHref = isSafe ? href : '#';
    return `<a href="${cleanHref}" target="_blank" rel="noopener noreferrer" class="text-blue-600 dark:text-blue-400 underline">${label}</a>`;
  });

  out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  out = out.replace(/\*([^*]+)\*/g, '<em>$1</em>');
  out = out.replace(/~~([^~]+)~~/g, '<del>$1</del>');

  codeSegments.forEach((seg, idx) => {
    out = out.replace(`__INLINE_CODE_${idx}__`, seg);
  });
  return out;
}

function markdownToSafeHtml(md: string): string {
  const lines = md.replace(/\r\n/g, '\n').split('\n');
  const html: string[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Fenced code block
    if (line.trim().startsWith('```')) {
      const lang = escapeHtml(line.trim().slice(3).trim());
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(escapeHtml(lines[i]));
        i++;
      }
      html.push(
        `<pre class="rounded-lg bg-slate-900 text-slate-100 p-3.5 font-mono text-xs overflow-x-auto my-3"><code${lang ? ` data-lang="${lang}"` : ''}>${codeLines.join('\n')}</code></pre>`
      );
      i++;
      continue;
    }

    // Horizontal rule
    if (/^\s*([-*_])\1{2,}\s*$/.test(line)) {
      html.push('<hr class="my-4 border-slate-200 dark:border-slate-800" />');
      i++;
      continue;
    }

    // Headings
    const headingMatch = /^(#{1,6})\s+(.+)$/.exec(line);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const sizeCls =
        level === 1
          ? 'text-2xl font-bold mt-4 mb-2'
          : level === 2
            ? 'text-xl font-bold mt-4 mb-2'
            : level === 3
              ? 'text-lg font-semibold mt-3 mb-1.5'
              : 'text-base font-semibold mt-3 mb-1';
      html.push(`<h${level} class="${sizeCls}">${renderInlineMarkdown(headingMatch[2])}</h${level}>`);
      i++;
      continue;
    }

    // Blockquote
    if (line.startsWith('>')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].startsWith('>')) {
        quoteLines.push(renderInlineMarkdown(lines[i].replace(/^>\s?/, '')));
        i++;
      }
      html.push(`<blockquote class="pl-4 italic text-slate-600 dark:text-slate-300 border-l-2 border-slate-300 dark:border-slate-700 my-3">${quoteLines.join('<br />')}</blockquote>`);
      continue;
    }

    // GFM Table
    if (line.includes('|') && i + 1 < lines.length && /^\s*\|?[\s:-]+\|/.test(lines[i + 1])) {
      const parseRow = (row: string) =>
        row
          .trim()
          .replace(/^\|/, '')
          .replace(/\|$/, '')
          .split('|')
          .map((c) => c.trim());

      const headers = parseRow(line);
      i += 2; // skip header + separator
      const rows: string[][] = [];
      while (i < lines.length && lines[i].includes('|') && lines[i].trim() !== '') {
        rows.push(parseRow(lines[i]));
        i++;
      }
      html.push(
        `<div class="overflow-x-auto my-3"><table class="w-full text-xs border border-slate-200 dark:border-slate-800"><thead><tr class="bg-slate-100 dark:bg-slate-900">${headers
          .map((h) => `<th class="px-3 py-2 text-left font-semibold border-b border-slate-200 dark:border-slate-800">${renderInlineMarkdown(h)}</th>`)
          .join('')}</tr></thead><tbody>${rows
          .map(
            (r) =>
              `<tr class="border-b border-slate-100 dark:border-slate-800">${r
                .map((c) => `<td class="px-3 py-2">${renderInlineMarkdown(c)}</td>`)
                .join('')}</tr>`
          )
          .join('')}</tbody></table></div>`
      );
      continue;
    }

    // Unordered / Task list
    if (/^\s*[-*+]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*[-*+]\s+/.test(lines[i])) {
        const raw = lines[i].replace(/^\s*[-*+]\s+/, '');
        const taskMatch = /^\[( |x|X)\]\s+(.*)$/.exec(raw);
        if (taskMatch) {
          const checked = taskMatch[1].toLowerCase() === 'x';
          items.push(
            `<li class="list-none flex items-center gap-2"><input type="checkbox" disabled ${checked ? 'checked' : ''} /><span>${renderInlineMarkdown(taskMatch[2])}</span></li>`
          );
        } else {
          items.push(`<li>${renderInlineMarkdown(raw)}</li>`);
        }
        i++;
      }
      html.push(`<ul class="list-disc pl-5 space-y-1 my-2">${items.join('')}</ul>`);
      continue;
    }

    // Ordered list
    if (/^\s*\d+\.\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        items.push(`<li>${renderInlineMarkdown(lines[i].replace(/^\s*\d+\.\s+/, ''))}</li>`);
        i++;
      }
      html.push(`<ol class="list-decimal pl-5 space-y-1 my-2">${items.join('')}</ol>`);
      continue;
    }

    if (!line.trim()) {
      i++;
      continue;
    }

    const para: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !/^(#{1,6}\s|```|>|\s*[-*+]\s|\s*\d+\.\s|\s*([-*_])\1{2,}\s*$)/.test(lines[i])
    ) {
      para.push(renderInlineMarkdown(lines[i]));
      i++;
    }
    html.push(`<p class="my-2 leading-relaxed">${para.join(' ')}</p>`);
  }

  return DOMPurify.sanitize(html.join('\n'), {
    USE_PROFILES: { html: true },
    FORBID_TAGS: ['script', 'style', 'iframe', 'object', 'embed'],
  });
}

const SAMPLE_MD = `# ToolDeck Release Notes

Write **GitHub-Flavored Markdown** on the left and inspect sanitized HTML on the right.

## Checklist
- [x] Zero server uploads
- [x] Live split-pane preview
- [ ] Export clean HTML

| Format | Engine | Status |
| --- | --- | --- |
| Markdown | DOMPurify | Ready |
| Exports | Blob API | Ready |

\`\`\`ts
const status = '100% client-side';
\`\`\`
`;

export default function MarkdownPreviewerTool({ tool }: { tool: ToolDefinition }) {
  const [markdown, setMarkdown] = useState(SAMPLE_MD);
  const [copied, setCopied] = useState(false);

  const safeHtml = useMemo(() => markdownToSafeHtml(markdown), [markdown]);

  const handleCopy = async () => {
    if (!safeHtml) return;
    const ok = await copyToClipboard(safeHtml);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label htmlFor="mdp-in" className="text-xs font-medium text-slate-600 dark:text-slate-400">
              Markdown Editor — {tool.name}
            </label>
            <span className="font-mono tabular-nums text-xs text-slate-500 dark:text-slate-400">
              {markdown.length} chars
            </span>
          </div>
          <textarea
            id="mdp-in"
            rows={14}
            value={markdown}
            onChange={(e) => setMarkdown(e.target.value)}
            placeholder="Write Markdown here..."
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3.5 text-xs font-mono text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none"
          />
        </div>

        <div>
          <span className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
            Sanitized Live Preview
          </span>
          <div
            className="h-[342px] overflow-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-4 text-sm text-slate-800 dark:text-slate-200"
            dangerouslySetInnerHTML={{ __html: safeHtml }}
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button type="button" disabled={!safeHtml} onClick={handleCopy} className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50">
          {copied ? <Check className="w-4 h-4" aria-hidden="true" /> : <Copy className="w-4 h-4" aria-hidden="true" />}
          {copied ? 'Copied HTML' : 'Copy Sanitized HTML'}
        </button>
        <button
          type="button"
          disabled={!safeHtml}
          onClick={() =>
            downloadBlob(
              new Blob([`<!doctype html><html><body style="font-family:system-ui;max-width:760px;margin:40px auto;padding:0 16px;">${safeHtml}</body></html>`], {
                type: 'text/html;charset=utf-8',
              }),
              'markdown-export.html'
            )
          }
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          Download .HTML
        </button>
        <button type="button" onClick={() => setMarkdown('')} className="inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800">
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
          Clear
        </button>
      </div>
    </div>
  );
}
