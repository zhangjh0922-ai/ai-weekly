// Offline check of the generated site, including search hits that aren't static links.
import { readFileSync, readdirSync } from 'node:fs';
import { join, posix, relative, resolve } from 'node:path';
import { ELEMENT_NODE, parse, walkSync } from 'ultrahtml';

const root = resolve(process.argv[2] || 'dist');
const base = new URL(process.env.BASE_PATH || '/', 'https://weekly.invalid');
if (!base.pathname.endsWith('/')) base.pathname += '/';
const read = file => readFileSync(join(root, file), 'utf8');
const files = new Set(readdirSync(root, { recursive: true, withFileTypes: true })
  .filter(item => item.isFile())
  .map(item => relative(root, join(item.parentPath, item.name)).replaceAll('\\', '/')));
const pages = new Map();
const links = [];
const errors = new Set();
const supported = new Set();

for (const file of files) {
  if (!file.endsWith('.html')) continue;
  const page = file.replace(/(^|\/)index\.html$/, '$1');
  const ids = new Set();
  pages.set(file, ids);
  walkSync(parse(read(file)), node => {
    if (node.type !== ELEMENT_NODE) return;
    const attrs = node.attributes;
    if (attrs.id) {
      if (ids.has(attrs.id)) errors.add(`${file} 重复 ID #${attrs.id}`);
      ids.add(attrs.id);
    }
    if (attrs['data-cap-model']) {
      for (const key of attrs['data-supports'].split(/\s+/)) if (key) supported.add(key);
    }
    for (const key of ['href', 'src', 'poster']) {
      if (attrs[key]) links.push([page, attrs[key].replaceAll('&amp;', '&')]);
    }
  });
}

let results = 0;
for (const index of ['search-index.json', 'search-sections.json']) {
  const entries = JSON.parse(read(index));
  if (!entries.length) errors.add(index + ' 没有搜索结果');
  for (const { href } of entries) links.push([index, href]);
  results += entries.length;
}
for (const [from, href] of links) {
  const url = new URL(href, new URL(from, base));
  if (url.origin !== base.origin) continue;
  const problem = reason => errors.add(`${from || '/'} → ${href}（${reason}）`);
  if (!url.pathname.startsWith(base.pathname)) {
    problem('超出部署路径');
    continue;
  }
  const path = decodeURIComponent(url.pathname.slice(base.pathname.length));
  const file = files.has(path) ? path : posix.join(path, 'index.html');
  if (!files.has(file)) {
    problem('文件不存在');
    continue;
  }
  const ids = pages.get(file);
  if (ids && url.hash && !ids.has(decodeURIComponent(url.hash.slice(1)))) problem('锚点不存在');
  if (file !== 'capabilities/index.html') continue;
  for (const model of url.searchParams.get('compare')?.split(',') ?? []) {
    if (!ids.has('model-' + model)) problem('图鉴缺少型号 ' + model);
  }
  const task = url.searchParams.get('supports');
  if (task && !supported.has(task)) problem('没有已确认支持该功能的型号');
}
console.log(`检查了 ${pages.size} 个页面、${results} 条搜索结果，发现 ${errors.size} 个问题。`);
if (errors.size) {
  console.error([...errors].join('\n'));
  process.exitCode = 1;
}
