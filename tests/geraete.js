/**
 * Calc – Bedienbarkeit auf Geräten prüfen (Handy, Tablet, Rechner, hoch und quer). Braucht Node.js und Playwright mit Chromium.
 * Startet selbst einen kleinen Webserver für den Ordner, kein PHP nötig.
 *
 *   node tests/geraete.js
 *   DEVS="iPhone SE,Pixel 7" THEMES="klar,schule" SHOTS=1 OUT=/tmp/geraete node tests/geraete.js
 *
 * Meldet pro Gerät, Modus und Design:
 *   overflow  – etwas ragt über den Bildschirm hinaus oder die Seite scrollt
 *   small     – Tasten kleiner als 40 px (am Rechner 32 px): schwer zu treffen
 *   clipped   – Beschriftung passt nicht auf die Taste
 *   input     – ein Eingabefeld ist sichtbar oder hat den Fokus (am Handy klappt sonst die Tastatur auf)
 *   errors    – JavaScript-Fehler
 * Zum Schluss: Offline-Test (Seite laden, Netz aus, neu laden, rechnen).
 */
'use strict';
const { chromium, devices } = require('playwright');
const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const OUT = (process.env.OUT || require('os').tmpdir() + '/calc-geraete') + '/';
const SHOTS = !!process.env.SHOTS;
const DEVS = (process.env.DEVS || 'iPhone SE,iPhone 15 Pro Max,Pixel 7,Galaxy S9+,Galaxy Tab S4,iPad Mini,iPad (gen 7),iPad Pro 11,Desktop,Desktop FHD,Laptop').split(',');
const THEMES = (process.env.THEMES || 'klar,nacht,aurora,schule,retro,papier,kontrast,salbei,sand,lavendel,ozean,graphit,mokka,klassik,solar,grafik,lcd').split(',');
const MODES = (process.env.MODES || 'basic,sci,office,sheet,date,units,graph').split(',');
const EXTRA = ['sheet', 'date', 'units', 'graph'];
fs.mkdirSync(OUT, { recursive: true });

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.png': 'image/png', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json', '.json': 'application/json' };
function serve() {
    return new Promise(res => {
        const srv = http.createServer((req, rsp) => {
            let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
            if (p.endsWith('/')) p += 'index.html';
            const f = path.join(ROOT, p);
            if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { rsp.writeHead(404); return rsp.end(); }
            rsp.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
            fs.createReadStream(f).pipe(rsp);
        });
        srv.listen(0, '127.0.0.1', () => res(srv));
    });
}

function devOpts(dn, land) {
    let o;
    if (dn === 'Desktop') o = { viewport: { width: 1440, height: 900 } };
    else if (dn === 'Desktop FHD') o = { viewport: { width: 1920, height: 1080 } };
    else if (dn === 'Laptop') o = { viewport: { width: 1280, height: 680 } };
    else o = Object.assign({}, devices[dn]);
    delete o.defaultBrowserType;
    if (land && o.viewport) o.viewport = { width: o.viewport.height, height: o.viewport.width };
    return o;
}

async function check(page, mode) {
    return page.evaluate(mode => {
        const out = { overflow: [], small: [], clipped: [], input: [] };
        const W = innerWidth, H = innerHeight;
        const de = document.documentElement;
        if (de.scrollWidth > W + 1 || de.scrollHeight > H + 1) out.overflow.push('Seite ' + de.scrollWidth + '×' + de.scrollHeight);
        const view = document.getElementById('v-' + mode);
        const desk = !matchMedia('(pointer: coarse)').matches;
        for (const el of view.querySelectorAll('.k, .disp, .tape, .chip, .xv-card, .xv-head, .xg-tools')) {
            const r = el.getBoundingClientRect();
            if (r.width === 0) continue;
            if (r.left < -1 || r.top < -1 || r.right > W + 1 || r.bottom > H + 1) out.overflow.push((el.dataset.k || el.className) + ' ' + Math.round(r.right) + '/' + Math.round(r.bottom));
            if (el.classList.contains('k')) {
                const min = desk ? 32 : 40;
                const st = getComputedStyle(el, '::before');
                const fh = r.height - (parseFloat(st.top) || 0) - (parseFloat(st.bottom) || 0);
                if (r.width < min || fh < (desk ? 26 : 30)) out.small.push(el.dataset.k + ' ' + Math.round(r.width) + '×' + Math.round(fh));
                const lb = el.querySelector('.lb');
                if (lb && lb.scrollWidth > lb.clientWidth + 2) out.clipped.push(el.dataset.k);
            }
        }
        for (const el of document.querySelectorAll('.bar button')) {
            const r = el.getBoundingClientRect();
            if (r.width && (r.left < -1 || r.right > W + 1)) out.overflow.push('Kopfzeile ' + el.className);
        }
        // Extras: Ergebnisse im Rechenblatt stehen auf der Höhe ihrer Zeile, der Graph hat eine Zeichenfläche
        if (mode === 'sheet') {
            const lines = view.querySelectorAll('.xs-mirror > div'), res = view.querySelectorAll('.xs-r');
            if (!res.length) out.overflow.push('Rechenblatt ohne Ergebnisse');
            const r2 = view.querySelector('.xs-mirror > div:nth-child(2)'), first = res[0];
            if (r2 && first && Math.abs(r2.getBoundingClientRect().top - first.getBoundingClientRect().top) > 1) out.overflow.push('Ergebnis nicht auf Zeilenhöhe');
            if (!lines.length) out.overflow.push('Spiegel leer');
        }
        if (mode === 'graph') { const c = view.querySelector('canvas'); if (!c || c.width < 100 || c.height < 100) out.small.push('Graph ' + (c && c.width + '×' + c.height)); }
        const extra = ['sheet', 'date', 'units', 'graph'].includes(mode);
        for (const i of extra ? [] : document.querySelectorAll('input, textarea, select')) {
            const r = i.getBoundingClientRect();
            if (r.width > 0 && r.height > 0) out.input.push(i.outerHTML.slice(0, 60));
        }
        if (document.activeElement && /INPUT|TEXTAREA/.test(document.activeElement.tagName)) out.input.push('Fokus');
        return out;
    }, mode);
}

(async () => {
    const srv = await serve();
    const B = 'http://127.0.0.1:' + srv.address().port + '/';
    const br = await chromium.launch();
    const report = [];
    let problems = 0;
    for (const dn of DEVS) {
        for (const land of /Desktop|Laptop/.test(dn) ? [false] : [false, true]) {
            const ctx = await br.newContext(Object.assign(devOpts(dn, land), { serviceWorkers: 'block' }));
            const page = await ctx.newPage();
            const errors = [];
            page.on('pageerror', e => errors.push(e.message));
            page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
            await page.goto(B);
            await page.waitForSelector('.view.on .k');
            for (const theme of THEMES) {
                await page.evaluate(th => { Calc.app.set({ theme: th }); }, theme);
                for (const mode of MODES) {
                    await page.evaluate(m => Calc.app.setMode(m, true), mode);
                    // etwas eintippen, damit die Anzeige gefüllt ist
                    await page.evaluate(m => {
                        const v = Calc.app.views[m];
                        if (!v.press) { v.render(); return; }
                        if (m === 'office') { if (!v.o.lines.length) for (const k of '1250+899+S4*3=+T'.replace(/\*/g, '*').split('')) v.press(k === 'S' ? 'S' : k === 'T' ? 'T' : k); }
                        else if (!v.calc.history.length) { for (const k of (m === 'sci' ? ['fn:sin', '3', '0', 'rp', '+', 'fn:sqrt', '2', 'rp', '='] : ['1', '2', '3', '4', '+', '5', '6', '7', '*', '8', '='])) v.press(k); }
                        v.render();
                    }, mode);
                    await page.waitForTimeout(60);
                    const r = await check(page, mode);
                    const name = dn + (land ? ' quer' : '') + ' · ' + mode + ' · ' + theme;
                    const bad = Object.entries(r).filter(([, v]) => v.length);
                    if (bad.length) { problems++; report.push(name + ': ' + bad.map(([k, v]) => k + ' ' + v.slice(0, 6).join(', ')).join(' | ')); }
                    if (SHOTS) await page.screenshot({ path: OUT + (dn + (land ? '-quer' : '') + '-' + mode + '-' + theme).replace(/\s+/g, '_') + '.png' });
                }
            }
            if (errors.length) { problems++; report.push(dn + (land ? ' quer' : '') + ': errors ' + [...new Set(errors)].slice(0, 5).join(' | ')); }
            await ctx.close();
        }
    }

    // iPhone als installierte App (iOS 26, WebKit-Bug 301108): das Fenster ist um die Statusleiste zu kurz, solange die
    // Seite kürzer als der Bildschirm ist, und WebKit malt feste Ebenen nur bis dahin. Chromium kann das nicht nachstellen.
    // Geprüft wird deshalb der Workaround selbst: html bekommt die Mindesthöhe, #app ist fest über dem ganzen Fenster,
    // es gibt keine eigene Höhe mehr für #app (die in 1.1.1 abgeschnitten wurde) und die Seite lässt sich nicht schieben.
    {
        const o = devOpts('iPhone 15 Pro');
        const ctx = await br.newContext(Object.assign(o, { viewport: { width: 393, height: 793 }, serviceWorkers: 'block' }));
        await ctx.addInitScript(() => { Object.defineProperty(navigator, 'standalone', { get: () => true }); });
        const page = await ctx.newPage();
        await page.goto(B);
        await page.waitForSelector('.view.on .k');
        const st = await page.evaluate(() => {
            const r = document.documentElement, a = document.getElementById('app'), cs = getComputedStyle(a);
            let rule = '';
            for (const sh of document.styleSheets) { try { for (const x of sh.cssRules) if (x.selectorText === 'html.standalone') rule = x.style.minHeight; } catch (e) {} }
            return { cls: r.classList.contains('standalone'), rule, pos: cs.position, top: a.getBoundingClientRect().top,
                bottom: Math.round(a.getBoundingClientRect().bottom), sh: r.scrollHeight, ih: innerHeight, varh: r.style.getPropertyValue('--app-h') };
        });
        if (!st.cls) { problems++; report.push('iPhone als App: Klasse standalone fehlt'); }
        if (!/100lvh/.test(st.rule) || !/safe-area-inset-top/.test(st.rule)) { problems++; report.push('iPhone als App: html hat keine Mindesthöhe (WebKit 301108 Workaround fehlt): ' + st.rule); }
        if (st.pos !== 'fixed' || st.top !== 0 || st.bottom !== st.ih || st.varh) { problems++; report.push('iPhone als App: #app füllt das Fenster nicht als feste Ebene ' + JSON.stringify(st)); }
        else console.log('iPhone als App: Workaround für WebKit 301108 aktiv, Calc füllt das ganze Fenster');
        if (st.sh > st.ih) { problems++; report.push('iPhone als App: Seite ist ' + st.sh + ' px hoch und lässt sich schieben'); }
        // Fenster unten bis ganz an den Rand
        await page.evaluate(() => { Calc.app.setMode('office', true); Calc.app.views.office.archive(); });
        await page.waitForSelector('dialog.sheet[open]');
        await page.waitForTimeout(500);
        const db = await page.evaluate(() => Math.round(document.querySelector('dialog.sheet[open]').getBoundingClientRect().bottom));
        if (db !== 793) { problems++; report.push('iPhone als App: Fenster endet bei ' + db + ' statt 793 px'); }
        else console.log('iPhone als App: Fenster reichen bis ganz unten');
        await page.evaluate(() => document.querySelector('dialog.sheet[open]').close());
        // Büro-Werkzeuge am Handy: öffnen, ohne dass die Tastatur aufklappt
        await page.evaluate(() => { Calc.app.setMode('office', true); Calc.app.views.office.openTools(); });
        await page.waitForSelector('dialog.sheet .tool-form');
        const foc = await page.evaluate(() => document.activeElement && document.activeElement.tagName);
        if (foc === 'INPUT') { problems++; report.push('Büro-Werkzeuge: Eingabefeld hat am Handy sofort den Fokus (Tastatur klappt auf)'); }
        else console.log('Büro-Werkzeuge am Handy: keine Tastatur ungefragt');
        await ctx.close();
    }

    // Offline: einmal laden, Netz aus, neu laden, rechnen
    {
        const ctx = await br.newContext({ viewport: { width: 400, height: 800 } });
        const page = await ctx.newPage();
        await page.goto(B);
        await page.waitForFunction(() => navigator.serviceWorker && navigator.serviceWorker.controller, null, { timeout: 15000 }).catch(() => {});
        const ready = await page.evaluate(async () => { const k = await caches.keys(); return k.length ? (await (await caches.open(k[0])).keys()).length : 0; });
        await ctx.setOffline(true);
        let ok = false;
        try {
            await page.reload();
            await page.waitForSelector('.view.on .k', { timeout: 5000 });
            ok = await page.evaluate(() => { const v = Calc.app.views.basic; Calc.app.setMode('basic', true); v.press('ac'); for (const k of ['7', '*', '6', '=']) v.press(k); return v.calc.res === '42'; });
            const fonts = await page.evaluate(async () => { await document.fonts.ready; return [...document.fonts].filter(f => f.status === 'error').map(f => f.family); });
            if (fonts.length) { problems++; report.push('Offline: Schriften fehlen ' + fonts.join(', ')); }
        } catch (e) { ok = false; }
        if (!ok) { problems++; report.push('Offline: Calc startet ohne Netz nicht (' + ready + ' Dateien im Vorrat)'); }
        else console.log('Offline: ok (' + ready + ' Dateien im Vorrat, Neustart ohne Netz, 7 × 6 = 42)');
        await ctx.close();
    }

    await br.close();
    srv.close();
    console.log(report.length ? report.join('\n') : 'Alles in Ordnung.');
    if (SHOTS) console.log('Bilder: ' + OUT);
    process.exit(problems ? 1 : 0);
})();
