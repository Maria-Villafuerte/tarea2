import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\//, '')), '..');
const htmlPath = path.join(ROOT, 'cyberstrike-2.html');
const outDir = path.join(ROOT, 'screenshots', 'cyberstrike');
const fileUrl = pathToFileURL(htmlPath).href;

const sleep = ms => new Promise(r => setTimeout(r, ms));

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 860 }, deviceScaleFactor: 2 });
await page.goto(fileUrl, { waitUntil: 'networkidle' });
await sleep(800);

const shot = name => page.screenshot({ path: path.join(outDir, name) });

// Click en un botón de herramienta/control por su texto y esperar a que el motor quede libre
async function clickTool(text) {
  const btn = page.locator('#tools-grid button', { hasText: text }).first();
  await btn.click();
  await sleep(200);
  await page.waitForFunction(() => GS && GS.busy === false, null, { timeout: 20000 });
}

const FASES = [
  { n: 1, tools: ['airodump-ng', 'airocrack-ng'] },
  { n: 2, tools: ['nmap -sS', 'nmap --script vuln'] },
  { n: 3, tools: ['gobuster', 'sqlmap'] },
  { n: 4, tools: ['linpeas.sh', 'proxychains'] },
  { n: 5, tools: ['nmap -p 1433,3306', 'hydra mssql'] },
];

console.log('[CyberStrike] === MODO ATACANTE ===');
for (const fase of FASES) {
  const before = await page.evaluate(() => GS.phase);
  for (const t of fase.tools) await clickTool(t);
  // Esperar a que la fase avance (o, en la última, a que llegue a 5)
  await page.waitForFunction(p => GS.phase > p, before, { timeout: 20000 });
  await sleep(700);
  await shot(`fase-${fase.n}.png`);
  console.log(`  ✓ Fase ${fase.n} completada → fase-${fase.n}.png`);
}

// Overlay de victoria del atacante
await page.locator('#overlay.show').waitFor({ state: 'visible', timeout: 20000 });
await sleep(500);
await shot('victoria-atacante.png');
console.log('  ✓ Victoria atacante → victoria-atacante.png');

console.log('[CyberStrike] === MODO DEFENSOR ===');
// Reiniciar partida
await page.locator('.action-btn.red', { hasText: 'Reiniciar' }).click();
await sleep(400);

// Activar dos defensas (WPA3 → AP, WAF → Web) para la demo de bloqueo
await page.locator('.mode-tab.def').click();
await sleep(300);
await page.locator('#tools-grid button', { hasText: 'WPA3' }).first().click();
await sleep(250);
await page.locator('#tools-grid button', { hasText: 'WAF Mod-Security' }).first().click();
await sleep(250);

// Volver a atacante e intentar atacar el AP protegido → ataque bloqueado
await page.locator('.mode-tab.atk').click();
await sleep(300);
await clickTool('airodump-ng');
await sleep(700);
await shot('defensa-bloqueo.png');
const blocked = await page.evaluate(() => GS.blocked);
console.log(`  ✓ Ataque bloqueado (ATAQUES BLOQ.=${blocked}) → defensa-bloqueo.png`);

// Volver a defensor y proteger todos los nodos críticos
await page.locator('.mode-tab.def').click();
await sleep(300);
// Controles restantes (wpa3 y waf ya activos). El último crítico dispara la victoria.
for (const c of ['Sintonizar reglas IDS', 'SIEM correlación', 'MFA VPN', 'EDR en endpoints',
                 'Parchar CVEs', 'Micro-segmentación', 'Hardening SQL']) {
  await page.locator('#tools-grid button', { hasText: c }).first().click();
  await sleep(250);
}
await sleep(500);

// Tabla "ESTADO DE DEFENSA" (panel derecho, no cubierto por el overlay)
await page.locator('#right-col').screenshot({ path: path.join(outDir, 'defensa-controles.png') });
console.log('  ✓ Estado de defensa (nodos protegidos) → defensa-controles.png');

// Overlay de victoria del defensor
await page.locator('#overlay.show').waitFor({ state: 'visible', timeout: 20000 });
await sleep(500);
await shot('victoria-defensor.png');
console.log('  ✓ Victoria defensor → victoria-defensor.png');

await browser.close();
console.log('[CyberStrike] Listo.');
