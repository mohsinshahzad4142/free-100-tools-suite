const VOID_HTML_TAGS = new Set([
  'area',
  'base',
  'br',
  'col',
  'embed',
  'hr',
  'img',
  'input',
  'link',
  'meta',
  'param',
  'source',
  'track',
  'wbr',
]);

export function formatHtml(input: string, indentSpaces = 2): string {
  const src = input.trim();
  if (!src) return '';
  const unit = ' '.repeat(indentSpaces);

  // Tokenize HTML tags, comments, doctype, and text nodes while keeping <pre>/<script>/<style> content intact
  const tokens: string[] = [];
  let i = 0;
  while (i < src.length) {
    if (src[i] === '<') {
      if (src.startsWith('<!--', i)) {
        const end = src.indexOf('-->', i + 4);
        if (end === -1) {
          tokens.push(src.slice(i));
          break;
        }
        tokens.push(src.slice(i, end + 3));
        i = end + 3;
        continue;
      }

      // Find closing > respecting quoted attributes
      let j = i + 1;
      let quote: string | null = null;
      while (j < src.length) {
        const ch = src[j];
        if (quote) {
          if (ch === quote && src[j - 1] !== '\\') quote = null;
        } else if (ch === '"' || ch === "'") {
          quote = ch;
        } else if (ch === '>') {
          break;
        }
        j++;
      }
      const tag = src.slice(i, j + 1);
      tokens.push(tag);
      i = j + 1;

      // Preserve raw inner body for script/style/pre/textarea
      const openMatch = /^<(script|style|pre|textarea)\b/i.exec(tag);
      if (openMatch && !tag.endsWith('/>')) {
        const tagName = openMatch[1].toLowerCase();
        const closeRe = new RegExp(`</${tagName}\\s*>`, 'i');
        const rest = src.slice(i);
        const closeMatch = closeRe.exec(rest);
        if (closeMatch) {
          const inner = rest.slice(0, closeMatch.index);
          if (inner.trim()) {
            tokens.push(`__RAW__:${tagName}:${inner}`);
          }
          tokens.push(rest.slice(closeMatch.index, closeMatch.index + closeMatch[0].length));
          i += closeMatch.index + closeMatch[0].length;
        }
      }
    } else {
      const nextTag = src.indexOf('<', i);
      const text = nextTag === -1 ? src.slice(i) : src.slice(i, nextTag);
      const collapsed = text.replace(/\s+/g, ' ').trim();
      if (collapsed) tokens.push(collapsed);
      i = nextTag === -1 ? src.length : nextTag;
    }
  }

  const lines: string[] = [];
  let depth = 0;

  for (const tok of tokens) {
    if (tok.startsWith('__RAW__:')) {
      const firstColon = tok.indexOf(':', 8);
      const rawBody = tok.slice(firstColon + 1).trim();
      if (rawBody) {
        const bodyLines = rawBody.split(/\r?\n/);
        for (const bl of bodyLines) {
          lines.push(`${unit.repeat(depth)}${bl.trimEnd()}`);
        }
      }
      continue;
    }

    if (tok.startsWith('</')) {
      depth = Math.max(0, depth - 1);
      lines.push(`${unit.repeat(depth)}${tok}`);
      continue;
    }

    if (tok.startsWith('<!--') || /^<!doctype/i.test(tok)) {
      lines.push(`${unit.repeat(depth)}${tok}`);
      continue;
    }

    if (tok.startsWith('<')) {
      lines.push(`${unit.repeat(depth)}${tok}`);
      const tagMatch = /^<([a-zA-Z0-9-]+)/.exec(tok);
      const tagName = tagMatch ? tagMatch[1].toLowerCase() : '';
      const selfClosing = tok.endsWith('/>') || VOID_HTML_TAGS.has(tagName);
      if (!selfClosing && tagName) {
        depth++;
      }
      continue;
    }

    lines.push(`${unit.repeat(depth)}${tok}`);
  }

  return lines.join('\n');
}

export function minifyHtml(input: string, removeComments = true): string {
  const src = input.trim();
  if (!src) return '';

  // Protect script, style, pre, textarea blocks
  const protectedBlocks: string[] = [];
  let working = src.replace(/<(script|style|pre|textarea)\b[^>]*>[\s\S]*?<\/\1>/gi, (match) => {
    const idx = protectedBlocks.length;
    protectedBlocks.push(match);
    return `__PROTECTED_HTML_${idx}__`;
  });

  if (removeComments) {
    working = working.replace(/<!--(?!\[if)[\s\S]*?-->/g, '');
  }

  working = working
    .replace(/\s+/g, ' ')
    .replace(/>\s+</g, '><')
    .replace(/\s+>/g, '>')
    .replace(/<\s+/g, '<')
    .trim();

  protectedBlocks.forEach((block, idx) => {
    let replacement = block;
    const styleMatch = /^<style\b([^>]*)>([\s\S]*?)<\/style>$/i.exec(block);
    if (styleMatch) {
      replacement = `<style${styleMatch[1]}>${minifyCss(styleMatch[2])}</style>`;
    }
    const scriptMatch = /^<script\b([^>]*)>([\s\S]*?)<\/script>$/i.exec(block);
    if (scriptMatch && !/\bsrc=/i.test(scriptMatch[1])) {
      replacement = `<script${scriptMatch[1]}>${minifyJs(scriptMatch[2])}</script>`;
    }
    working = working.replace(`__PROTECTED_HTML_${idx}__`, replacement);
  });

  return working;
}

export function formatCss(input: string, indentSpaces = 2): string {
  const src = input.trim();
  if (!src) return '';
  const unit = ' '.repeat(indentSpaces);

  let out = '';
  let depth = 0;
  let i = 0;
  let lineStart = true;

  const pushIndent = () => {
    if (lineStart) {
      out += unit.repeat(depth);
      lineStart = false;
    }
  };

  while (i < src.length) {
    const ch = src[i];

    // Comments
    if (ch === '/' && src[i + 1] === '*') {
      const end = src.indexOf('*/', i + 2);
      const comment = end === -1 ? src.slice(i) : src.slice(i, end + 2);
      if (!lineStart) out += '\n';
      out += `${unit.repeat(depth)}${comment}\n`;
      lineStart = true;
      i = end === -1 ? src.length : end + 2;
      continue;
    }

    // Strings
    if (ch === '"' || ch === "'") {
      const q = ch;
      let j = i + 1;
      while (j < src.length && (src[j] !== q || src[j - 1] === '\\')) j++;
      pushIndent();
      out += src.slice(i, j + 1);
      i = j + 1;
      continue;
    }

    if (/\s/.test(ch)) {
      if (!lineStart && out[out.length - 1] !== ' ' && out[out.length - 1] !== '\n') {
        out += ' ';
      }
      i++;
      continue;
    }

    if (ch === '{') {
      out = out.trimEnd();
      out += ' {\n';
      depth++;
      lineStart = true;
      i++;
      continue;
    }

    if (ch === '}') {
      out = out.trimEnd();
      depth = Math.max(0, depth - 1);
      if (!lineStart) out += '\n';
      out += `${unit.repeat(depth)}}\n`;
      if (depth === 0) out += '\n';
      lineStart = true;
      i++;
      continue;
    }

    if (ch === ';') {
      out = out.trimEnd();
      out += ';\n';
      lineStart = true;
      i++;
      continue;
    }

    if (ch === ':' && depth > 0) {
      out = out.trimEnd();
      out += ': ';
      i++;
      while (i < src.length && /\s/.test(src[i])) i++;
      continue;
    }

    if (ch === ',' && depth === 0) {
      out = out.trimEnd();
      out += ',\n';
      lineStart = true;
      i++;
      continue;
    }

    pushIndent();
    out += ch;
    i++;
  }

  return out.replace(/\n{3,}/g, '\n\n').trim();
}

export function minifyCss(input: string): string {
  const src = input.trim();
  if (!src) return '';

  // Tokenize strings and comments so strings aren't corrupted
  let out = '';
  let i = 0;
  while (i < src.length) {
    const ch = src[i];
    if (ch === '/' && src[i + 1] === '*') {
      const end = src.indexOf('*/', i + 2);
      i = end === -1 ? src.length : end + 2;
      continue;
    }
    if (ch === '"' || ch === "'") {
      const q = ch;
      let j = i + 1;
      while (j < src.length && (src[j] !== q || src[j - 1] === '\\')) j++;
      out += src.slice(i, j + 1);
      i = j + 1;
      continue;
    }
    if (/\s/.test(ch)) {
      if (out.length > 0 && !/[\s{:;,>+~]$/.test(out)) {
        out += ' ';
      }
      i++;
      continue;
    }
    if ('{:;,}'.includes(ch)) {
      out = out.replace(/ +$/, '');
      if (ch === '}' && out.endsWith(';')) {
        out = out.slice(0, -1);
      }
      out += ch;
      i++;
      continue;
    }
    out += ch;
    i++;
  }
  return out.trim();
}

function isIdentChar(ch: string): boolean {
  return /[A-Za-z0-9_$]/.test(ch);
}

export function formatJs(input: string, indentSpaces = 2): string {
  const src = input.trim();
  if (!src) return '';
  const unit = ' '.repeat(indentSpaces);

  let out = '';
  let depth = 0;
  let parenDepth = 0;
  let lineStart = true;
  let i = 0;

  const ensureIndent = () => {
    if (lineStart) {
      out += unit.repeat(depth);
      lineStart = false;
    }
  };

  while (i < src.length) {
    const ch = src[i];
    const next = src[i + 1];

    // Line comment
    if (ch === '/' && next === '/') {
      const end = src.indexOf('\n', i);
      const comment = end === -1 ? src.slice(i) : src.slice(i, end);
      ensureIndent();
      out += comment.trimEnd() + '\n';
      lineStart = true;
      i = end === -1 ? src.length : end + 1;
      continue;
    }

    // Block comment
    if (ch === '/' && next === '*') {
      const end = src.indexOf('*/', i + 2);
      const comment = end === -1 ? src.slice(i) : src.slice(i, end + 2);
      ensureIndent();
      out += comment + '\n';
      lineStart = true;
      i = end === -1 ? src.length : end + 2;
      continue;
    }

    // String or template literal
    if (ch === '"' || ch === "'" || ch === '`') {
      const q = ch;
      let j = i + 1;
      while (j < src.length) {
        if (src[j] === '\\') {
          j += 2;
          continue;
        }
        if (src[j] === q) break;
        j++;
      }
      ensureIndent();
      out += src.slice(i, j + 1);
      i = j + 1;
      continue;
    }

    if (/\s/.test(ch)) {
      if (!lineStart && out.length > 0 && !/[\s(\[{!~]$/.test(out)) {
        out += ' ';
      }
      i++;
      continue;
    }

    if (ch === '(') parenDepth++;
    if (ch === ')') parenDepth = Math.max(0, parenDepth - 1);

    if (ch === '{') {
      out = out.trimEnd();
      if (!lineStart && out.length > 0 && !/[(\[=:,]$/.test(out)) {
        out += ' ';
      } else if (lineStart) {
        ensureIndent();
      }
      out += '{\n';
      depth++;
      lineStart = true;
      i++;
      continue;
    }

    if (ch === '}') {
      out = out.trimEnd();
      depth = Math.max(0, depth - 1);
      if (!lineStart) out += '\n';
      out += `${unit.repeat(depth)}}`;
      // Peek next non-space token for else / catch / finally / ; / ) / ,
      let k = i + 1;
      while (k < src.length && /\s/.test(src[k])) k++;
      const lookahead = src.slice(k, k + 8);
      if (/^(else|catch|finally|[;,)\]])/.test(lookahead)) {
        out += ' ';
        lineStart = false;
      } else {
        out += '\n';
        lineStart = true;
      }
      i++;
      continue;
    }

    if (ch === ';' && parenDepth === 0) {
      out = out.trimEnd();
      out += ';\n';
      lineStart = true;
      i++;
      continue;
    }

    if (ch === ',' ) {
      out = out.trimEnd();
      out += ', ';
      i++;
      while (i < src.length && /\s/.test(src[i])) i++;
      continue;
    }

    ensureIndent();
    out += ch;
    i++;
  }

  return out
    .split('\n')
    .map((l) => l.trimEnd())
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function minifyJs(input: string): string {
  const src = input.trim();
  if (!src) return '';

  let out = '';
  let i = 0;

  while (i < src.length) {
    const ch = src[i];
    const next = src[i + 1];

    // Line comment
    if (ch === '/' && next === '/') {
      const end = src.indexOf('\n', i);
      i = end === -1 ? src.length : end + 1;
      if (out.length > 0 && !/[;{}\n]$/.test(out)) out += '\n';
      continue;
    }

    // Block comment
    if (ch === '/' && next === '*') {
      const end = src.indexOf('*/', i + 2);
      i = end === -1 ? src.length : end + 2;
      continue;
    }

    // String or template literal
    if (ch === '"' || ch === "'" || ch === '`') {
      const q = ch;
      let j = i + 1;
      while (j < src.length) {
        if (src[j] === '\\') {
          j += 2;
          continue;
        }
        if (src[j] === q) break;
        j++;
      }
      out += src.slice(i, j + 1);
      i = j + 1;
      continue;
    }

    if (/\s/.test(ch)) {
      // Collapse whitespace; keep a single space only when separating adjacent identifier/number chars or +/- pairs
      let j = i + 1;
      while (j < src.length && /\s/.test(src[j])) j++;
      const prevChar = out[out.length - 1] || '';
      const nextChar = src[j] || '';
      const needSpace =
        (isIdentChar(prevChar) && isIdentChar(nextChar)) ||
        (prevChar === '+' && nextChar === '+') ||
        (prevChar === '-' && nextChar === '-');
      if (needSpace) {
        out += ' ';
      }
      i = j;
      continue;
    }

    out += ch;
    i++;
  }

  return out.trim();
}

export function byteMetrics(source: string, output: string) {
  const originalBytes = new Blob([source]).size;
  const resultBytes = new Blob([output]).size;
  const savedBytes = Math.max(0, originalBytes - resultBytes);
  const pct = originalBytes > 0 ? Math.round((savedBytes / originalBytes) * 100) : 0;
  return { originalBytes, resultBytes, savedBytes, pct };
}
