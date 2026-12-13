/* Calc – läuft vor dem ersten Bild: setzt das zuletzt benutzte Design, damit nichts in falschen Farben aufblitzt.
   Den Merkzettel dazu schreibt theme.js (apply). */
(function () {
    'use strict';
    try {
        const p = JSON.parse(localStorage.getItem('calc_paint'));
        const root = document.documentElement;
        if (p && typeof p.theme === 'string' && /^[a-z]{2,12}$/.test(p.theme)) {
            root.dataset.theme = p.theme;
            for (const k in p.vars || {}) if (/^--[a-z0-9-]{1,30}$/.test(k)) root.style.setProperty(k, String(p.vars[k]));
            const meta = document.querySelector('meta[name="theme-color"]');
            if (meta && p.tc) meta.content = String(p.tc);
            root.dataset.motion = p.motion === 'off' ? 'off' : 'auto';
            // eigenes Hintergrundbild (wie bgCss in theme.js)
            const img = p.bgVeil != null && JSON.parse(localStorage.getItem('calc_bgimg') || 'null');
            if (typeof img === 'string' && /^data:image\/(jpeg|png|webp);base64,/.test(img)) {
                const v = 'color-mix(in srgb, var(--body-solid) ' + Math.max(0, Math.min(85, +p.bgVeil || 0)) + '%, transparent)';
                root.style.setProperty('--body-paint', 'linear-gradient(' + v + ', ' + v + '), url("' + img + '") center / cover no-repeat var(--body-solid)');
            }
        }
    } catch (e) { /* dann eben die Standardfarben */ }
})();
