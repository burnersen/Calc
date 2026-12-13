/* Calc – Designs anwenden, eigene Designs mit dem Farbmischer bauen und speichern.
   Ein eigenes Design ist ein fertiges Design als Grundlage plus geänderte Variablen: { id, name, base, vars }.
   Der Kontrast wird beim Mischen live geprüft, die Schrift auf Tasten passt sich auf Wunsch selbst an. */
(function (C) {
    'use strict';
    const t = (s, v) => C.t(s, v);
    const { h } = C.ui;

    const THEMES = [
        { id: 'klar', name: 'Klar', d: 'Hell, luftig, ruhig', dark: false },
        { id: 'nacht', name: 'Nacht', d: 'Tiefes Dunkel mit Bernstein', dark: true },
        { id: 'aurora', name: 'Aurora', d: 'Nordlicht hinter Glas', dark: true },
        { id: 'schule', name: 'Schulrechner', d: 'Der Klassiker aus dem Unterricht', dark: false },
        { id: 'retro', name: 'Retro', d: 'Leuchtziffern im Holzgehäuse', dark: true },
        { id: 'papier', name: 'Papier', d: 'Warmes Büro, Tinte und Farbband', dark: false },
        { id: 'kontrast', name: 'Kontrast', d: 'Schwarz, Weiß, Signalgelb', dark: true },
        { id: 'salbei', name: 'Salbei', d: 'Ruhiges Grün, schont die Augen', dark: false },
        { id: 'sand', name: 'Sand', d: 'Warmes Beige mit Karamell', dark: false },
        { id: 'lavendel', name: 'Lavendel', d: 'Sanftes Flieder, runde Tasten', dark: false },
        { id: 'ozean', name: 'Ozean', d: 'Tiefes Blau mit Türkis', dark: true },
        { id: 'graphit', name: 'Graphit', d: 'Echtes Schwarz, spart Akku', dark: true },
        { id: 'mokka', name: 'Mokka', d: 'Warmes Dunkelbraun, Streifen wie Papier', dark: true },
        { id: 'klassik', name: 'Schulklassiker', d: 'Schieferblau mit weißen Tasten', dark: false },
        { id: 'solar', name: 'Solar', d: 'Dunkles Gehäuse, Solarzelle, gelbe Zweitfunktion', dark: true },
        { id: 'grafik', name: 'Grafikrechner', d: 'Schwarz mit hellem Farbdisplay', dark: true },
        { id: 'lcd', name: 'Achtziger', d: 'Silbernes Alu und Segmentziffern', dark: false },
    ];
    const byId = id => THEMES.find(x => x.id === id);

    /* ---------- Farben rechnen ---------- */
    const hexRgb = s => {
        const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(String(s || '').trim());
        if (!m) return null;
        let x = m[1];
        if (x.length === 3) x = x.split('').map(c => c + c).join('');
        return [0, 2, 4].map(i => parseInt(x.slice(i, i + 2), 16));
    };
    const rgbHex = c => '#' + c.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
    const lum = c => {
        const f = x => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); };
        return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]);
    };
    const ratio = (a, b) => {
        a = hexRgb(a); b = hexRgb(b);
        if (!a || !b) return 21;
        const x = lum(a), y = lum(b);
        return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
    };
    const mix = (a, b, p) => { const x = hexRgb(a), y = hexRgb(b); return rgbHex(x.map((v, i) => v + (y[i] - v) * p)); };
    /** Schriftfarbe für einen Hintergrund: die bisherige, wenn sie gut lesbar bleibt, sonst Weiß oder fast Schwarz (getönt) */
    function bestText(bg, keep, min) {
        min = min || 4.5;
        if (keep && ratio(keep, bg) >= min) return keep;
        const dark = mix('#0b0d12', bg, 0.12), light = mix('#ffffff', bg, 0.06);
        const rd = ratio(dark, bg), rl = ratio(light, bg);
        if (Math.max(rd, rl) >= min) return rd >= rl ? dark : light;
        return ratio('#000000', bg) >= ratio('#ffffff', bg) ? '#000000' : '#ffffff';
    }
    const isDark = hex => { const c = hexRgb(hex); return c ? lum(c) < 0.2 : false; };

    /* ---------- HSL und plastische Verläufe ---------- */
    function hexHsl(hex) {
        const c = hexRgb(hex);
        if (!c) return [0, 0, 50];
        const [r, g, b] = c.map(v => v / 255), mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2;
        let hh = 0, ss = 0;
        if (mx !== mn) {
            const d = mx - mn;
            ss = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
            hh = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
            hh *= 60;
        }
        return [Math.round(hh), Math.round(ss * 100), Math.round(l * 100)];
    }
    function hslHex(a) {
        const hh = ((a[0] % 360) + 360) % 360, ss = Math.max(0, Math.min(100, a[1])) / 100, l = Math.max(0, Math.min(100, a[2])) / 100;
        const k = n => (n + hh / 30) % 12, q = ss * Math.min(l, 1 - l);
        const f = n => l - q * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1));
        return rgbHex([f(0), f(8), f(4)].map(v => v * 255));
    }
    /** Verlauf im eigenen Farbton wie bei Kaufen: oben etwas heller und im Farbkreis ein Stück nach links, unten dunkler und nach rechts.
        So weit, dass die Schrift auf beiden Enden so gut lesbar bleibt wie auf der Farbe selbst (mindestens bis 4,5:1). */
    function gradient(bg, fg) {
        const [hh, ss, l] = hexHsl(bg), dh = ss < 12 ? 0 : 10;
        const need = hexRgb(fg) ? Math.min(ratio(bg, fg), 4.5) - 0.25 : 0;
        for (let d = 8; d >= 2; d--) {
            const g1 = hslHex([hh - dh, ss, Math.min(97, l + d)]), g2 = hslHex([hh + dh, ss, Math.max(3, l - d)]);
            if (!hexRgb(fg) || (ratio(g1, fg) >= need && ratio(g2, fg) >= need)) return 'linear-gradient(180deg, ' + g1 + ', ' + g2 + ')';
        }
        return null;
    }
    /** Flächen mit Verlauf: [Gruppe, Schrift-Variable, von sich aus an] */
    const GRAD = [['num', '--num-fg', true], ['op', '--op-fg', true], ['fn', '--fn-fg', true], ['eq', '--eq-fg', true], ['del', '--del-fg', true], ['mod', '--mod-fg', true], ['disp', '--disp-fg', false]];
    /** Ist der Verlauf für diese Fläche an? Eigene Wahl im Design (--x-grad 1/0), sonst Design-Vorgabe, alles nur mit dem Hauptschalter. */
    function gradOn(g, vars, s, cs) {
        if ((s || C.settings || {}).keyGrad === false) return false;
        const f = (vars || {})['--' + g + '-grad'];
        if (f === '1') return true;
        if (f === '0') return false;
        const d = GRAD.find(x => x[0] === g);
        return !!(d && d[2]) && (cs || getComputedStyle(document.documentElement)).getPropertyValue('--auto-grad').trim() !== '0';
    }

    /** Variable des aktuellen Designs als Hex (aus dem berechneten Stil) */
    function readVar(name, el) {
        const v = getComputedStyle(el || document.documentElement).getPropertyValue(name).trim();
        return hexRgb(v) ? rgbHex(hexRgb(v)) : v;
    }

    /* ---------- eigene Designs ---------- */
    const customs = () => (C.store.get('themes', []) || []).filter(x => x && x.id && x.base && byId(x.base));
    const saveCustoms = list => C.store.set('themes', list);

    /** Ergänzt abgeleitete Variablen (Malfarben, gedimmte Schrift), damit die Änderung überall greift */
    function expand(vars) {
        const o = Object.assign({}, vars);
        const paint = { '--num-bg': '--num-paint', '--op-bg': '--op-paint', '--fn-bg': '--fn-paint', '--eq-bg': '--eq-paint', '--del-bg': '--del-paint', '--disp-bg': '--disp-paint' };
        for (const k in paint) if (o[k]) o[paint[k]] = o[k];
        if (o['--body']) { o['--body-solid'] = o['--body']; o['--body-paint'] = o['--body']; o['--mod-paint'] = o['--mod-paint'] || o['--fn-bg'] || null; }
        if (o['--bg']) o['--bg-paint'] = o['--bg'];
        if (o['--disp-bg'] || o['--disp-fg']) {
            const bg = o['--disp-bg'] || readVar('--disp-bg'), fg = o['--disp-fg'] || readVar('--disp-fg');
            if (hexRgb(bg) && hexRgb(fg)) o['--disp-dim'] = mix(fg, bg, 0.4);
        }
        if (o['--tape-bg'] || o['--tape-ink']) {
            const bg = o['--tape-bg'] || readVar('--tape-bg'), fg = o['--tape-ink'] || readVar('--tape-ink');
            if (hexRgb(bg) && hexRgb(fg)) o['--tape-dim'] = mix(fg, bg, 0.38);
        }
        if (o['--acc'] && !o['--acc-fg']) o['--acc-fg'] = bestText(o['--acc']);
        for (const k in o) if (o[k] == null) delete o[k];
        return o;
    }

    /* ---------- anwenden ---------- */
    let applied = [];
    function resolve(s) {
        let id = s.theme;
        if (id === 'auto') id = matchMedia('(prefers-color-scheme: dark)').matches ? s.dark : s.light;
        if (String(id).startsWith('c-')) {
            const c = customs().find(x => x.id === id);
            if (c) return { base: c.base, vars: c.vars || {}, id };
            id = 'klar';
        }
        if (!byId(id)) id = 'klar';
        return { base: id, vars: {}, id };
    }

    /* ---------- eigenes Hintergrundbild ---------- */
    const veilOf = s => Math.max(0, Math.min(85, s.bgVeil == null ? 30 : +s.bgVeil || 0));
    /** Bild als Gehäuse: oben ein Schleier in der Gehäusefarbe des Designs, damit Anzeige und Knöpfe darauf gut lesbar bleiben */
    function bgCss(img, veil) {
        const v = 'color-mix(in srgb, var(--body-solid) ' + veil + '%, transparent)';
        return 'linear-gradient(' + v + ', ' + v + '), url("' + img + '") center / cover no-repeat var(--body-solid)';
    }
    function bgPaint(s) {
        if (s.bgImg === false) return null;
        const img = C.store.get('bgimg', null);
        return typeof img === 'string' && /^data:image\/(jpeg|png|webp);base64,/.test(img) ? bgCss(img, veilOf(s)) : null;
    }
    /** Bild vom Gerät holen, auf Bildschirmgröße verkleinern und als JPEG merken (iPhone-Fotos kommen als JPEG an) */
    async function loadBg(file) {
        const url = URL.createObjectURL(file);
        try {
            const img = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = url; });
            const want = Math.min(2000, Math.round(Math.max(screen.width, screen.height) * Math.min(2, devicePixelRatio || 1)));
            for (const [max, q] of [[want, .82], [1400, .75], [1000, .7]]) {
                const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
                const cv = document.createElement('canvas');
                cv.width = Math.max(1, Math.round(img.naturalWidth * k)); cv.height = Math.max(1, Math.round(img.naturalHeight * k));
                cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
                const data = cv.toDataURL('image/jpeg', q);
                if (C.store.set('bgimg', data)) return true;
            }
            return false;
        } catch (e) { return false; } finally { URL.revokeObjectURL(url); }
    }
    function bgSection(onChange) {
        const box = h('div', { class: 'bgsec' });
        const file = h('input', { type: 'file', accept: 'image/*', hidden: true });
        file.addEventListener('change', async () => {
            const f = file.files && file.files[0];
            file.value = '';
            if (!f) return;
            if (await loadBg(f)) { C.app.set({ bgImg: true }); fill(); onChange && onChange(); }
            else C.ui.toast(t('Das Bild konnte nicht geladen werden.'));
        });
        const fill = () => {
            const has = !!bgPaint(Object.assign({}, C.settings, { bgImg: true }));
            const veil = h('input', { type: 'range', min: 0, max: 85, step: 1, value: veilOf(C.settings), 'aria-label': t('Schleier') });
            veil.addEventListener('input', () => { C.settings.bgVeil = +veil.value; apply(C.settings); });
            veil.addEventListener('change', () => C.app.set({ bgVeil: +veil.value }, true));
            peekOnDrag(veil);
            const on = h('button', { type: 'button', class: 'switch', role: 'switch', 'aria-checked': String(C.settings.bgImg !== false), 'aria-label': t('Bild zeigen') });
            on.addEventListener('click', () => { C.app.set({ bgImg: C.settings.bgImg === false }); on.setAttribute('aria-checked', String(C.settings.bgImg !== false)); });
            box.replaceChildren(
                h('h3', null, t('Eigenes Hintergrundbild')),
                h('p', null, t('Ein Foto als Gehäuse hinter Anzeige und Tasten. Die Tasten behalten die Farben des Designs.')),
                has ? h('div', { class: 'row' }, h('span', null, t('Bild zeigen')), on) : null,
                has ? h('label', { class: 'sl veil' }, h('span', null, t('Schleier'), h('small', null, t('macht das Bild ruhiger, damit alles gut lesbar bleibt'))), veil) : null,
                h('div', { class: 'row btns' },
                    h('button', { type: 'button', class: 'btn', on: { click: () => file.click() } }, C.ui.icon('upload'), has ? t('Anderes Bild') : t('Bild wählen')),
                    has ? h('button', { type: 'button', class: 'btn dan', on: { click: () => { C.store.del('bgimg'); C.app.set({ bgImg: true }); fill(); onChange && onChange(); } } }, C.ui.icon('trash'), t('Bild entfernen')) : null),
                file);
        };
        fill();
        return box;
    }

    function apply(s, draft) {
        const r = draft || resolve(s);
        const root = document.documentElement;
        for (const k of applied) root.style.removeProperty(k);
        root.dataset.theme = r.base;
        const vars = expand(r.vars || {});
        applied = Object.keys(vars);
        for (const k of applied) root.style.setProperty(k, vars[k]);
        let cs = getComputedStyle(root);
        // plastische Tasten: flache Farben bekommen einen Verlauf, abgeschaltete Flächen werden flach (auch eigene Verläufe des Designs)
        const paints = {};
        for (const [g, fgk] of GRAD) {
            const bg = readVar('--' + g + '-bg', root), paint = cs.getPropertyValue('--' + g + '-paint').trim();
            if (!hexRgb(bg)) continue;
            if (!gradOn(g, r.vars, s, cs)) { if (!hexRgb(paint) || readVar('--' + g + '-paint', root) !== bg) paints['--' + g + '-paint'] = bg; }
            else if (hexRgb(paint)) { const gr = gradient(bg, readVar(fgk, root)); if (gr) paints['--' + g + '-paint'] = gr; }
        }
        for (const k in paints) { root.style.setProperty(k, paints[k]); vars[k] = paints[k]; if (!applied.includes(k)) applied.push(k); }
        // eigenes Hintergrundbild als Gehäuse (die Tasten bleiben wie im Design)
        const bg = !draft || draft.bgPreview !== false ? bgPaint(s) : null;
        if (bg) { root.style.setProperty('--body-paint', bg); if (!applied.includes('--body-paint')) applied.push('--body-paint'); }
        cs = getComputedStyle(root);
        if (cs.getPropertyValue('--lcd').trim() === '1') root.dataset.lcd = ''; else delete root.dataset.lcd;
        const big = innerWidth >= 600 && innerHeight >= 640;
        const tc = (big ? cs.getPropertyValue('--bg') : cs.getPropertyValue('--body-solid')).trim() || '#ffffff';
        const meta = document.querySelector('meta[name="theme-color"]');
        if (meta) meta.content = tc;
        // für boot.js: beim nächsten Start sofort richtig, ohne Aufblitzen
        if (!draft) C.store.set('paint', { theme: r.base, vars, tc, motion: s.motion, bgVeil: bg ? veilOf(s) : null });
        root.dataset.motion = s.motion === 'off' ? 'off' : 'auto';
    }

    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { if (C.settings.theme === 'auto') { apply(C.settings); C.app && C.app.refresh(); } });

    /* ---------- kleine Vorschau ---------- */
    function mini(themeId, vars) {
        const m = h('span', { class: 'mini', 'data-theme': themeId });
        if (vars) { const v = expand(vars); for (const k in v) m.style.setProperty(k, v[k]); }
        m.append(
            h('span', { class: 'md' }, '1.234'),
            h('span', { class: 'mk' }, ...['d', 'f', 'f', 'o', '', '', '', 'o', '', '', '', 'o', '', '', '', 'e'].map(c => h('i', { class: c })))
        );
        return m;
    }

    /* ---------- Design aussuchen ---------- */
    function picker() {
        const grid = h('div', { class: 'tgrid' });
        const card = (id, name, desc, themeId, vars, del) => {
            const b = h('button', {
                type: 'button', class: 'tcard', 'aria-pressed': String(C.settings.theme === id),
                on: { click: () => { C.app.set({ theme: id }); fill(); } },
            }, mini(themeId, vars), h('span', { class: 'nm' }, name), h('span', { class: 'ds' }, desc));
            if (del) b.append(h('span', {
                class: 'del', role: 'button', 'aria-label': t('Löschen'), title: t('Löschen'),
                on: { click: async e => { e.stopPropagation(); if (await C.ui.confirm(t('Design „{n}“ löschen?', { n: name }), t('Löschen'), true)) { saveCustoms(customs().filter(x => x.id !== id)); if (C.settings.theme === id) C.app.set({ theme: 'auto' }); fill(); } } },
            }, C.ui.icon('trash')));
            return b;
        };
        const fill = () => {
            grid.replaceChildren();
            const auto = resolve(Object.assign({}, C.settings, { theme: 'auto' }));
            grid.append(card('auto', t('Wie das Gerät'), t('Hell am Tag, dunkel in der Nacht'), auto.base, auto.vars));
            for (const th of THEMES) grid.append(card(th.id, t(th.name), t(th.d), th.id));
            for (const c of customs()) grid.append(card(c.id, c.name, t('Eigenes Design auf {b}', { b: t(byId(c.base).name) }), c.base, c.vars, true));
        };
        const nameOf = id => id === 'auto' ? t('Wie das Gerät') : byId(id) ? t(byId(id).name) : (customs().find(x => x.id === id) || {}).name;
        fill();

        const favs = () => {
            const opt = (key, label) => h('div', { class: 'row' }, h('span', null, label),
                h('button', { type: 'button', class: 'btn', on: { click: e => C.ui.menu(e.currentTarget, [...THEMES.map(th => ({ label: t(th.name), checked: C.settings[key] === th.id, on: () => { C.app.set({ [key]: th.id }); fill(); favBox.replaceChildren(...favs()); } })),
                    ...customs().map(c => ({ label: c.name, checked: C.settings[key] === c.id, on: () => { C.app.set({ [key]: c.id }); fill(); favBox.replaceChildren(...favs()); } }))]) } },
                    nameOf(C.settings[key]) || '', C.ui.icon('down')));
            return [opt('light', t('Tagsüber (hell)')), opt('dark', t('Nachts (dunkel)'))];
        };
        const favBox = h('div', null, ...favs());
        C.ui.sheet({
            title: t('Design'), wide: true,
            body: h('div', null,
                grid,
                h('h3', null, t('Wie das Gerät')),
                h('p', null, t('Folgt der Einstellung „Hell“ oder „Dunkel“ deines Geräts.')),
                favBox,
                bgSection()),
            foot: [
                h('button', { type: 'button', class: 'btn pri', on: { click: () => mixer() } }, C.ui.icon('palette'), t('Farben anpassen')),
                h('button', { type: 'button', class: 'btn', on: { click: importTheme } }, C.ui.icon('upload'), t('Design laden')),
            ],
        });
    }

    async function importTheme() {
        const txt = await C.ui.pickFile('.json,application/json');
        if (!txt) return;
        try {
            const o = JSON.parse(txt);
            if (!o || o.calcTheme !== 1 || !byId(o.base)) throw new Error('x');
            const vars = {};
            for (const k of Object.keys(o.vars || {})) if (/^--[a-z0-9-]{1,30}$/.test(k) && /^[#a-zA-Z0-9 ,.'()%-]{1,120}$/.test(String(o.vars[k]))) vars[k] = String(o.vars[k]);
            const c = { id: 'c-' + Date.now().toString(36), name: String(o.name || t('Eigenes Design')).slice(0, 40), base: o.base, vars };
            saveCustoms(customs().concat(c));
            C.app.set({ theme: c.id });
            C.ui.closeMenu();
            document.querySelectorAll('dialog.sheet').forEach(d => d.close());
            C.ui.toast(t('Design „{n}“ geladen', { n: c.name }));
        } catch (e) { C.ui.toast(t('Diese Datei ist kein Calc-Design.')); }
    }

    /* ---------- Farbmischer ---------- */
    const FIELDS = [
        ['--acc', 'Akzent', 'Schalter, Auswahl, Markierungen', null],
        ['--bg', 'Hintergrund', 'hinter dem Rechner (Tablet, Computer)', null],
        ['--body', 'Gehäuse', 'Fläche um Anzeige und Tasten', null],
        ['--disp-bg', 'Anzeige', null, '--disp-fg'],
        ['--num-bg', 'Zifferntasten', null, '--num-fg'],
        ['--op-bg', 'Rechentasten', '+ − × ÷', '--op-fg'],
        ['--fn-bg', 'Funktionstasten', null, '--fn-fg'],
        ['--eq-bg', 'Gleich-Taste', null, '--eq-fg'],
        ['--del-bg', 'Löschtasten', 'AC, C, DEL', '--del-fg'],
        ['--alt', 'Zweitbelegung', 'kleine Beschriftung über den Tasten', null],
        ['--tape-bg', 'Papierstreifen', null, '--tape-ink'],
    ];
    const FONTS = [
        ['', 'Wie das Design'], ["'Inter', system-ui, sans-serif", 'Inter'], ["'Manrope', system-ui, sans-serif", 'Manrope'],
        ["'Space Grotesk', system-ui, sans-serif", 'Space Grotesk'], ["'JetBrains Mono', monospace", 'JetBrains Mono'],
        ["'DSEG7', monospace", '7-Segment'], ["'DSEG7M', monospace", '7-Segment modern'],
    ];

    /** Beim Ziehen an einem Regler den Rechner zeigen (wie bei Kaufen): das Fenster wird unsichtbar, nur der Regler bleibt als Leiste stehen.
        Erst abwarten, wohin der Finger geht: senkrecht ist Rollen und bleibt Rollen, erst waagerecht am Regler schieben macht durchsichtig. */
    function peekOnDrag(input) {
        let active = false, pend = null;
        const root = document.documentElement;
        const ends = [[window, 'pointerup'], [window, 'touchend'], [window, 'touchcancel'], [input, 'change'], [input, 'blur']];
        const end = () => {
            if (!active) return;
            active = false;
            const sl = input.closest('.sl');
            if (sl) sl.classList.remove('peeking');
            root.classList.remove('peeking');
            for (const [x, ev] of ends) x.removeEventListener(ev, end);
        };
        const pt = e => (e.touches ? e.touches[0] : e);
        const watch = [[window, 'pointermove', e => move(e)], [window, 'touchmove', e => move(e)], [window, 'pointerup', () => stop()], [window, 'pointercancel', () => stop()], [window, 'touchend', () => stop()], [window, 'touchcancel', () => stop()]];
        const stop = () => { if (!pend) return; pend = null; for (const [x, ev, fn] of watch) x.removeEventListener(ev, fn); };
        const move = e => {
            if (!pend || !pt(e)) return;
            const dx = Math.abs(pt(e).clientX - pend.x), dy = Math.abs(pt(e).clientY - pend.y);
            if (dx < 8 && dy < 8) return;
            stop();
            if (dx > dy) begin();
        };
        const begin = () => {
            active = true;
            const sl = input.closest('.sl');
            if (sl) sl.classList.add('peeking');
            root.classList.add('peeking');
            for (const [x, ev] of ends) x.addEventListener(ev, end);
        };
        const start = e => {
            if (active || pend || C.settings.peek === false || e.button > 0 || !pt(e)) return;
            pend = { x: pt(e).clientX, y: pt(e).clientY };
            for (const [x, ev, fn] of watch) x.addEventListener(ev, fn, ev === 'touchmove' ? { passive: true } : undefined);
        };
        input.addEventListener('pointerdown', start);
        input.addEventListener('touchstart', start, { passive: true });
    }
    function peekRow() {
        const b = h('button', { type: 'button', class: 'switch', role: 'switch', 'aria-checked': String(C.settings.peek !== false), 'aria-label': t('Beim Ziehen den Rechner zeigen') });
        b.addEventListener('click', () => { C.app.set({ peek: C.settings.peek === false }, true); b.setAttribute('aria-checked', String(C.settings.peek !== false)); });
        return h('div', { class: 'row' }, h('span', null, t('Beim Ziehen den Rechner zeigen'), h('small', null, t('das Fenster verschwindet, solange du am Regler schiebst'))), b);
    }

    function mixer() {
        document.querySelectorAll('dialog.sheet').forEach(d => d.close());
        const s = C.settings;
        const cur = resolve(s);
        const editing = String(cur.id).startsWith('c-') ? customs().find(x => x.id === cur.id) : null;
        const draft = { base: cur.base, vars: Object.assign({}, cur.vars) };
        const live = () => { apply(s, draft); refreshRows(); editor(); C.app && C.app.refresh(); };
        const value = k => draft.vars[k] || readVar(k);

        // Oben die Flächen zum Antippen, darunter der Regler-Bereich für die gewählte Fläche (wie bei Kaufen).
        let sel = '--acc', layer = 'bg', autoText = true, hsl = null;
        const field = () => FIELDS.find(f => f[0] === sel);
        const target = () => (layer === 'fg' && field()[3] ? field()[3] : sel);
        const groupOf = k => (GRAD.find(g => '--' + g[0] + '-bg' === k) || [])[0];
        const rows = h('div', { class: 'mix' });
        const ed = h('div', { class: 'mix-ed' });
        const refs = {};
        const paintRow = k => {
            const x = refs[k];
            if (!x) return;
            const fg = x.fg, bg = value(k), g = groupOf(k);
            x.sw.style.background = g && gradOn(g, draft.vars) ? (gradient(bg, value(fg)) || bg) : bg;
            x.sw.style.color = fg ? value(fg) : 'transparent';
            if (fg) { const r = ratio(value(fg), bg); x.cr.className = 'cr ' + (r >= 4.5 ? 'ok' : 'bad'); x.cr.textContent = r.toFixed(1).replace('.', C.numfmt().dec) + ' : 1'; }
        };
        const updateRows = () => { for (const k in refs) paintRow(k); };
        // Liste neu aufbauen nur beim Wechsel der Fläche; beim Schieben werden nur Farben und Kontrast nachgezogen (der Regler bleibt liegen)
        const refreshRows = () => {
            rows.replaceChildren();
            for (const [k, name, sub, fg] of FIELDS) {
                if (!hexRgb(value(k))) continue;
                const sw = h('span', { class: 'sw' }, fg ? 'Aa' : ''), cr = h('span', { class: 'cr', title: t('Kontrast der Schrift') });
                refs[k] = { sw, cr, fg };
                rows.append(h('button', { type: 'button', class: 'mrow', 'aria-pressed': String(k === sel), 'aria-expanded': String(k === sel), on: { click: () => { sel = k; layer = 'bg'; hsl = null; refreshRows(); editor(); } } },
                    sw, h('span', { class: 'nm' }, t(name), sub ? h('small', null, t(sub)) : null), cr));
                if (k === sel) rows.append(ed);
                paintRow(k);
            }
        };
        const set = hex => {
            const k = target(), fg = field()[3];
            draft.vars[k] = hex;
            if (layer === 'bg' && fg && autoText) draft.vars[fg] = bestText(hex, value(fg));
            if (k === '--acc') draft.vars['--acc-fg'] = bestText(hex);
            apply(s, draft); C.app && C.app.refresh();
            updateRows();
            showVals();
        };
        let hue, sat, lig, picker, code, sliders;
        const showVals = () => {
            if (!hue) return;
            const hex = value(target());
            if (!hsl || hslHex(hsl) !== hex) hsl = hexHsl(hex);
            hue.value = hsl[0]; sat.value = hsl[1]; lig.value = hsl[2];
            sliders.style.setProperty('--h', hsl[0]); sliders.style.setProperty('--s', hsl[1] + '%'); sliders.style.setProperty('--l', hsl[2] + '%');
            if (hexRgb(hex)) picker.value = hex;
            if (document.activeElement !== code) code.value = hex;
        };
        const editor = () => {
            const [k, name, , fg] = field();
            const range = (cls, label, max, i) => {
                const r = h('input', { type: 'range', min: '0', max: String(max), step: '1', 'aria-label': label });
                r.addEventListener('input', () => { hsl = hsl || hexHsl(value(target())); hsl[i] = +r.value; set(hslHex(hsl)); });
                peekOnDrag(r);
                return [h('label', { class: 'sl ' + cls }, h('span', null, label), r), r];
            };
            let hl, sl2, ll;
            [hl, hue] = range('hue', t('Farbton'), 360, 0);
            [sl2, sat] = range('sat', t('Sättigung'), 100, 1);
            [ll, lig] = range('lig', t('Helligkeit'), 100, 2);
            sliders = h('div', { class: 'sliders' }, hl, sl2, ll);
            picker = h('input', { type: 'color', 'aria-label': t('Farbwähler') });
            picker.addEventListener('input', () => { hsl = hexHsl(picker.value); set(picker.value.toLowerCase()); });
            code = h('input', { type: 'text', class: 'field hex', maxlength: 7, spellcheck: 'false', autocomplete: 'off', autocapitalize: 'none', enterkeyhint: 'done', 'aria-label': t('Farbcode') });
            code.addEventListener('change', () => {
                let v = code.value.trim().toLowerCase().replace(/^#/, '');
                if (/^[0-9a-f]{3}$/.test(v)) v = v.replace(/./g, '$&$&');
                if (/^[0-9a-f]{6}$/.test(v)) { hsl = hexHsl('#' + v); set('#' + v); } else showVals();
            });
            code.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); code.blur(); } });
            const layers = fg ? h('div', { class: 'chips', style: { 'justify-content': 'flex-start' } },
                ...[['bg', 'Fläche'], ['fg', 'Schrift']].map(([v, n]) => h('button', { type: 'button', 'aria-pressed': String(layer === v), on: { click: () => { layer = v; hsl = null; editor(); } } }, t(n)))) : null;
            const g = groupOf(k);
            let gradRow = null;
            if (g) {
                const gsw = h('button', { type: 'button', class: 'switch', role: 'switch', 'aria-checked': String(gradOn(g, draft.vars)), 'aria-label': t('Farbverlauf') });
                gsw.addEventListener('click', () => {
                    if (s.keyGrad === false) { C.ui.toast(t('Der Farbverlauf ist in den Einstellungen ganz ausgeschaltet.')); return; }
                    draft.vars['--' + g + '-grad'] = gradOn(g, draft.vars) ? '0' : '1';
                    gsw.setAttribute('aria-checked', String(gradOn(g, draft.vars)));
                    apply(s, draft); C.app && C.app.refresh(); updateRows();
                });
                gradRow = h('div', { class: 'row' }, h('span', null, t('Farbverlauf'), h('small', null, t('macht die Fläche plastisch, nur für diese Fläche'))), gsw);
            }
            ed.replaceChildren(h('div', { class: 'mix-title' }, t(name)), layers, sliders,
                h('div', { class: 'pick' }, h('label', { class: 'btn' }, picker, t('Farbwähler')), code), gradRow);
            hsl = null;
            showVals();
        };
        refreshRows();
        editor();
        const baseChips = h('div', { class: 'chips', style: { 'justify-content': 'flex-start' } });
        const fillBase = () => baseChips.replaceChildren(...THEMES.map(th => h('button', {
            type: 'button', 'aria-pressed': String(draft.base === th.id),
            on: { click: () => { draft.base = th.id; draft.vars = {}; fillBase(); live(); } },
        }, t(th.name))));
        fillBase();

        const radius = h('input', { type: 'range', class: 'range', min: 0, max: 32, step: 1, 'aria-label': t('Rundung der Tasten') });
        const r0 = parseInt(draft.vars['--radius-key'] || readVar('--radius-key'), 10);
        radius.value = String(isNaN(r0) ? 12 : Math.min(32, r0));
        radius.addEventListener('input', () => { draft.vars['--radius-key'] = (+radius.value >= 32 ? 999 : radius.value) + 'px'; apply(s, draft); C.app && C.app.refresh(); });
        peekOnDrag(radius);

        const fontBtn = h('button', { type: 'button', class: 'btn', on: { click: e => C.ui.menu(e.currentTarget, FONTS.map(([v, n]) => ({
            label: t(n), checked: (draft.vars['--disp-font'] || '') === v,
            on: () => { if (v) { draft.vars['--disp-font'] = v; draft.vars['--disp-weight'] = /DSEG/.test(v) ? '400' : (draft.vars['--disp-weight'] || ''); } else { delete draft.vars['--disp-font']; } if (!draft.vars['--disp-weight']) delete draft.vars['--disp-weight']; fontBtn.firstChild.textContent = t(n); live(); },
        }))) } }, (FONTS.find(f => f[0] === (draft.vars['--disp-font'] || '')) || FONTS[0])[1], C.ui.icon('down'));
        fontBtn.firstChild.textContent = t(fontBtn.firstChild.textContent);

        const autoSw = h('button', { type: 'button', class: 'switch', role: 'switch', 'aria-checked': 'true', 'aria-label': t('Schrift automatisch anpassen'), on: { click: () => { autoText = !autoText; autoSw.setAttribute('aria-checked', String(autoText)); } } });

        const harmon = () => {
            const acc = value('--acc');
            const dark = isDark(value('--body'));
            const v = {};
            v['--acc'] = acc;
            if (dark) {
                v['--body'] = mix('#0c0d11', acc, 0.07); v['--bg'] = mix('#06070a', acc, 0.05);
                v['--disp-bg'] = v['--body'];
                v['--num-bg'] = mix('#1d1f26', acc, 0.07); v['--fn-bg'] = mix('#2b2e37', acc, 0.12);
                v['--op-bg'] = mix('#1d1f26', acc, 0.28); v['--op-fg'] = bestText(v['--op-bg'], mix(acc, '#ffffff', 0.35));
            } else {
                v['--body'] = mix('#f7f8fa', acc, 0.04); v['--bg'] = mix('#e8ebf0', acc, 0.08);
                v['--disp-bg'] = v['--body'];
                v['--num-bg'] = '#ffffff'; v['--fn-bg'] = mix('#eceff3', acc, 0.08);
                v['--op-bg'] = mix('#ffffff', acc, 0.16); v['--op-fg'] = bestText(v['--op-bg'], mix(acc, '#000000', 0.25));
            }
            v['--eq-bg'] = acc; v['--alt'] = bestText(v['--body'], acc, 3);
            for (const [k, , , fg] of FIELDS) if (fg && v[k] && !v[fg]) v[fg] = bestText(v[k], value(fg));
            v['--acc-fg'] = bestText(acc);
            Object.assign(draft.vars, v);
            live();
        };

        const fixAll = () => {
            for (const [k, , , fg] of FIELDS) if (fg && hexRgb(value(k))) draft.vars[fg] = bestText(value(k), value(fg));
            live();
            C.ui.toast(t('Schrift überall gut lesbar gemacht'));
        };

        let saved = false;
        const sh = C.ui.sheet({
            title: editing ? t('Design „{n}“ bearbeiten', { n: editing.name }) : t('Farben anpassen'), peek: true,
            body: h('div', null,
                h('p', null, t('Die Änderungen siehst du sofort am Rechner. Gespeichert wird erst mit „Speichern“.')),
                h('h3', null, t('Grundlage')), baseChips,
                h('h3', null, t('Farben')),
                h('div', { class: 'row' }, h('span', null, t('Schrift automatisch anpassen'), h('small', null, t('wählt zu jeder Tastenfarbe eine gut lesbare Schrift'))), autoSw),
                rows, peekRow(),
                h('div', { class: 'chips', style: { 'justify-content': 'flex-start', 'margin-top': '12px' } },
                    h('button', { type: 'button', on: { click: harmon } }, t('Passend zur Akzentfarbe')),
                    h('button', { type: 'button', on: { click: fixAll } }, t('Kontrast reparieren')),
                    h('button', { type: 'button', on: { click: () => { draft.vars = {}; live(); } } }, t('Zurücksetzen'))),
                h('h3', null, t('Form und Schrift')),
                h('label', { class: 'sl rad' }, h('span', null, t('Rundung der Tasten')), radius),
                h('div', { class: 'row' }, h('span', null, t('Schrift der Anzeige')), fontBtn)),
            foot: [
                h('button', { type: 'button', class: 'btn', on: { click: () => sh.close() } }, t('Verwerfen')),
                h('button', { type: 'button', class: 'btn', on: { click: () => {
                    C.ui.download((editing ? editing.name : 'calc-design') + '.json', JSON.stringify({ calcTheme: 1, name: editing ? editing.name : t('Mein Design'), base: draft.base, vars: draft.vars }, null, 2), 'application/json');
                } } }, C.ui.icon('download'), t('Als Datei')),
                h('button', { type: 'button', class: 'btn pri', on: { click: async () => {
                    let name = editing ? editing.name : null;
                    if (!editing) {
                        name = await C.ui.prompt({ title: t('Design speichern'), label: t('Name'), value: t('Mein Design {n}', { n: customs().length + 1 }), max: 40 });
                        if (name == null) return;
                        name = name.trim() || t('Mein Design');
                    }
                    const list = customs();
                    let id = editing ? editing.id : 'c-' + Date.now().toString(36);
                    const entry = { id, name, base: draft.base, vars: draft.vars };
                    const i = list.findIndex(x => x.id === id);
                    if (i >= 0) list[i] = entry; else list.push(entry);
                    saveCustoms(list);
                    saved = true;
                    C.app.set({ theme: id });
                    sh.close();
                    C.ui.toast(t('Design „{n}“ gespeichert', { n: name }));
                } } }, t('Speichern')),
            ],
            onClose: () => { if (!saved) { apply(C.settings); C.app && C.app.refresh(); } },
        });
    }

    C.theme = { THEMES, apply, picker, mixer, resolve, ratio, bestText, mix, hexRgb, customs, mini, expand, gradient, hexHsl, hslHex, gradOn, peekOnDrag, bgCss, bgPaint, loadBg };
})(self.Calc = self.Calc || {});
