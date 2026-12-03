// 发布前运行：npm run stamp。给 CSS/JS 加内容版本号，避免浏览器新旧文件混用。
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
const walk = d => readdirSync(d).flatMap(f => { const p = `${d}/${f}`; return statSync(p).isDirectory() ? walk(p) : p.endsWith('.js') ? [p] : []; });
const mods = walk('js').sort();
const v = createHash('sha256').update([...mods, 'css/style.css'].map(f => readFileSync(f)).join('')).digest('hex').slice(0, 8);
const map = JSON.stringify({ imports: Object.fromEntries(mods.filter(m => m !== 'js/app.js').map(m => [`./${m}`, `./${m}?v=${v}`])) });
let s = readFileSync('index.html', 'utf8');
s = s.replace(/<script type="importmap">.*?<\/script>\n/s, '');
s = s.replace(/href="css\/style\.css[^"]*"/, `href="css/style.css?v=${v}"`);
s = s.replace(/<script type="module" src="js\/app\.js[^"]*"><\/script>/, `<script type="importmap">${map}</script>\n<script type="module" src="js/app.js?v=${v}"></script>`);
writeFileSync('index.html', s);
console.log('version', v);
