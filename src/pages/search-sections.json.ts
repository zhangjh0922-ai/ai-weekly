import { getCollection } from 'astro:content';
import type { SearchEntry } from '../lib/search';
import { link } from '../lib/utils';

// Only search published prose. Keep actual heading IDs from the rendered Markdown
// so links survive punctuation, duplicate headings and changes to slug generation.
function plainText(html: string) {
  return html
    .replace(/<!--[\s\S]*?-->|<(script|style|pre)\b[^>]*>[\s\S]*?<\/\1>/gi, '')
    .replace(/<\/?(?:a|strong|em|code|span)\b[^>]*>/gi, '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ').trim();
}

export async function GET() {
  const issues = await getCollection('issues', ({ data }) => !data.draft);
  const sections: SearchEntry[] = [];
  for (const { id, data, rendered } of issues.sort((a, b) => b.data.issue - a.data.issue)) {
    const html = rendered?.html ?? '';
    const headings = html.matchAll(/<h([23])\b[^>]*\bid="([^"]+)"[^>]*>([\s\S]*?)<\/h\1>/g);
    let start = 0;
    let title = '开篇';
    let hash = '';
    const add = (end: number) => {
      const keywords = plainText(html.slice(start, end));
      if (!keywords) return;
      sections.push({
        kind: '周报',
        title: `第 ${data.issue} 期 · ${title}`,
        href: link('/issues/' + id) + hash,
        detail: keywords,
      });
    };
    for (const h of headings) {
      add(h.index);
      start = h.index + h[0].length;
      hash = '#' + h[2];
      title = plainText(h[3]).replace(/^\d+\.\s*/, '');
    }
    add(html.length);
  }
  return Response.json(sections);
}
