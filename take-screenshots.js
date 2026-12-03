// Emberfall Colony screenshots: 4 shots, 1280x720 JPEG, each <= 256 KiB.
const { chromium } = require('playwright-core');
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const ROOT = '/home/hatch/workspace/makefun/colony-sim-game';
const PORT = 8138;
const CHROME = '/home/hatch/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome';
const SHOTS = [
  { name: '1-title.jpg', query: '?shot=title&seed=1' },
  { name: '2-build.jpg', query: '?shot=build&seed=1' },
  { name: '3-winter.jpg', query: '?shot=winter&seed=1' },
  { name: '4-stats.jpg', query: '?shot=stats&seed=1' },
];

(async () => {
  const server = spawn('node', ['serve.ts', '--port', String(PORT)], { cwd: ROOT, stdio: 'pipe' });
  await new Promise(r => setTimeout(r, 1200));
  const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  for (const s of SHOTS) {
    await page.goto(`http://localhost:${PORT}/${s.query}`, { waitUntil: 'load' });
    await page.waitForTimeout(1500);
    let quality = 80;
    let buf;
    for (;;) {
      buf = await page.screenshot({ type: 'jpeg', quality, clip: { x: 0, y: 0, width: 1280, height: 720 } });
      if (buf.length <= 262144 || quality <= 30) break;
      quality -= 10;
    }
    fs.writeFileSync(path.join(ROOT, 'screenshots', s.name), buf);
    console.log(`${s.name}: ${buf.length} bytes (quality ${quality})`);
  }
  console.log('page errors:', errors.length ? errors.join(' | ') : 'none');
  await browser.close();
  server.kill();
})().catch(e => { console.error('SHOT CRASH', e); process.exit(2); });
