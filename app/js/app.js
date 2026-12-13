/* Calc – Start und Zusammenspiel: Modus wechseln, Einstellungen, Tastatur am Rechner, Offline-Vorrat und Updates. */
(function (C) {
    'use strict';
    const t = (s, v) => C.t(s, v);
    const { h } = C.ui;
    const MODES = ['basic', 'sci', 'office', 'sheet', 'date', 'units', 'graph'];
    const EXTRAS = { sheet: ['Rechenblatt', 'Blatt', 'note'], date: ['Datum & Zeit', 'Datum', 'history'], units: ['Umrechner', 'Maße', 'arrow'], graph: ['Graph', 'Graph', 'zoomin'] };
    const segIndex = m => Math.min(MODES.indexOf(m), 3);
    const root = document.documentElement;

    C.VERSION = (document.querySelector('meta[name="calc-version"]') || {}).content || '';
    C.settings = C.store.settings();

    const app = C.app = {
        views: {},
        mode: 'basic',
        installEvent: null,

        /** Einstellungen ändern, speichern und überall anwenden */
        set(patch, quiet) {
            Object.assign(C.settings, patch);
            const save = Object.assign({}, C.settings);
            delete save.sciAngle;
            C.store.set('settings', save);
            if (quiet) return;
            if ('lang' in patch) { C.setLang(C.settings.lang); C.applyI18n(document); rebuild(); }
            C.theme.apply(C.settings);
            app.refresh();
        },

        refresh() {
            for (const m of MODES) if (app.views[m]) app.views[m].render();
        },

        setMode(m, noAnim) {
            if (!MODES.includes(m)) m = 'basic';
            const from = app.mode;
            app.mode = m;          // sofort, damit Tastendrücke während der Animation schon im neuen Modus landen
            const go = () => {
                root.dataset.mode = m;
                for (const k of MODES) app.views[k].el.classList.toggle('on', k === m);
                document.querySelectorAll('.seg button').forEach((b, i) => { b.setAttribute('aria-selected', String(segIndex(m) === i)); b.tabIndex = segIndex(m) === i ? 0 : -1; });
                document.querySelector('.seg').style.setProperty('--i', String(segIndex(m)));
                if (EXTRAS[m]) C.store.set('extra', m);
                extraLabel();
                const hb = document.getElementById('btnHist');
                const hist = m === 'office' || m === 'sheet' ? 'archive' : 'history';
                hb.replaceChildren(C.ui.icon(hist));
                hb.setAttribute('aria-label', m === 'office' ? t('Archiv') : m === 'sheet' ? t('Blätter') : t('Verlauf'));
                hb.title = hb.getAttribute('aria-label');
                hb.style.visibility = app.views[m].history ? '' : 'hidden';
                C.store.set('mode', m);
                app.views[m].render();
                requestAnimationFrame(() => app.views[m].render());
            };
            const motion = C.settings.motion !== 'off' && !matchMedia('(prefers-reduced-motion: reduce)').matches;
            if (!noAnim && motion && document.startViewTransition && from !== m) document.startViewTransition(go);
            else go();
        },

        async install() {
            const ev = app.installEvent;
            if (!ev) return C.settingsUI.installHelp();
            ev.prompt();
            try { await ev.userChoice; } catch (e) { /* egal */ }
            app.installEvent = null;
            document.querySelectorAll('dialog.sheet').forEach(d => d.close());
        },

        /** Wie steht es um den Offline-Vorrat? */
        async offlineState() {
            if (!('serviceWorker' in navigator)) return t('Dieser Browser kann Calc nicht offline vorhalten.');
            if (location.protocol === 'file:') return t('Offline geht erst, wenn Calc über eine Webseite (https) geöffnet wird.');
            try {
                const reg = await navigator.serviceWorker.getRegistration();
                if (!reg || !reg.active) return t('Wird gerade eingerichtet …');
                const keys = await caches.keys();
                const mine = keys.find(k => k.startsWith('calc-'));
                if (!mine) return t('Wird gerade eingerichtet …');
                const n = (await (await caches.open(mine)).keys()).length;
                return t('Bereit: Version {v}, {n} Dateien auf dem Gerät. Calc läuft auch ohne Internet.', { v: C.VERSION, n });
            } catch (e) { return t('Unbekannt'); }
        },

        async checkUpdate(manual) {
            if (!('serviceWorker' in navigator)) return;
            const reg = await navigator.serviceWorker.getRegistration();
            if (!reg) return;
            try { await reg.update(); } catch (e) { if (manual) C.ui.toast(t('Keine Verbindung. Calc läuft trotzdem weiter.')); return; }
            if (manual && !reg.installing && !reg.waiting) C.ui.toast(t('Calc ist auf dem neuesten Stand ({v}).', { v: C.VERSION }));
        },

        /** Vollbild über die Fullscreen API: Android, Computer, iPad. Das iPhone kann das für Seiten nicht. */
        canFullscreen() {
            const el = document.documentElement;
            return !!(el.requestFullscreen || el.webkitRequestFullscreen) && !/iPhone|iPod/.test(navigator.userAgent);
        },
        isFullscreen() { return !!(document.fullscreenElement || document.webkitFullscreenElement); },
        toggleFullscreen(on) {
            const el = document.documentElement;
            if (on == null) on = !app.isFullscreen();
            try {
                if (on) { const p = (el.requestFullscreen || el.webkitRequestFullscreen).call(el, { navigationUI: 'hide' }); if (p && p.catch) p.catch(() => {}); }
                else { const p = (document.exitFullscreen || document.webkitExitFullscreen).call(document); if (p && p.catch) p.catch(() => {}); }
            } catch (e) { /* geht hier nicht */ }
        },

        wakeLock: null,
        async wake() {
            try {
                if (C.settings.wake && 'wakeLock' in navigator && document.visibilityState === 'visible') {
                    if (!app.wakeLock) { app.wakeLock = await navigator.wakeLock.request('screen'); app.wakeLock.addEventListener('release', () => { app.wakeLock = null; }); }
                } else if (!C.settings.wake && app.wakeLock) { await app.wakeLock.release(); app.wakeLock = null; }
            } catch (e) { app.wakeLock = null; }
        },
    };

    /* ---------- Aufbau ---------- */
    function build() {
        const stage = document.getElementById('stage');
        app.views.basic = new C.ExprView('basic');
        app.views.sci = new C.ExprView('sci');
        if (C.settings.sciAngle) app.views.sci.calc.angle = C.settings.sciAngle;
        app.views.office = new C.OfficeView();
        app.views.sheet = new C.SheetView();
        app.views.date = new C.DateView();
        app.views.units = new C.UnitsView();
        app.views.graph = new C.GraphView();
        stage.replaceChildren(...MODES.map(m => app.views[m].el));
    }
    /** Vierter Knopf im Umschalter: zeigt das zuletzt benutzte Extra, Antippen öffnet die Auswahl */
    function extraLabel() {
        const b = document.querySelectorAll('.seg button')[3];
        if (!b) return;
        const m = EXTRAS[app.mode] ? app.mode : null;
        const long = b.querySelector('.long'), short = b.querySelector('.short');
        long.textContent = m ? t(EXTRAS[m][0]) : t('Extras');
        short.textContent = m ? t(EXTRAS[m][1]) : t('Extras');
    }
    function extrasMenu(anchor) {
        C.ui.menu(anchor, Object.keys(EXTRAS).map(k => ({ label: t(EXTRAS[k][0]), icon: EXTRAS[k][2], checked: app.mode === k, on: () => app.setMode(k) })));
    }
    function rebuild() {
        build();
        app.setMode(app.mode, true);
    }

    function bar() {
        const seg = document.querySelector('.seg');
        const segMode = i => (i < 3 ? MODES[i] : (EXTRAS[app.mode] ? app.mode : C.store.get('extra', 'sheet')));
        seg.querySelectorAll('button').forEach((b, i) => {
            b.addEventListener('click', () => (i === 3 ? extrasMenu(b) : app.setMode(MODES[i])));
            b.addEventListener('keydown', e => {
                if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
                    e.preventDefault();
                    const j = (i + (e.key === 'ArrowRight' ? 1 : 3)) % 4;
                    app.setMode(segMode(j));
                    seg.querySelectorAll('button')[j].focus();
                }
            });
        });
        // Wischen über den Umschalter wechselt den Modus
        let sx = null;
        seg.addEventListener('pointerdown', e => { sx = e.clientX; });
        seg.addEventListener('pointerup', e => {
            if (sx == null) return;
            const dx = e.clientX - sx; sx = null;
            if (Math.abs(dx) > 50) app.setMode(segMode(Math.max(0, Math.min(3, segIndex(app.mode) + (dx > 0 ? 1 : -1)))));
        });
        document.getElementById('btnHist').addEventListener('click', () => (app.mode === 'office' ? app.views.office.archive() : app.views[app.mode].history && app.views[app.mode].history()));
        document.getElementById('btnTheme').addEventListener('click', () => C.theme.picker());
        document.getElementById('btnMenu').addEventListener('click', e => C.ui.menu(e.currentTarget, [
            { label: t('Einstellungen'), icon: 'settings', on: () => C.settingsUI.open() },
            { label: t('Design'), icon: 'palette', on: () => C.theme.picker() },
            { label: t('Farben anpassen'), icon: 'drop', on: () => C.theme.mixer() },
            { sep: true },
            app.mode === 'office' ? { label: t('Archiv'), icon: 'archive', on: () => app.views.office.archive() } : app.mode === 'sheet' ? { label: t('Blätter'), icon: 'archive', on: () => app.views.sheet.history() } : app.views[app.mode].history ? { label: t('Verlauf'), icon: 'history', on: () => app.views[app.mode].history() } : null,
            { label: t('Hilfe und Tastenkürzel'), icon: 'help', on: () => C.settingsUI.help() },
            app.canFullscreen() ? { label: app.isFullscreen() ? t('Vollbild beenden') : t('Vollbild'), icon: 'expand', on: () => app.toggleFullscreen() } : null,
            matchMedia('(display-mode: standalone)').matches || navigator.standalone ? null : { label: t('Als App installieren'), icon: 'install', on: () => app.install() },
        ]));
    }

    /* ---------- Tastatur am Rechner ---------- */
    function keyboard() {
        document.addEventListener('keydown', e => {
            if (e.defaultPrevented || e.isComposing) return;
            const tag = (e.target && e.target.tagName) || '';
            if (/^(INPUT|TEXTAREA|SELECT)$/.test(tag) || (e.target && e.target.isContentEditable)) return;
            if (C.ui.anyOpen()) return;
            if (e.altKey && /^Digit[1-7]$/.test(e.code)) { e.preventDefault(); app.setMode(MODES[+e.code.slice(5) - 1]); return; }
            if (e.altKey && /^[1-7]$/.test(e.key)) { e.preventDefault(); app.setMode(MODES[+e.key - 1]); return; }
            if (e.key === '?' || e.key === 'F1') { e.preventDefault(); C.settingsUI.help(); return; }
            const v = app.views[app.mode];
            if ((e.ctrlKey || e.metaKey) && (e.key === 'c' || e.key === 'C')) {
                if (String(getSelection()).length) return;
                e.preventDefault();
                app.mode === 'office' ? v.copyValue() : v.copy();
                return;
            }
            if ((e.ctrlKey || e.metaKey) && (e.key === 'z' || e.key === 'Z') && app.mode === 'office') { e.preventDefault(); v.undo(); return; }
            if (e.ctrlKey || e.metaKey || (e.altKey && !/^[0-9]$/.test(e.key))) return;
            if (e.key === ' ' && document.activeElement && document.activeElement.classList.contains('k')) return;
            if (e.key === 'Enter' && document.activeElement && /^(BUTTON|A)$/.test(document.activeElement.tagName) && !document.activeElement.classList.contains('k')) return;
            if (v.key(e)) e.preventDefault();
        });
        document.addEventListener('paste', e => {
            const tag = (e.target && e.target.tagName) || '';
            if (/^(INPUT|TEXTAREA)$/.test(tag) || C.ui.anyOpen()) return;
            const s = e.clipboardData && e.clipboardData.getData('text');
            if (s) { e.preventDefault(); app.views[app.mode].paste(s); }
        });
    }

    /* ---------- Vollbild ----------
       Installiert (Home-Bildschirm) läuft Calc randlos wie die Laufschrift von LED. Auf iOS macht das allein CSS
       (html mindestens bildschirmhoch, siehe app.css, WebKit-Bug 301108). Die Klasse 'standalone' ist dafür da, weil
       display-mode auf iOS nicht immer stimmt; navigator.standalone stimmt dort. Kein Messen, kein Nachregeln. */
    function fullscreen() {
        const standalone = () => matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches || navigator.standalone === true;
        const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
        root.classList.toggle('standalone', standalone());
        // Android und Co.: installierte App beim Tippen ins echte Vollbild, ohne Statusleiste und Navigationsleiste
        const touch = matchMedia('(pointer: coarse)').matches;
        document.addEventListener('pointerup', () => {
            if (!C.settings.fullscreen || !touch || ios || !standalone() || !app.canFullscreen() || app.isFullscreen()) return;
            if (document.querySelector('dialog[open] input:focus')) return;
            app.toggleFullscreen(true);
        }, true);
    }

    /* ---------- Offline: Service Worker ---------- */
    /* Updates kommen von selbst, wie bei LED Lauftext:
       1. Der Server holt sich neue Releases von GitHub (calc-update.php, nur wenn PHP da ist).
       2. Der Browser fragt bei jedem Start, beim Zurückkommen in die App und wenn das Netz wiederkommt nach sw.js.
       3. Ist eine neue Version komplett geladen, übernimmt sie, und Calc lädt sich im nächsten ruhigen Moment neu:
          kein Fenster offen und seit ein paar Sekunden nichts getippt, oder gleich, wenn die App im Hintergrund ist.
          Alles, was man gerechnet hat, liegt im Speicher des Geräts und ist danach wieder da. */
    function serviceWorker() {
        if (!('serviceWorker' in navigator) || location.protocol === 'file:') return;
        let reloading = false, lastTouch = Date.now(), pending = false;
        const hadController = !!navigator.serviceWorker.controller;
        ['pointerdown', 'keydown'].forEach(ev => addEventListener(ev, () => { lastTouch = Date.now(); }, true));
        const reloadSoon = () => {
            if (reloading) return;
            if (document.visibilityState === 'hidden' || (!C.ui.anyOpen() && Date.now() - lastTouch > 4000)) {
                reloading = true;
                try { sessionStorage.setItem('calc_updated', '1'); } catch (e) { /* egal */ }
                location.reload();
                return;
            }
            pending = true;
            setTimeout(reloadSoon, 2000);
        };
        navigator.serviceWorker.addEventListener('controllerchange', () => { if (hadController) reloadSoon(); });
        document.addEventListener('visibilitychange', () => { if (pending && document.visibilityState === 'hidden') reloadSoon(); });
        try {
            if (sessionStorage.getItem('calc_updated')) {
                sessionStorage.removeItem('calc_updated');
                setTimeout(() => C.ui.toast(t('Calc ist jetzt auf Version {v}.', { v: C.VERSION })), 600);
            }
        } catch (e) { /* egal */ }
        const check = () => { if (navigator.onLine !== false) navigator.serviceWorker.getRegistration().then(r => r && r.update()).catch(() => {}); };
        navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(reg => {
            reg.update().catch(() => {});
            setInterval(check, 30 * 60 * 1000);
        }).catch(() => {});
        document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') check(); });
        addEventListener('online', () => { serverUpdate(); check(); });
        serverUpdate();
        // nach dem Server-Update gleich noch einmal nachsehen, ob die neue Version schon da ist
        setTimeout(check, 45000);
        if (matchMedia('(display-mode: standalone)').matches && navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
    }

    /** Den Server bitten, bei GitHub nach einer neuen Version zu sehen. Ohne PHP oder ohne Netz passiert einfach nichts. */
    let serverAsked = 0;
    function serverUpdate() {
        if (location.protocol !== 'https:' && location.hostname !== 'localhost') return;
        if (navigator.onLine === false || Date.now() - serverAsked < 10 * 60 * 1000) return;
        serverAsked = Date.now();
        fetch('calc-update.php', { cache: 'no-store', credentials: 'omit' }).catch(() => {});
    }

    /* ---------- Los ---------- */
    function start() {
        C.setLang(C.settings.lang);
        C.applyI18n(document);
        C.theme.apply(C.settings);
        build();
        bar();
        keyboard();
        const q = new URLSearchParams(location.search).get('mode');
        app.setMode(MODES.includes(q) ? q : C.store.get('mode', 'basic'), true);
        let rt = 0;
        const onResize = () => { cancelAnimationFrame(rt); rt = requestAnimationFrame(() => { C.theme.apply(C.settings); app.views[app.mode].render(); }); };
        addEventListener('resize', onResize);
        if (window.ResizeObserver) new ResizeObserver(onResize).observe(document.getElementById('stage'));
        document.fonts && document.fonts.ready.then(() => app.views[app.mode].render());
        addEventListener('beforeinstallprompt', e => { e.preventDefault(); app.installEvent = e; });
        addEventListener('appinstalled', () => { app.installEvent = null; C.ui.toast(t('Calc ist installiert.')); if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); });
        document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { app.wake(); fxLater(); } });
        // Wechselkurse nur nachladen, wenn sie schon einmal gebraucht wurden (sonst geht nichts ins Netz)
        const fxLater = () => { if (C.fx && C.fx.data() && navigator.onLine !== false) setTimeout(() => C.fx.refresh(), 3000); };
        addEventListener('online', fxLater);
        fxLater();
        app.wake();
        fullscreen();
        serviceWorker();
        root.classList.add('ready');
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
    else start();
})(self.Calc = self.Calc || {});
