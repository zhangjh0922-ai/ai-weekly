import type { CollectionEntry } from 'astro:content';
import updates from '../../data/model-updates.json';

type Model = CollectionEntry<'models'>;
type TimelineItem = Model & { originalId?: string; label?: string };

// Preserve the original release and anchor when availability changes later.
export function timeline(releases: Model[]): TimelineItem[] {
  const byId = new Map(releases.map((model) => [model.data.id, model]));
  const ids = new Set(byId.keys());
  const events = updates.map(({ model, label, ...info }): TimelineItem => {
    const source = byId.get(model);
    const id = model + '-update-' + info.date;
    if (!source || ids.has(id) || info.date < source.data.date || !/^https:\/\//.test(info.url)) {
      throw new Error('Invalid timeline event: ' + id);
    }
    ids.add(id);
    const { name, org } = source.data;
    return { ...source, id, originalId: model, label, data: { id, name, org, ...info } };
  });
  return [...releases, ...events].sort((a, b) => b.data.date.localeCompare(a.data.date));
}
