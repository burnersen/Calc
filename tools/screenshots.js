/**
 * Calc – Bilder für die README (docs/de, docs/en) und fürs Installationsfenster (app/shots) erzeugen.
 * Braucht Node.js und Playwright mit Chromium. Danach verkleinert PHP (GD) die PNG-Dateien.
 *
 *   node tools/screenshots.js && php tools/shrink-png.php docs app/shots
 *   ONLY=einfach,regler node tools/screenshots.js   (nur diese Bilder)
 */
'use strict';
const { chromium, devices } = require('playwright');
const http = require('http');
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.png': 'image/png', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' };

const phone = Object.assign({}, devices['iPhone 13'], { deviceScaleFactor: 2 }); delete phone.defaultBrowserType;
const phoneLand = Object.assign({}, phone, { viewport: { width: 844, height: 390 } });
const desk = { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 };

// Beispielrechnungen (erfunden)
const FILL = {
    basic: ['1', '2', '4', '8', 'dot', '5', '*', '1', '9', 'pct', '='],
    sci: ['fn:sin', '3', '0', 'rp', '+', 'fn:sqrt', '2', 'rp', '*', 'const:pi', '='],
    office: { title: { de: 'Materialeinkauf', en: 'Supplies' }, keys: ['1', '2', '4', '9', 'dot', '9', '0', '+', '3', '8', '9', 'dot', '5', '0', '+', '7', '5', '+', 'S', '2', '4', 'dot', '9', '9', '*', '3', '=', '+', 'T'] },
};

const SHOTS = [
    // name, Gerät, Modus, Design, Extra
    ['einfach', phone, 'basic', 'klassik'],
    ['wissenschaftlich', phone, 'sci', 'schule'],
    ['buero', phone, 'office', 'papier'],
    ['nacht', phone, 'sci', 'nacht'],
    ['aurora', phone, 'basic', 'aurora'],
    ['retro', phone, 'basic', 'retro'],
    ['kontrast', phone, 'office', 'kontrast'],
    ['designs', phone, 'basic', 'klar', 'picker'],
    ['farbmischer', phone, 'basic', 'klar', 'mixer'],
    ['streifen', phone, 'office', 'klar', 'linemenu'],
    ['quer', phoneLand, 'sci', 'schule'],
    ['computer', desk, 'office', 'klar'],
    ['computer-wissenschaftlich', desk, 'sci', 'aurora'],
    ['werkzeuge', phone, 'office', 'sand', 'tools'],
    ['salbei', phone, 'basic', 'salbei'],
    ['ozean', phone, 'sci', 'ozean'],
    ['mokka', phone, 'office', 'mokka'],
    ['lavendel', phone, 'basic', 'lavendel'],
    ['graphit', phone, 'basic', 'graphit'],
    ['klassik', phone, 'sci', 'klassik'],
    ['solar', phone, 'sci', 'solar'],
    ['grafik', phone, 'basic', 'grafik'],
    ['achtziger', phone, 'office', 'lcd'],
    ['rechenblatt', phone, 'sheet', 'klar'],
    ['datum', phone, 'date', 'papier'],
    ['umrechner', phone, 'units', 'ozean'],
    ['graph', phone, 'graph', 'nacht', 'graph'],
    ['computer-graph', desk, 'graph', 'klar', 'graph'],
    ['waehrung', phone, 'units', 'klassik', 'fx'],
    ['hintergrund', phone, 'basic', 'nacht', 'bg'],
    ['quer-einfach', phoneLand, 'basic', 'klassik'],
    ['regler', phone, 'basic', 'klassik', 'peek'],
    ['waehrung-buero', phone, 'office', 'klassik', 'fxtool'],
];

// Beispielkurse für die Bilder (erfunden, ungefähr wie Ende 2026), damit kein echter Abruf nötig ist
// nur einzelne Bilder: ONLY=regler,waehrung node tools/screenshots.js
const ONLY = process.env.ONLY ? process.env.ONLY.split(',') : null;

const FX = { date: '2026-12-11', base: 'EUR', rates: { USD: 1.0812, GBP: 0.8435, CHF: 0.9391, JPY: 162.5, PLN: 4.27, CZK: 25.1, DKK: 7.46, SEK: 11.42, NOK: 11.7, HUF: 391.2, TRY: 37.1, AUD: 1.65, CAD: 1.49 } };

function serve() {
    return new Promise(res => {
        const srv = http.createServer((req, rsp) => {
            let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
            if (p.endsWith('/')) p += 'index.html';
            const f = path.join(ROOT, p);
            if (!f.startsWith(ROOT) || !fs.existsSync(f)) { rsp.writeHead(404); return rsp.end(); }
            rsp.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' });
            fs.createReadStream(f).pipe(rsp);
        });
        srv.listen(0, '127.0.0.1', () => res(srv));
    });
}

(async () => {
    const srv = await serve();
    const B = 'http://127.0.0.1:' + srv.address().port + '/';
    const br = await chromium.launch();
    for (const lang of ['de', 'en']) {
        const dir = path.join(ROOT, 'docs', lang);
        fs.mkdirSync(dir, { recursive: true });
        for (const [name, dev, mode, theme, extra] of SHOTS) {
            if (ONLY && !ONLY.includes(name)) continue;
            const ctx = await br.newContext(Object.assign({}, dev, { locale: lang === 'de' ? 'de-DE' : 'en-GB', serviceWorkers: 'block', colorScheme: 'light' }));
            const page = await ctx.newPage();
            await page.route(/frankfurter/, r => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(FX) }));
            await page.goto(B);
            await page.waitForSelector('.view.on .k');
            await page.evaluate(([mode, theme, FILL, lang]) => {
                Calc.app.set({ theme, lang });
                Calc.app.setMode(mode, true);
                for (const m of ['basic', 'sci']) { const v = Calc.app.views[m]; for (const k of FILL[m]) v.press(k); }
                const o = Calc.app.views.office;
                o.o.setTitle(FILL.office.title[lang]);
                for (const k of FILL.office.keys) o.press(k);
                for (const k of ['1', '9', 'dot', '9', '9']) o.press(k);
                const v = Calc.app.views.office.o;
                const l = v.lines.find(x => x.v === '75');
                if (l) v.setNote(l.ev + ':' + l.i, lang === 'de' ? 'Schrauben' : 'Screws');
                const l2 = v.lines.find(x => x.v === '1249.9');
                if (l2) v.setNote(l2.ev + ':' + l2.i, lang === 'de' ? 'Holz' : 'Wood');
                Calc.app.refresh();
            }, [mode, theme, FILL, lang]);
            await page.evaluate(() => document.fonts.ready);
            if (extra === 'picker') await page.evaluate(() => Calc.theme.picker());
            if (extra === 'mixer') {
                await page.evaluate(() => Calc.theme.mixer());
                await page.waitForTimeout(300);
                await page.click('.mix .mrow >> nth=5');
                await page.waitForTimeout(200);
                await page.evaluate(() => { const i = document.querySelector('.mix-ed input[type=color]'); i.value = '#0d9488'; i.dispatchEvent(new Event('input')); });
            }
            if (extra === 'tools') {
                await page.evaluate(() => { const o = Calc.app.views.office; o.setEntry('2380'); o.openTools(); });
                await page.click('dialog.sheet .tool-tabs button >> nth=3');
            }
            if (extra === 'graph') {
                await page.fill('.xg-in >> nth=1', 'sin x');
                await page.waitForTimeout(400);
                await page.click('.xg-pt >> nth=2');
            }
            if (extra === 'peek') {
                // Farbmischer, Gleich-Taste gewählt, Farbton-Regler wird gerade gezogen: das Fenster ist weg, nur der Regler bleibt
                await page.evaluate(() => Calc.theme.mixer());
                await page.waitForTimeout(300);
                await page.click('.mix .mrow:has-text("Gleich"), .mix .mrow:has-text("Equals")');
                await page.waitForTimeout(200);
                await page.evaluate(() => {
                    const r = document.querySelector('.mix-ed .sl.hue input');
                    r.value = 140; r.dispatchEvent(new Event('input'));
                    r.closest('.sl').classList.add('peeking');
                    document.documentElement.classList.add('peeking');
                });
            }
            if (extra === 'fxtool') {
                await page.evaluate(() => Calc.fx.refresh(true));
                await page.waitForTimeout(300);
                await page.evaluate(() => { Calc.store.set('tools', { tool: 'fx', v: { fxC: 'USD', fxA: '1250' } }); Calc.app.views.office.openTools(); });
                await page.waitForTimeout(300);
                await page.click('.tool-ecb .btn');
                await page.fill('.tool-form input[aria-label="Betrag"], .tool-form input[aria-label="Amount"]', lang === 'de' ? '1250' : '1250');
                await page.waitForTimeout(400);
                await page.evaluate(() => { for (let e = document.querySelector('.tool-out'); e; e = e.parentElement) if (e.scrollHeight > e.clientHeight + 2) e.scrollTop = e.scrollHeight; });
            }
            if (extra === 'fx') {
                await page.click('.xu-cats button >> nth=0');
                await page.fill('.xu-in .xu-val', '250');
                await page.waitForTimeout(600);
            }
            if (extra === 'bg') {
                // ein erfundenes Bild: weicher Abendhimmel mit Hügeln, im Browser gemalt
                await page.evaluate(() => {
                    const cv = document.createElement('canvas'); cv.width = 900; cv.height = 1600;
                    const g = cv.getContext('2d');
                    const sky = g.createLinearGradient(0, 0, 0, 1600);
                    sky.addColorStop(0, '#1b2a5a'); sky.addColorStop(.45, '#8a4f8f'); sky.addColorStop(.7, '#f2995e'); sky.addColorStop(1, '#2d1b3d');
                    g.fillStyle = sky; g.fillRect(0, 0, 900, 1600);
                    g.fillStyle = '#ffe7b0'; g.beginPath(); g.arc(620, 1020, 90, 0, 7); g.fill();
                    for (const [y, c] of [[1120, '#5b3a6b'], [1240, '#3e2752'], [1380, '#24173a']]) {
                        g.fillStyle = c; g.beginPath(); g.moveTo(0, 1600);
                        for (let x = 0; x <= 900; x += 30) g.lineTo(x, y + Math.sin(x / 140 + y) * 60);
                        g.lineTo(900, 1600); g.fill();
                    }
                    Calc.store.set('bgimg', cv.toDataURL('image/jpeg', .85));
                    Calc.app.set({ bgImg: true, bgVeil: 25 });
                });
            }
            if (extra === 'linemenu') { await page.evaluate(() => { const el = [...document.querySelectorAll('#v-office .tl')].find(e => e._line && e._line.v === '75'); el.click(); }); }
            await page.waitForTimeout(500);
            await page.screenshot({ path: path.join(dir, name + '.png') });
            if (lang === 'de' && name === 'einfach') { fs.mkdirSync(path.join(ROOT, 'app/shots'), { recursive: true }); await page.screenshot({ path: path.join(ROOT, 'app/shots/narrow.png') }); }
            if (lang === 'de' && name === 'computer') await page.screenshot({ path: path.join(ROOT, 'app/shots/wide.png'), scale: 'css' });
            console.log('docs/' + lang + '/' + name + '.png');
            await ctx.close();
        }
    }
    await br.close();
    srv.close();
})();
