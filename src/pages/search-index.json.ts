import { getCollection } from 'astro:content';
import { timeline } from '../lib/model-timeline';
import { capabilityGuides } from '../data/capability-guide';
import { isoDate, link } from '../lib/utils';

export interface SearchEntry {
  kind: '模型' | '概念' | '周报' | '功能';
  title: string;
  detail: string;
  href: string;
  aliases?: string[];
  keywords?: string;
}

export async function GET() {
  const [models, concepts, issues] = await Promise.all([
    getCollection('models'),
    getCollection('concepts'),
    getCollection('issues', ({ data }) => !data.draft),
  ]);

  // 只发布检索所需的公开字段。同等相关时，按各栏目原有顺序展示。
  const entries: SearchEntry[] = [];
  for (const { id, data } of issues.sort((a, b) => b.data.issue - a.data.issue)) {
    entries.push({
      kind: '周报',
      title: `第 ${data.issue} 期 · ${data.title}`,
      detail: [isoDate(data.date), ...data.tags].join(' · '),
      href: link(`/issues/${id}`),
      aliases: [id, `第${String(data.issue).padStart(2, '0')}期`],
      keywords: [data.range, data.summary, ...data.highlights].join(' '),
    });
  }
  for (const { id, data } of concepts) {
    entries.push({
      kind: '概念',
      title: data.title,
      detail: `${data.english} · ${data.category}`,
      href: link(`/concepts/${id}`),
      aliases: [id, data.english, ...data.aliases],
      keywords: data.summary,
    });
  }
  for (const guide of capabilityGuides) {
    entries.push({
      kind: '功能',
      title: guide.label,
      detail: guide.title,
      href: link(`/capabilities#${guide.id}`),
      aliases: [guide.id, guide.english],
      keywords: [guide.summary, guide.example, ...guide.steps].join(' '),
    });
  }
  for (const { data, label } of timeline(models)) {
    entries.push({
      kind: '模型',
      title: label ? data.name + ' · ' + label : data.name,
      detail: `${data.org} · ${data.date}`,
      href: link(`/models#${data.id}`),
      aliases: [data.id],
      keywords: [...data.tags, data.note].join(' '),
    });
  }
  return Response.json(entries);
}
