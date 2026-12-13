// A rough estimate for mixed Chinese and English prose, excluding URLs and the appendix.
export function readingMinutes(markdown = '') {
  const body = markdown.replace(/<!--[\s\S]*?-->|\]\([^)]+\)|https?:\/\/\S+/g, ' ');
  const han = body.match(/\p{Script=Han}/gu)?.length ?? 0;
  const words = body.match(/[a-z0-9]+(?:[-.][a-z0-9]+)*/gi)?.length ?? 0;
  return Math.max(1, Math.ceil(han / 350 + words / 220));
}

export function coverage(range: string, date: Date) {
  return range.replace(/(\d{4})-0?(\d+)-0?(\d+)/g, (_, year, month, day) =>
    `${year === String(date.getUTCFullYear()) ? '' : year + ' 年 '}${month} 月 ${day} 日`,
  ).replace(/\s*~\s*/, '至');
}
