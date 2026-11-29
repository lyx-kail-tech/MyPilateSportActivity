/// <reference types="node" />
// Exporte chaque pose en SVG + une planche PNG (si rsvg-convert est installé) dans docs/poses/.
// Usage : npm run render:poses
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { poseToSvg, resolvePose } from '../src/content/figure/geometry.ts';
import { POSES } from '../src/content/figure/poses.ts';

const out = join(import.meta.dirname, '..', 'docs', 'poses');
mkdirSync(out, { recursive: true });
const ids = Object.keys(POSES) as (keyof typeof POSES)[];
const cols = 4;
const cells: string[] = [];
ids.forEach((id, i) => {
  const svg = poseToSvg(resolvePose(POSES[id]));
  writeFileSync(join(out, `${id}.svg`), svg);
  const x = (i % cols) * 210;
  const y = Math.floor(i / cols) * 140;
  const inner = svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
  cells.push(
    `<g transform="translate(${x} ${y})"><rect width="200" height="120" fill="#fff" stroke="#ccc"/>${inner}<text x="4" y="12" font-size="9" font-family="sans-serif">${id}</text></g>`,
  );
});
const rows = Math.ceil(ids.length / cols);
const sheet = `<svg xmlns="http://www.w3.org/2000/svg" width="${cols * 210 * 2}" height="${rows * 140 * 2}" viewBox="0 0 ${cols * 210} ${rows * 140}"><rect width="100%" height="100%" fill="#f4f4f4"/>${cells.join('')}</svg>`;
writeFileSync(join(out, '_planche.svg'), sheet);
try {
  execFileSync('rsvg-convert', [join(out, '_planche.svg'), '-o', join(out, '_planche.png')]);
} catch {
  // rsvg-convert absent : seuls les SVG sont produits.
}
// eslint-disable-next-line no-console -- script de développement
console.log(`${ids.length} poses exportées dans ${out}`);
