import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\//, '')), '..');
const htmlPath = path.join(ROOT, 'android_security_game.html');
const outDir = path.join(ROOT, 'screenshots', 'android');
const fileUrl = pathToFileURL(htmlPath).href;

// Títulos de los 12 desafíos (orden c1..c12) para nombrar/loguear
const TITULOS = [
  'Almacenamiento Inseguro', 'Intent Injection', 'SSL Pinning Bypass', 'Permisos Excesivos',
  'Tapjacking', 'Backup Inseguro', 'WebView Injection', 'Root Detection Bypass',
  'Logging Sensible', 'Broadcast Inseguro', 'Criptografía Débil', 'Reverse Engineering',
];

const sleep = ms => new Promise(r => setTimeout(r, ms));

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 2 });
await page.goto(fileUrl, { waitUntil: 'networkidle' });
await sleep(800); // dejar cargar fuentes

const cards = page.locator('#vuln-grid .vuln-card');
const total = await cards.count();
console.log(`[Android] ${total} desafíos detectados.`);

for (let i = 0; i < total; i++) {
  const n = i + 1;
  // Abrir el desafío
  await cards.nth(i).click();
  const panel = page.locator('#challenge-panel');
  await panel.waitFor({ state: 'visible' });
  await sleep(300);

  // Click en la opción correcta
  await page.locator('#challenge-panel .opt[data-correct="true"]').first().click();

  // Esperar feedback verde
  await page.locator(`#challenge-panel .feedback.correct`).waitFor({ state: 'visible' });
  await sleep(450);

  const file = path.join(outDir, `desafio-${String(n).padStart(2, '0')}.png`);
  await panel.screenshot({ path: file });
  console.log(`  ✓ Desafío ${n} — ${TITULOS[i]} → ${path.basename(file)}`);

  await sleep(150);
}

// Captura final del HUD mostrando progreso 12/12
await page.evaluate(() => window.scrollTo(0, 0));
await sleep(300);
await page.locator('.app').screenshot({ path: path.join(outDir, 'hud-final.png'), clip: undefined }).catch(async () => {
  await page.screenshot({ path: path.join(outDir, 'hud-final.png') });
});
const done = await page.locator('#hud-done').textContent();
console.log(`[Android] HUD final: completados = ${done}`);

await browser.close();
console.log('[Android] Listo.');
