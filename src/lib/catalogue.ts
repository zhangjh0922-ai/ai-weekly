// Version numbers may contain nonbreaking hyphens, dots and mixed-width text.
export const simplify = (text: string) => text.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');

export function keywords(text: string) {
  return text.trim().split(/\s+/).map(simplify).filter(Boolean);
}

export function saveFilters(fields: Record<string, string>, clearHash = false) {
  const url = new URL(location.href);
  for (const [key, value] of Object.entries(fields)) {
    if (value) url.searchParams.set(key, value);
    else url.searchParams.delete(key);
  }
  if (clearHash) url.hash = '';
  if (url.href !== location.href) history.replaceState(history.state, '', url);
}

export function restoreFilters(fields: Record<string, HTMLSelectElement | HTMLInputElement>) {
  const params = new URLSearchParams(location.search);
  for (const [key, control] of Object.entries(fields)) {
    control.value = params.get(key) ?? '';
    if (control instanceof HTMLSelectElement && control.selectedIndex < 0) control.selectedIndex = 0;
  }
}
