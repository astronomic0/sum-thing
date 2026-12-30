import { copyFileSync, mkdirSync } from 'node:fs';
import { build } from 'esbuild';

mkdirSync('dist/main', { recursive: true });

// ST_UPDATE_FEED and ST_AUTO_INSTALL exist only to test the updater locally.
// They are read at build time, so a released app cannot be redirected.
const feed = process.env.ST_UPDATE_FEED ?? 'https://api.github.com/repos/astronomic0/sum-thing/releases/latest';

for (const icon of ['trayTemplate.png', 'trayTemplate@2x.png']) copyFileSync(`public/${icon}`, `dist/main/${icon}`);

await build({
  entryPoints: ['apps/desktop/main.ts', 'apps/desktop/preload.ts'],
  outdir: 'dist/main',
  outExtension: { '.js': '.cjs' },
  bundle: true,
  platform: 'node',
  format: 'cjs',
  external: ['electron'],
  define: {
    __UPDATE_FEED__: JSON.stringify(feed),
    __AUTO_INSTALL__: String(process.env.ST_AUTO_INSTALL === '1'),
  },
});
