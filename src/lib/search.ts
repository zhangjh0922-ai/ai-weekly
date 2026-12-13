import { simplify as normalize } from './catalogue';

export interface SearchEntry {
  kind: '模型' | '概念' | '周报' | '功能';
  title: string;
  detail: string;
  href: string;
  aliases?: string[];
  keywords?: string;
}

// Match a model across punctuation and spacing, including full-width input.
export function prepare(entry: SearchEntry, section = false) {
  return {
    entry, section,
    title: normalize(entry.title),
    aliases: (entry.aliases ?? []).map(normalize),
    detail: normalize(entry.detail),
    keywords: normalize(entry.keywords ?? ''),
  };
}

export function queryTerms(value: string) {
  // Also allow "苹果AI", "Claude电脑操作" and their spaced variants.
  const full = normalize(value);
  if (/^第?\d+期$/.test(full)) return { full, words: [full] };
  const words = value.normalize('NFKC')
    .replace(/(\p{Script=Han})(?=[a-z\d])|([a-z\d])(?=\p{Script=Han})/giu, '$1$2 ')
    .split(/\s+/).map(normalize).filter(Boolean);
  return { full, words };
}

type Query = ReturnType<typeof queryTerms>;
type Document = ReturnType<typeof prepare>;

// Allow small gaps in abbreviated model names, e.g. "kimi31" for "Kimi K3.1".
function fuzzy(name: string, term: string) {
  if (term.length < 4 || !/^[a-z0-9]+$/.test(term)) return false;
  const start = name.indexOf(term[0]);
  if (start === -1) return false;
  let pos = start;
  for (const char of term) {
    const next = name.indexOf(char, pos);
    if (next === -1 || next - start >= term.length + 3) return false;
    pos = next + 1;
  }
  return true;
}

function score(item: Document, { full, words }: Query) {
  if (item.title === full) return 100;
  if (item.aliases.includes(full)) return item.entry.kind === '功能' ? 96 : 95;
  if (item.title.startsWith(full)) return 90;
  if (item.title.includes(full)) return 80;
  if (item.aliases.some((name) => name.includes(full))) return 75;
  if (item.detail.includes(full)) return item.section ? 49 : 60;
  if (item.entry.kind === '模型' && fuzzy(item.title, full)) return 42;
  if (item.keywords.includes(full)) return 35;
  let total = 0;
  for (const word of words) {
    if (item.title.includes(word)) total += item.section ? 52 : 70;
    else if (item.aliases.some((name) => name.includes(word))) total += 65;
    else if (item.detail.includes(word)) total += item.section ? 32 : 45;
    else if (item.keywords.includes(word) || item.entry.kind === word) total += 20;
    else if (item.entry.kind === '模型' && fuzzy(item.title, word)) total += 14;
    else return 0;
  }
  return total / words.length;
}

export function search(index: Document[], query: Query) {
  if (!query.full) return [];
  const hits = index.map((item) => ({ item, rank: score(item, query) }))
    .filter(({ rank }) => rank > 0).sort((a, b) => b.rank - a.rank);
  // Issue introductions share their URL with the main result.
  const seen = new Set<string>();
  return hits.flatMap(({ item }) => {
    if (seen.has(item.entry.href)) return [];
    seen.add(item.entry.href);
    return [item.entry];
  });
}

// Map normalized matches back to their original display text. No query or
// article HTML is injected into the DOM. Cut long excerpts around the match.
export function excerpt(text: string, query: Query, maxLength = Infinity) {
  const compact = normalize(text);
  let start = compact.indexOf(query.full);
  let length = query.full.length;
  if (start < 0) {
    for (const word of query.words) {
      start = compact.indexOf(word);
      if (start >= 0) {
        length = word.length;
        break;
      }
    }
  }
  if (start < 0 || !length) return [text.length > maxLength ? text.slice(0, maxLength) + '…' : text];
  let offset = 0;
  let from = 0;
  let to = 0;
  for (const ch of text) {
    offset += normalize(ch).length;
    to += ch.length;
    if (offset <= start) from = to;
    if (offset >= start + length) break;
  }
  let left = Number.isFinite(maxLength) ? Math.max(0, from - 10) : 0;
  if (left > 0) {
    const nearby = text.slice(left, from);
    const split = nearby.search(/[。？！；，、]\s*[^。？！；，、]*$/);
    if (split >= 0) left += split + 1;
    while (left < from && /\s/.test(text[left])) left++;
  }
  const right = Math.max(to, left + maxLength);
  return [
    (left ? '…' : '') + text.slice(left, from),
    text.slice(from, to),
    text.slice(to, right) + (right < text.length ? '…' : ''),
  ];
}
