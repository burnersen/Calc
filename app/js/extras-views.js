/* Calc – die Extras als Ansichten: Rechenblatt, Datum & Zeit, Umrechner, Graph.
   Die Rechnungen stehen in extras.js. Jede Ansicht hat dieselbe Form wie die Rechner (el, render, key, paste, copy),
   damit app.js sie genauso umschalten kann. Eingabefelder bekommen nur am Rechner mit Maus von selbst den Fokus. */
(function (C) {
    'use strict';
    const t = (s, v) => C.t(s, v);
    const { h } = C.ui;
    const { Dec } = C;
    const MINUS = '−';
    const fine = () => matchMedia('(pointer: fine)').matches;
    const fo = () => { const nf = C.numfmt(); return { dec: nf.dec, grp: nf.grp, group: nf.group }; };
    const fmt = (d, sig) => C.fmt.num(Dec.from(d), Object.assign({ sig: sig || 12, maxLen: 24 }, fo())).text.replace(/E(−?\d+)$/, '×10^$1');
    const plainCopy = (d, sig) => C.fmt.num(Dec.from(d), { dec: C.numfmt().dec, group: false, sig: sig || 15, maxLen: 40 }).text.replace(MINUS, '-');
    const loc = () => (C.lang === 'en' ? 'en-GB' : 'de-DE');
    async function copy(text) { if (await C.ui.copy(text)) C.ui.toast(t('Kopiert: {v}', { v: text })); }
    const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
    const field = (a) => h('input', Object.assign({ class: 'field', type: 'text', autocomplete: 'off', enterkeyhint: 'done', spellcheck: 'false' }, a));
    function chips(opts, cur, on, cls) {
        const box = h('div', { class: 'chips ' + (cls || '') });
        const fill = v => box.replaceChildren(...opts.map(([id, label]) => h('button', { type: 'button', 'aria-pressed': String(v === id), on: { click: () => { fill(id); on(id); } } }, label)));
        fill(cur);
        return box;
    }
    const row = (label, value, cls, onClick) => h(onClick ? 'button' : 'div', { class: 'to-row ' + (cls || ''), type: onClick ? 'button' : null, on: onClick ? { click: onClick } : null }, h('span', null, label), h('b', null, value));

    /** Gemeinsamer Rahmen: Kopf mit Titel und Knöpfen, darunter die Karte */
    class XView {
        constructor(kind) {
            this.kind = kind;
            this.el = h('div', { class: 'view', id: 'v-' + kind });
            this.box = h('div', { class: 'calc xv xv-' + kind });
            this.el.append(this.box);
        }
        render() {}
        key() { return false; }
        paste() {}
        copy() {}
    }

    /* =====================================================================
       Rechenblatt
       ===================================================================== */
    const DEMO_DE = 'Haushalt Dezember\nMiete = 850\nStrom 92\nInternet 39,99\nEssen 4 x 120\nKosten = summe\nPro Person = Kosten / 2\n\n# Prozente\n19 % von 250\n200 + 10 %\nNetto 100 * 1,19';
    const DEMO_EN = 'Household December\nRent = 850\nPower 92\nInternet 39.99\nFood 4 x 120\nCosts = sum\nPer person = Costs / 2\n\n# Percentages\n19 % of 250\n200 + 10 %\nNet 100 * 1.19';

    class SheetView extends XView {
        constructor() {
            super('sheet');
            this.st = Object.assign({ id: Date.now().toString(36), title: '', text: C.lang === 'en' ? DEMO_EN : DEMO_DE }, C.store.get('sheet', {}));
            this.build();
        }
        save() { clearTimeout(this._sv); this._sv = setTimeout(() => C.store.set('sheet', this.st), 250); }
        build() {
            this.title = field({ class: 'xs-title', placeholder: t('Rechenblatt'), 'aria-label': t('Name des Blatts'), maxlength: 60 });
            this.title.value = this.st.title || '';
            this.title.addEventListener('input', () => { this.st.title = this.title.value; this.save(); });
            this.ta = h('textarea', { class: 'xs-text', spellcheck: 'false', autocomplete: 'off', autocapitalize: 'sentences', 'aria-label': t('Rechenblatt'), placeholder: t('Einfach losschreiben, zum Beispiel: Miete 850') });
            this.ta.value = this.st.text;
            this.ta.addEventListener('input', () => { this.st.text = this.ta.value; this.save(); this.render(); });
            this.mirror = h('div', { class: 'xs-mirror', 'aria-hidden': 'true' });
            this.res = h('div', { class: 'xs-res' });
            this.wrap = h('div', { class: 'xs-wrap' }, this.mirror, this.ta, this.res);
            this.scroll = h('div', { class: 'xs-scroll' }, this.wrap);
            this.totalEl = h('b');
            this.foot = h('button', { type: 'button', class: 'xs-foot', on: { click: () => { if (this.total) copy(plainCopy(this.total)); } } }, h('span', null, t('Summe aller Zeilen')), this.totalEl);
            const head = h('div', { class: 'xv-head' }, this.title,
                C.ui.ib('plus', t('Neues Blatt'), () => this.newSheet()),
                C.ui.ib('help', t('So geht das Rechenblatt'), () => this.help()),
                C.ui.ib('more', t('Mehr'), e => this.menu(e.currentTarget)));
            this.box.append(head, h('div', { class: 'xv-card xs-card' }, this.scroll, this.foot));
            this.ta.addEventListener('focus', () => this.box.classList.add('typing'));
            this.ta.addEventListener('blur', () => this.box.classList.remove('typing'));
        }
        render() {
            const r = C.sheet.evaluate(this.ta.value, { dec: C.numfmt().dec, angle: 'deg' });
            const lines = this.ta.value.split('\n');
            this.mirror.replaceChildren(...lines.map(l => h('div', null, l || '​')));
            this.res.replaceChildren();
            const kids = this.mirror.children;
            r.lines.forEach((x, i) => {
                if (x.kind !== 'val' && x.kind !== 'err') return;
                const top = kids[i].offsetTop, ht = kids[i].offsetHeight;
                const b = x.kind === 'err'
                    ? h('span', { class: 'xs-r err', title: t('Geht nicht') }, '?')
                    : h('button', { type: 'button', class: 'xs-r' + (x.isSum ? ' sum' : ''), title: t('Antippen kopiert'), on: { click: () => copy(plainCopy(x.v)) } }, fmt(x.v));
                b.style.top = top + 'px';
                b.style.height = ht + 'px';
                this.res.append(b);
            });
            this.total = r.total;
            this.totalEl.textContent = r.total ? fmt(r.total) : '–';
        }
        text() {
            const r = C.sheet.evaluate(this.ta.value, { dec: C.numfmt().dec });
            return (this.st.title ? this.st.title + '\n\n' : '') + this.ta.value.split('\n').map((l, i) => {
                const x = r.lines[i];
                return x && x.kind === 'val' ? l + '\t= ' + fmt(x.v) : l;
            }).join('\n');
        }
        copy() { copy(this.text()); }
        paste(s) { this.ta.setRangeText(s, this.ta.selectionStart, this.ta.selectionEnd, 'end'); this.st.text = this.ta.value; this.save(); this.render(); }
        menu(anchor) {
            C.ui.menu(anchor, [
                { label: t('Blätter'), icon: 'archive', on: () => this.history() },
                { label: t('Mit Ergebnissen kopieren'), icon: 'copy', on: () => this.copy() },
                { label: t('Als Textdatei speichern'), icon: 'download', on: () => C.ui.download((this.st.title || t('Rechenblatt')).replace(/[^\p{L}\p{N} _-]/gu, '') + '.txt', this.text()) },
                { label: t('Beispiel einfügen'), icon: 'note', on: () => { this.ta.value += (this.ta.value ? '\n\n' : '') + (C.lang === 'en' ? DEMO_EN : DEMO_DE); this.st.text = this.ta.value; this.save(); this.render(); } },
                { sep: true },
                { label: t('Blatt leeren'), icon: 'trash', danger: true, on: async () => { if (await C.ui.confirm(t('Dieses Blatt leeren?'), t('Leeren'), true)) { this.ta.value = ''; this.st.text = ''; this.save(); this.render(); } } },
            ]);
        }
        archiveCurrent() {
            if (!this.ta.value.trim()) return;
            const list = C.store.get('sheets', []).filter(x => x.id !== this.st.id);
            list.unshift({ id: this.st.id, title: this.st.title, text: this.ta.value, ts: Date.now() });
            C.store.set('sheets', list.slice(0, 100));
        }
        load(s) {
            this.st = { id: s.id, title: s.title || '', text: s.text || '' };
            this.title.value = this.st.title;
            this.ta.value = this.st.text;
            C.store.set('sheet', this.st);
            this.render();
        }
        newSheet() {
            this.archiveCurrent();
            this.load({ id: Date.now().toString(36), title: '', text: '' });
            C.ui.toast(t('Neues Blatt. Das alte liegt unter Blätter.'));
            if (fine()) this.ta.focus();
        }
        history() {
            const list = h('ul', { class: 'hist' });
            const fill = () => {
                const all = C.store.get('sheets', []);
                list.replaceChildren();
                if (!all.length) { list.append(h('li', { class: 'empty' }, t('Noch keine gespeicherten Blätter.'))); return; }
                for (const s of all) {
                    const first = s.text.split('\n').find(l => l.trim()) || '';
                    const b = h('button', { type: 'button', class: 'h xs-h', on: { click: () => { sh.close(); this.archiveCurrent(); this.load(s); C.store.set('sheets', C.store.get('sheets', []).filter(x => x.id !== s.id)); } } },
                        h('span', { class: 'hr' }, s.title || first || t('Rechenblatt')),
                        h('span', { class: 'he' }, s.title ? first : ''),
                        h('span', { class: 'ht' }, new Date(s.ts).toLocaleString(loc(), { dateStyle: 'short', timeStyle: 'short' })));
                    C.ui.longPress(b, () => C.ui.menu(b, [
                        { label: t('Löschen'), danger: true, on: () => { C.store.set('sheets', C.store.get('sheets', []).filter(x => x.id !== s.id)); fill(); } },
                    ]));
                    list.append(h('li', null, b));
                }
            };
            fill();
            const sh = C.ui.sheet({ title: t('Blätter'), body: h('div', null, h('p', null, t('Antippen öffnet das Blatt, das aktuelle wird dabei aufgehoben. Lange drücken zum Löschen.')), list) });
        }
        help() {
            const ex = (code, what) => h('div', { class: 'to-row' }, h('code', null, code), h('small', null, what));
            C.ui.sheet({
                title: t('So geht das Rechenblatt'),
                body: h('div', null,
                    h('p', null, t('Schreib Zeile für Zeile, wie auf einem Zettel. Text ist erlaubt, gerechnet wird mit den Zahlen. Das Ergebnis steht rechts, antippen kopiert es.')),
                    ex('Strom 92', t('Text mit Zahl')), ex('Essen 4 x 120', t('mal, auch × oder *')),
                    ex('Miete = 850', t('merkt sich „Miete“ für später')), ex('Miete + 100', t('rechnet mit dem gemerkten Wert')),
                    ex(t('summe'), t('zählt die Zeilen darüber zusammen, bis zur letzten Leerzeile')),
                    ex(t('vorher') + ' / 2', t('rechnet mit dem Ergebnis der Zeile davor')), ex('* 1,19', t('am Zeilenanfang: Zeile davor mal 1,19')),
                    ex(t('19 % von 250'), '47,5'), ex('200 + 10 %', '220'), ex('√16, sqrt(2), 2^10', t('Wurzel und Potenz')),
                    ex('# ' + t('Überschrift'), t('beginnt einen neuen Abschnitt'))),
            });
        }
        key(e) { if (e.key === 'Enter' || /^[\w\d]$/.test(e.key)) { this.ta.focus(); return false; } return false; }
    }

    /* =====================================================================
       Datum & Zeit
       ===================================================================== */
    const WD = () => (C.lang === 'en' ? ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] : ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa']);
    const longDate = s => { const D = C.dates; const [y, m, d] = s.split('-'); return WD()[D.weekday(s)] + ', ' + (C.lang === 'en' ? d + '/' + m + '/' + y : d + '.' + m + '.' + y); };
    const plural = (n, one, many) => n + ' ' + t(n === 1 ? one : many);
    const n0 = n => n.toLocaleString(loc());

    class DateView extends XView {
        constructor() {
            super('date');
            this.st = Object.assign({ tab: 'span', a: today(), b: today(), state: 'NW', dn: '14', du: 'days', dd: 'after', d0: today(), wf: '08:00', wt: '16:30', wp: '0:30', rate: '', hours: '' }, C.store.get('datev', {}));
            if (!this.st.b || this.st.b === this.st.a) { const D = C.dates; this.st.b = D.fromNo(D.dayNo(this.st.a) + 30); }
            this.form = h('div', { class: 'tool-form' });
            this.out = h('div', { class: 'tool-out', 'aria-live': 'polite' });
            this.tabs = chips([['span', t('Zeitraum')], ['due', t('Frist')], ['work', t('Arbeitszeit')], ['sum', t('Stunden addieren')]], this.st.tab, id => { this.st.tab = id; this.save(); this.build(); }, 'tool-tabs');
            this.box.append(h('div', { class: 'xv-head' }, h('h2', null, t('Datum & Zeit'))), h('div', { class: 'xv-card xv-pad' }, this.tabs, this.form, this.out));
            this.build();
        }
        save() { C.store.set('datev', this.st); }
        inp(id, type, a) {
            const i = h('input', Object.assign({ class: 'field', type, autocomplete: 'off', enterkeyhint: 'done' }, a || {}));
            i.value = this.st[id] || '';
            i.addEventListener('input', () => { this.st[id] = i.value; this.save(); this.calc(); });
            return i;
        }
        tf(label, el, unit) { return h('label', { class: 'tf' }, h('span', null, label), h('span', { class: 'tf-in' }, el, unit ? h('i', null, unit) : null)); }
        stateSel() {
            const s = h('select', { class: 'field', 'aria-label': t('Bundesland') }, ...Object.entries(C.dates.STATES).map(([k, n]) => h('option', { value: k }, n)));
            s.value = this.st.state;
            s.addEventListener('change', () => { this.st.state = s.value; this.save(); this.calc(); });
            return this.tf(t('Feiertage für'), s);
        }
        build() {
            const s = this.st, f = this.form;
            f.replaceChildren();
            if (s.tab === 'span') {
                f.append(this.tf(t('Von'), this.inp('a', 'date')), this.tf(t('Bis'), this.inp('b', 'date')), this.stateSel(),
                    h('div', { class: 'chips', style: { 'justify-content': 'flex-start', margin: '6px 0' } },
                        h('button', { type: 'button', on: { click: () => { s.a = today(); this.save(); this.build(); } } }, t('Von = heute')),
                        h('button', { type: 'button', on: { click: () => { [s.a, s.b] = [s.b, s.a]; this.save(); this.build(); } } }, t('Tauschen'))));
            } else if (s.tab === 'due') {
                f.append(this.tf(t('Ab Datum'), this.inp('d0', 'date')), this.tf(t('Anzahl'), this.inp('dn', 'text', { inputmode: 'numeric' })),
                    chips([['days', t('Tage')], ['workdays', t('Arbeitstage')], ['weeks', t('Wochen')], ['months', t('Monate')], ['years', t('Jahre')]], s.du, id => { s.du = id; this.save(); this.calc(); }),
                    chips([['after', t('danach')], ['before', t('davor')]], s.dd, id => { s.dd = id; this.save(); this.calc(); }),
                    this.stateSel());
            } else if (s.tab === 'work') {
                f.append(this.tf(t('Beginn'), this.inp('wf', 'time')), this.tf(t('Ende'), this.inp('wt', 'time')),
                    this.tf(t('Pause'), this.inp('wp', 'text', { inputmode: 'decimal', placeholder: '0:30' }), 'h:mm'),
                    this.tf(t('Stundenlohn (optional)'), this.inp('rate', 'text', { inputmode: 'decimal' }), '€'));
            } else {
                const ta = h('textarea', { class: 'field xd-hours', rows: 7, spellcheck: 'false', placeholder: '7:45\n8:15\n6,5\n1h 20m\n-0:30', 'aria-label': t('Zeiten, eine pro Zeile') });
                ta.value = s.hours;
                ta.addEventListener('input', () => { s.hours = ta.value; this.save(); this.calc(); });
                f.append(h('p', { class: 'tool-hint' }, t('Eine Zeit pro Zeile: 7:45, 6,5 (Stunden), 1h 20m oder 90 min. Mit Minus abziehen.')), ta,
                    this.tf(t('Stundenlohn (optional)'), this.inp('rate', 'text', { inputmode: 'decimal' }), '€'));
            }
            this.calc();
        }
        calc() {
            const s = this.st, D = C.dates, o = this.out;
            o.replaceChildren();
            const err = msg => o.append(h('p', { class: 'tool-err' }, msg));
            try {
                if (s.tab === 'span') {
                    if (!s.a || !s.b) return err(t('Bitte zwei Daten wählen.'));
                    let a = s.a, b = s.b;
                    const back = D.diff(a, b) < 0;
                    if (back) [a, b] = [b, a];
                    const n = D.diff(a, b), w = D.workdays(a, b, s.state), q = D.ymd(a, b);
                    const parts = [];
                    if (q.y) parts.push(plural(q.y, 'Jahr', 'Jahre'));
                    if (q.m) parts.push(plural(q.m, 'Monat', 'Monate'));
                    parts.push(plural(q.d, 'Tag', 'Tage'));
                    o.append(
                        row(t('Abstand'), plural(n, 'Tag', 'Tage') + (back ? ' ' + t('(rückwärts)') : ''), 'big', () => copy(String(n))),
                        row(t('Mit Endtag gezählt'), plural(n + 1, 'Tag', 'Tage')),
                        row(t('In Wochen'), Math.floor(n / 7) + ' ' + t('Wo.') + ' ' + (n % 7) + ' ' + t('T.')),
                        row(t('In Jahren, Monaten, Tagen'), parts.join(', ')),
                        row(t('Arbeitstage (Mo–Fr, ohne Feiertage)'), n0(w.days), 'big', () => copy(String(w.days))),
                        row(t('Wochentage'), longDate(a) + ' → ' + longDate(b), 'info'),
                        row(t('Kalenderwochen'), t('KW') + ' ' + D.isoWeek(a).week + ' → ' + t('KW') + ' ' + D.isoWeek(b).week, 'info'));
                    if (w.holidays.length) o.append(h('div', { class: 'to-row text' }, t('Feiertage dazwischen') + ': ' + w.holidays.map(([d, nm]) => longDate(d) + ' ' + t(nm)).join(' · ')));
                } else if (s.tab === 'due') {
                    const n = parseInt(String(s.dn).replace(/\D/g, ''), 10);
                    if (!s.d0 || !isFinite(n)) return err(t('Bitte Datum und Anzahl eingeben.'));
                    const r = D.deadline(s.d0, s.dd === 'before' ? -n : n, s.du, s.state);
                    o.append(row(t('Ergebnis'), longDate(r), 'big', () => copy(longDate(r))), row(t('Kalenderwoche'), t('KW') + ' ' + D.isoWeek(r).week + ' / ' + D.isoWeek(r).year, 'info'));
                    if (s.du !== 'workdays' && !D.isWorkday(r, s.state)) {
                        const hn = D.holidayName(r, s.state);
                        const nx = D.nextWorkday(r, s.state);
                        o.append(h('div', { class: 'to-row text' }, (hn ? t('Fällt auf einen Feiertag ({n}).', { n: t(hn) }) : t('Fällt aufs Wochenende.')) + ' ' + t('Nächster Werktag: {d}', { d: longDate(nx) })));
                    }
                } else if (s.tab === 'work') {
                    const p = D.duration(s.wp || '0', C.numfmt().dec);
                    const sec = D.worktime(s.wf, s.wt, p == null ? 0 : p);
                    if (sec == null) return err(t('Bitte Beginn und Ende eingeben.'));
                    this.money(o, sec, t('Arbeitszeit'));
                } else {
                    let sec = 0, n = 0, bad = 0;
                    for (const l of s.hours.split('\n')) { if (!l.trim()) continue; const d = D.duration(l, C.numfmt().dec); if (d == null) bad++; else { sec += d; n++; } }
                    if (!n) return err(t('Noch keine Zeiten.'));
                    this.money(o, sec, t('Summe') + ' (' + plural(n, 'Zeile', 'Zeilen') + ')');
                    if (bad) o.append(h('p', { class: 'tool-err' }, t('{n} Zeilen nicht verstanden.', { n: bad })));
                }
            } catch (e) { err(t('Das geht so nicht.')); }
        }
        money(o, sec, label) {
            const D = C.dates;
            const dec = Dec.int(sec).div(Dec.int(3600), 30);
            o.append(row(label, D.hm(sec), 'big', () => copy(D.hm(sec))),
                row(t('Dezimal (Industriestunden)'), fmt(dec.round(2)) + ' h', null, () => copy(plainCopy(dec.round(2)))),
                row(t('In Minuten'), n0(Math.round(sec / 60)) + ' min'));
            const r = C.parseNum(String(this.st.rate || '').replace(/[^\d.,]/g, ''), C.numfmt().dec);
            if (r && this.st.rate.trim()) {
                const m = dec.mul(Dec.from(r)).round(2);
                o.append(row(t('Verdienst'), C.fmt.num(m, Object.assign({ mode: 'fix', places: 2 }, fo())).text + ' €', 'big', () => copy(plainCopy(m))));
            }
        }
    }

    /* =====================================================================
       Umrechner
       ===================================================================== */
    const CUR = { id: 'cur', de: 'Währung', en: 'Currency' };
    const fxMoney = d => {
        const a = d.abs();
        if (!d.isZero() && a.cmp(Dec.from('0.01')) < 0) return fmt(d, 4);
        return C.fmt.num(d.round(2), Object.assign({ mode: 'fix', places: 2 }, fo())).text;
    };
    const fxPlain = d => C.fmt.num(d.round(2), { dec: C.numfmt().dec, group: false, mode: 'fix', places: 2 }).text.replace(MINUS, '-');

    class UnitsView extends XView {
        constructor() {
            super('units');
            this.st = Object.assign({ cat: 'len', from: {}, v: '1' }, C.store.get('unitsv', {}));
            this.val = field({ class: 'field xu-val', inputmode: 'decimal', 'aria-label': t('Wert') });
            this.val.value = this.st.v;
            this.val.addEventListener('input', () => { this.st.v = this.val.value; this.save(); this.calc(); });
            this.sel = h('select', { class: 'field xu-sel', 'aria-label': t('Einheit') });
            this.sel.addEventListener('change', () => { this.st.from[this.st.cat] = this.sel.value; this.save(); this.calc(); });
            this.list = h('div', { class: 'xu-list', 'aria-live': 'polite' });
            this.cats = h('div', { class: 'chips xu-cats' });
            this.fxInfo = h('div', { class: 'xu-fx', hidden: true });
            this.box.append(h('div', { class: 'xv-head' }, h('h2', null, t('Umrechner'))),
                h('div', { class: 'xv-card xv-pad' }, this.cats, h('div', { class: 'xu-in' }, this.val, this.sel), this.fxInfo, this.list));
            addEventListener('calc:fx', () => { if (this.st.cat === 'cur') this.build(); });
            this.build();
        }
        save() { C.store.set('unitsv', this.st); }
        allCats() { return C.fx ? [CUR].concat(C.units.CATS) : C.units.CATS; }
        cat() { return this.allCats().find(c => c.id === this.st.cat) || C.units.CATS[0]; }
        name(u) { return C.lang === 'en' ? u.en : u.de; }
        build() {
            this.cats.replaceChildren(...this.allCats().map(c => h('button', { type: 'button', 'aria-pressed': String(c.id === this.st.cat), on: { click: () => { this.st.cat = c.id; this.save(); this.build(); } } }, C.lang === 'en' ? c.en : c.de)));
            const c = this.cat();
            if (c.id === 'cur') this.buildCur();
            else {
                this.fxInfo.hidden = true;
                const from = this.st.from[c.id] || (c.units.find(u => u.f === '1') || c.units[0]).id;
                this.st.from[c.id] = from;
                this.sel.replaceChildren(...c.units.map(u => h('option', { value: u.id }, this.name(u) + (c.id === 'base' ? '' : ' (' + u.id + ')'))));
                this.sel.value = from;
                this.val.inputMode = c.id === 'base' ? 'text' : 'decimal';
            }
            this.calc();
            const on = this.cats.querySelector('[aria-pressed="true"]');
            if (on && on.scrollIntoView) on.scrollIntoView({ block: 'nearest', inline: 'nearest' });
        }
        /** Währung: Liste aus den gemerkten EZB-Kursen, beim ersten Mal und wenn fällig neu holen */
        buildCur() {
            const d = C.fx.data(), codes = C.fx.codes();
            if (!codes.includes(this.st.from.cur)) this.st.from.cur = 'EUR';
            this.sel.replaceChildren(...(codes.length ? codes : ['EUR']).map(k => h('option', { value: k }, C.fx.name(k, C.lang) + ' (' + k + ')')));
            this.sel.value = this.st.from.cur;
            this.val.inputMode = 'decimal';
            this.fxInfo.hidden = false;
            this.fxState(d ? null : 'load');
            if (C.fx.stale()) this.fxLoad(false);
        }
        fxState(msg) {
            const d = C.fx.data();
            const when = d ? new Date(d.date + 'T12:00:00').toLocaleDateString(loc()) : '';
            const text = msg === 'load' ? t('Kurse werden geladen …')
                : msg === 'net' ? (d ? t('Kein Netz, es gelten die Kurse vom {d}.', { d: when }) : t('Keine Verbindung. Sobald Internet da ist, kommen die Kurse.'))
                    : msg === 'wait' ? t('Gerade erst geladen, bitte kurz warten.')
                        : t('Kurse der EZB vom {d}', { d: when });
            this.fxInfo.replaceChildren(h('span', null, text),
                h('button', { type: 'button', class: 'btn sm', title: t('Kurse neu laden'), on: { click: () => this.fxLoad(true) } }, t('Neu laden')));
        }
        async fxLoad(force) {
            if (!C.fx.data()) this.fxState('load');
            const r = await C.fx.refresh(force);
            if (this.st.cat !== 'cur') return;
            if (r.ok) { if (!r.changed && force) C.ui.toast(t('Die Kurse sind aktuell.')); this.build(); }
            else this.fxState(r.error === 'wait' ? 'wait' : 'net');
        }
        calc() {
            const c = this.cat(), from = this.st.from[c.id], L = this.list;
            L.replaceChildren();
            const raw = this.val.value.trim();
            if (!raw) return;
            if (c.id === 'base') {
                const base = c.units.find(u => u.id === from).f;
                for (const u of c.units) {
                    const r = C.units.convertBase(raw, base, u.f);
                    L.append(this.line(this.name(u), r == null ? '–' : r, u.id, r));
                }
                return;
            }
            const p = C.parseNum(raw.replace(/[−–]/g, '-').replace(/\s/g, ''), C.numfmt().dec);
            if (p == null) { L.append(h('p', { class: 'tool-err' }, t('Bitte eine Zahl eingeben.'))); return; }
            if (c.id === 'cur') {
                const d = C.fx.data();
                if (!d) return;
                for (const k of C.fx.codes()) {
                    const r = C.fx.convert(p, from, k, d.rates);
                    if (r == null) continue;
                    L.append(this.line(C.fx.name(k, C.lang), fxMoney(r), k, fxPlain(r), k === from));
                }
                return;
            }
            for (const u of c.units) {
                let r = null;
                try { r = C.units.convert(c.id, p, from, u.id).roundSig(12); } catch (e) { r = null; }
                L.append(this.line(this.name(u), r == null ? t('unmöglich') : fmt(r), u.id, r == null ? null : plainCopy(r, 12), u.id === from));
            }
        }
        line(name, value, id, copyText, cur) {
            return h('div', { class: 'xu-row' + (cur ? ' xu-cur' : '') },
                h('button', { type: 'button', class: 'xu-name', title: t('Als Ausgangseinheit nehmen'), on: { click: () => { if (copyText == null) return; this.val.value = copyText; this.st.v = copyText; this.st.from[this.st.cat] = id; this.save(); this.build(); } } },
                    h('span', null, name), h('small', null, this.st.cat === 'base' ? '' : id)),
                h('button', { type: 'button', class: 'xu-val', title: t('Antippen kopiert'), on: { click: () => copyText != null && copy(copyText) } }, value));
        }
        paste(s) { this.val.value = s.trim(); this.st.v = this.val.value; this.save(); this.calc(); }
    }

    /* =====================================================================
       Graph
       ===================================================================== */
    const COLORS_L = ['#1d5fd1', '#c2261d', '#0a7d4f'], COLORS_D = ['#6cb4ff', '#ff8a80', '#5fe0a1'];
    const NAMES = ['f', 'g', 'h'];

    class GraphView extends XView {
        constructor() {
            super('graph');
            this.st = Object.assign({ fx: ['x^2 - 2x - 3', '', ''], on: [true, true, true], vw: { cx: 0, cy: 0, s: 40 } }, C.store.get('graphv', {}));
            this.fns = [null, null, null];
            this.mark = null;
            this.canvas = h('canvas', { class: 'xg-canvas', 'aria-label': t('Graph der Funktionen') });
            this.tip = h('div', { class: 'xg-tip', hidden: true });
            const tools = h('div', { class: 'xg-tools' },
                C.ui.ib('zoomin', t('Vergrößern'), () => this.zoom(1.5)),
                C.ui.ib('zoomout', t('Verkleinern'), () => this.zoom(1 / 1.5)),
                C.ui.ib('expand', t('Ansicht zurücksetzen'), () => this.reset()),
                C.ui.ib('table', t('Wertetabelle'), () => this.table()));
            this.plotEl = h('div', { class: 'xg-plot' }, this.canvas, tools, this.tip);
            this.inputs = h('div', { class: 'xg-fns' });
            this.info = h('div', { class: 'xg-info', 'aria-live': 'polite' });
            this.side = h('div', { class: 'xv-card xg-side' }, this.inputs, this.info);
            this.box.append(h('div', { class: 'xv-card xg-plotcard' }, this.plotEl), this.side);
            this.buildInputs();
            this.gestures();
            if (window.ResizeObserver) new ResizeObserver(() => { this.draw(); this.later(); }).observe(this.plotEl);
        }
        save() { clearTimeout(this._sv); this._sv = setTimeout(() => C.store.set('graphv', this.st), 250); }
        colors() { const c = getComputedStyle(this.box).getPropertyValue('--card').trim(); const rgb = /^#?([0-9a-f]{6})$/i.exec(c); const dark = rgb ? parseInt(rgb[1].slice(2, 4), 16) < 110 : false; return dark ? COLORS_D : COLORS_L; }
        buildInputs() {
            const col = this.colors();
            this.inputs.replaceChildren(...NAMES.map((n, i) => {
                const inp = field({ class: 'field xg-in', placeholder: ['x^2 - 2x - 3', 'sin(x)', '0,5x + 1'][i], autocapitalize: 'off', 'aria-label': n + '(x)' });
                inp.value = this.st.fx[i] || '';
                const err = h('small', { class: 'xg-err' });
                inp.addEventListener('input', () => { this.st.fx[i] = inp.value; this.save(); this.compile(); this.draw(); this.analyse(); });
                const dot = h('button', { type: 'button', class: 'xg-dot', 'aria-pressed': String(this.st.on[i] !== false), title: t('Ein- oder ausblenden'), style: { '--c': col[i] }, on: { click: () => { this.st.on[i] = this.st.on[i] === false; dot.setAttribute('aria-pressed', String(this.st.on[i])); this.save(); this.draw(); this.analyse(); } } });
                return h('div', { class: 'xg-row' }, dot, h('label', null, n + '(x) ='), inp, err);
            }));
            this.compile();
        }
        compile() {
            const errs = this.inputs.querySelectorAll('.xg-err');
            this.st.fx.forEach((s, i) => {
                try { this.fns[i] = C.plot.compile(s); errs[i] && (errs[i].textContent = ''); }
                catch (e) { this.fns[i] = null; if (errs[i]) errs[i].textContent = t('Nicht verstanden'); }
            });
        }
        active() { return this.fns.map((f, i) => (f && this.st.on[i] !== false ? i : -1)).filter(i => i >= 0); }
        render() {
            const col = this.colors();
            this.inputs.querySelectorAll('.xg-dot').forEach((d, i) => d.style.setProperty('--c', col[i]));
            this.draw(); this.later();
        }
        /* Koordinaten: cx, cy = Mitte, s = Pixel pro Einheit */
        toPx(x, y) { const v = this.st.vw; return [this.W / 2 + (x - v.cx) * v.s, this.H / 2 - (y - v.cy) * v.s]; }
        fromPx(px, py) { const v = this.st.vw; return [v.cx + (px - this.W / 2) / v.s, v.cy - (py - this.H / 2) / v.s]; }
        range() { const [a] = this.fromPx(0, 0), [b] = this.fromPx(this.W, 0); return [a, b]; }
        draw() {
            const cv = this.canvas, r = this.plotEl.getBoundingClientRect();
            if (!r.width || !r.height) return;
            const dpr = Math.min(3, devicePixelRatio || 1);
            this.W = r.width; this.H = r.height;
            if (cv.width !== Math.round(r.width * dpr) || cv.height !== Math.round(r.height * dpr)) { cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr); }
            const g = cv.getContext('2d');
            g.setTransform(dpr, 0, 0, dpr, 0, 0);
            const cs = getComputedStyle(this.box);
            const text = cs.getPropertyValue('--text').trim() || '#000', line = cs.getPropertyValue('--line').trim() || '#ccc', muted = cs.getPropertyValue('--muted').trim() || '#666';
            g.clearRect(0, 0, this.W, this.H);
            const v = this.st.vw;
            // Gitter: Schritt 1, 2 oder 5 mal Zehnerpotenz, etwa alle 60 px
            const raw = 60 / v.s, p = Math.pow(10, Math.floor(Math.log10(raw))), m = raw / p;
            const step = (m < 1.5 ? 1 : m < 3.5 ? 2 : 5) * p;
            const [x0, y1] = this.fromPx(0, 0), [x1, y0] = this.fromPx(this.W, this.H);
            g.lineWidth = 1;
            g.strokeStyle = line;
            g.beginPath();
            for (let x = Math.ceil(x0 / step) * step; x <= x1; x += step) { const [px] = this.toPx(x, 0); g.moveTo(Math.round(px) + .5, 0); g.lineTo(Math.round(px) + .5, this.H); }
            for (let y = Math.ceil(y0 / step) * step; y <= y1; y += step) { const [, py] = this.toPx(0, y); g.moveTo(0, Math.round(py) + .5); g.lineTo(this.W, Math.round(py) + .5); }
            g.stroke();
            // Achsen
            const [ax, ay] = this.toPx(0, 0);
            g.strokeStyle = text; g.lineWidth = 1.4;
            g.beginPath(); g.moveTo(0, ay); g.lineTo(this.W, ay); g.moveTo(ax, 0); g.lineTo(ax, this.H); g.stroke();
            // Beschriftung
            g.fillStyle = muted; g.font = '12px ' + (cs.getPropertyValue('--ui-font') || 'sans-serif');
            const lab = n => { const s = Math.abs(n) < step / 1e6 ? '0' : C.plot.clean(n).toString().replace('-', MINUS); return C.numfmt().dec === ',' ? s.replace('.', ',') : s; };
            const ly = Math.min(Math.max(ay + 14, 14), this.H - 4), lx = Math.min(Math.max(ax + 4, 4), this.W - 40);
            g.textAlign = 'center';
            for (let x = Math.ceil(x0 / step) * step; x <= x1; x += step) { if (Math.abs(x) < step / 2) continue; const [px] = this.toPx(x, 0); g.fillText(lab(x), px, ly); }
            g.textAlign = 'left';
            for (let y = Math.ceil(y0 / step) * step; y <= y1; y += step) { if (Math.abs(y) < step / 2) continue; const [, py] = this.toPx(0, y); g.fillText(lab(y), lx, py - 3); }
            // Funktionen
            const col = this.colors();
            g.lineWidth = 2.4; g.lineJoin = 'round';
            for (const i of this.active()) {
                const f = this.fns[i];
                g.strokeStyle = col[i];
                g.beginPath();
                let pen = false, lastY = null;
                for (let px = 0; px <= this.W; px += 1) {
                    const [x] = this.fromPx(px, 0);
                    const y = f(x);
                    if (!isFinite(y)) { pen = false; lastY = null; continue; }
                    const [, py] = this.toPx(x, y);
                    // Sprung an einer Polstelle nicht verbinden
                    if (pen && lastY != null && Math.abs(py - lastY) > this.H * 2) pen = false;
                    const cy = Math.max(-this.H * 4, Math.min(this.H * 5, py));
                    if (pen) g.lineTo(px, cy); else g.moveTo(px, cy);
                    pen = true; lastY = py;
                }
                g.stroke();
            }
            if (this.mark) {
                const [px, py] = this.toPx(this.mark.x, this.mark.y);
                g.fillStyle = this.mark.c || text; g.strokeStyle = cs.getPropertyValue('--card').trim() || '#fff'; g.lineWidth = 2;
                g.beginPath(); g.arc(px, py, 5.5, 0, Math.PI * 2); g.fill(); g.stroke();
            }
        }
        num(x) { const s = String(C.plot.clean(Number(x.toFixed(4)))).replace('-', MINUS); return C.numfmt().dec === ',' ? s.replace('.', ',') : s; }
        pt(x, y) { return '(' + this.num(x) + (C.numfmt().dec === ',' ? ' | ' : ', ') + this.num(y) + ')'; }
        analyse() {
            const I = this.info;
            I.replaceChildren();
            const act = this.active();
            if (!act.length || !this.W) return;
            const [a, b] = this.range(), col = this.colors();
            const chip = (label, x, y, c) => h('button', { type: 'button', class: 'xg-pt', style: { '--c': c }, on: { click: () => { this.mark = { x, y, c }; this.showTip(x, y, c, label); this.draw(); } } }, label);
            for (const i of act) {
                const f = this.fns[i], n = NAMES[i], c = col[i];
                const z = C.plot.roots(f, a, b).slice(0, 12), e = C.plot.extrema(f, a, b).slice(0, 12), y0 = f(0);
                const grp = h('div', { class: 'xg-grp' }, h('h3', { style: { color: c } }, n + '(x) = ' + this.st.fx[i]));
                const list = h('div', { class: 'xg-pts' });
                for (const x of z) list.append(chip(t('Nullstelle') + ' ' + this.pt(x, 0), x, 0, c));
                for (const p of e) list.append(chip((p.kind === 'max' ? t('Hochpunkt') : t('Tiefpunkt')) + ' ' + this.pt(p.x, p.y), p.x, p.y, c));
                if (isFinite(y0)) list.append(chip(t('y-Achse') + ' ' + this.pt(0, y0), 0, y0, c));
                if (!list.children.length) list.append(h('small', null, t('Im sichtbaren Bereich nichts Besonderes.')));
                grp.append(list);
                I.append(grp);
            }
            for (let k = 0; k < act.length; k++) for (let l = k + 1; l < act.length; l++) {
                const i = act[k], j = act[l], f = this.fns[i], g2 = this.fns[j];
                const xs = C.plot.roots(x => f(x) - g2(x), a, b).slice(0, 12);
                if (!xs.length) continue;
                const list = h('div', { class: 'xg-pts' }, ...xs.map(x => chip(t('Schnittpunkt') + ' ' + this.pt(x, f(x)), x, f(x))));
                I.append(h('div', { class: 'xg-grp' }, h('h3', null, t('{a} und {b} schneiden sich', { a: NAMES[i], b: NAMES[j] })), list));
            }
            I.append(h('p', { class: 'tool-hint' }, t('Gesucht wird im sichtbaren Bereich. Ziehen verschiebt, zwei Finger oder Mausrad zoomen, Tippen zeigt den Wert. Winkel im Bogenmaß.')));
        }
        showTip(x, y, c, label) {
            const [px, py] = this.toPx(x, y);
            this.tip.hidden = false;
            this.tip.textContent = (label ? label.replace(/\s*\(.*$/, '') + ' ' : '') + this.pt(x, y);
            this.tip.style.setProperty('--c', c || 'var(--text)');
            this.tip.style.left = Math.max(6, Math.min(this.W - this.tip.offsetWidth - 6, px - this.tip.offsetWidth / 2)) + 'px';
            this.tip.style.top = (py > 50 ? py - 40 : py + 14) + 'px';
        }
        trace(px) {
            const [x] = this.fromPx(px, 0), col = this.colors();
            let best = null;
            for (const i of this.active()) {
                const y = this.fns[i](x);
                if (!isFinite(y)) continue;
                const [, py] = this.toPx(x, y);
                const d = Math.abs(py - this._ty);
                if (!best || d < best.d) best = { d, x, y, c: col[i], n: NAMES[i] };
            }
            if (!best) { this.tip.hidden = true; this.mark = null; this.draw(); return; }
            this.mark = { x: best.x, y: best.y, c: best.c };
            this.draw();
            this.showTip(best.x, best.y, best.c, best.n + ':');
        }
        zoom(k, px, py) {
            const v = this.st.vw;
            if (px == null) { px = this.W / 2; py = this.H / 2; }
            const [x, y] = this.fromPx(px, py);
            v.s = Math.max(1e-4, Math.min(1e7, v.s * k));
            const [x2, y2] = this.fromPx(px, py);
            v.cx += x - x2; v.cy += y - y2;
            this.save(); this.draw(); this.later();
        }
        later() { clearTimeout(this._an); this._an = setTimeout(() => this.analyse(), 180); }
        reset() { this.st.vw = { cx: 0, cy: 0, s: Math.max(20, Math.min(this.W, this.H) / 14) }; this.mark = null; this.tip.hidden = true; this.save(); this.draw(); this.analyse(); }
        gestures() {
            const cv = this.canvas, pts = new Map();
            let moved = false, startDist = 0, startS = 0, last = null;
            cv.style.touchAction = 'none';
            cv.addEventListener('pointerdown', e => {
                cv.setPointerCapture(e.pointerId);
                pts.set(e.pointerId, [e.offsetX, e.offsetY]);
                moved = false; last = [e.offsetX, e.offsetY];
                if (pts.size === 2) { const [p, q] = [...pts.values()]; startDist = Math.hypot(p[0] - q[0], p[1] - q[1]); startS = this.st.vw.s; }
            });
            cv.addEventListener('pointermove', e => {
                if (!pts.has(e.pointerId)) return;
                const prev = pts.get(e.pointerId);
                pts.set(e.pointerId, [e.offsetX, e.offsetY]);
                if (pts.size === 2) {
                    const [p, q] = [...pts.values()], d = Math.hypot(p[0] - q[0], p[1] - q[1]);
                    if (startDist > 10) { const k = (startS * d / startDist) / this.st.vw.s; this.zoom(k, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); }
                    moved = true;
                    return;
                }
                const dx = e.offsetX - prev[0], dy = e.offsetY - prev[1];
                if (!moved && Math.hypot(e.offsetX - last[0], e.offsetY - last[1]) < 6) return;
                moved = true;
                const v = this.st.vw;
                v.cx -= dx / v.s; v.cy += dy / v.s;
                this.tip.hidden = true;
                this.draw(); this.save(); this.later();
            });
            const up = e => {
                if (!pts.has(e.pointerId)) return;
                pts.delete(e.pointerId);
                if (!moved && pts.size === 0) { this._ty = e.offsetY; this.trace(e.offsetX); }
            };
            cv.addEventListener('pointerup', up);
            cv.addEventListener('pointercancel', e => pts.delete(e.pointerId));
            cv.addEventListener('wheel', e => { e.preventDefault(); this.zoom(Math.exp(-e.deltaY * 0.0015), e.offsetX, e.offsetY); }, { passive: false });
        }
        table() {
            const st = Object.assign({ x0: '-3', dx: '1' }, C.store.get('graphtab', {}));
            const out = h('div', { class: 'xg-table' });
            const fill = () => {
                const dec = C.numfmt().dec;
                const a = Number(C.parseNum(String(st.x0), dec)), d = Number(C.parseNum(String(st.dx), dec));
                out.replaceChildren();
                if (!isFinite(a) || !isFinite(d) || d <= 0) { out.append(h('p', { class: 'tool-err' }, t('Bitte Start und Schrittweite eingeben.'))); return; }
                const act = this.active();
                const tb = h('table', null, h('thead', null, h('tr', null, h('th', null, 'x'), ...act.map(i => h('th', null, NAMES[i] + '(x)')))));
                const body = h('tbody');
                for (let k = 0; k < 41; k++) {
                    const x = C.plot.clean(a + k * d);
                    body.append(h('tr', null, h('td', null, this.num(x)), ...act.map(i => { const y = this.fns[i](x); return h('td', null, isFinite(y) ? this.num(y) : '–'); })));
                }
                tb.append(body);
                out.append(tb);
                C.store.set('graphtab', st);
            };
            const inp = (k, label) => { const i = field({ inputmode: 'decimal', 'aria-label': label }); i.value = st[k]; i.addEventListener('input', () => { st[k] = i.value; fill(); }); return h('label', { class: 'tf' }, h('span', null, label), h('span', { class: 'tf-in' }, i)); };
            fill();
            C.ui.sheet({ title: t('Wertetabelle'), body: h('div', null, inp('x0', t('Start bei x =')), inp('dx', t('Schrittweite')), out) });
        }
        copy() { copy(this.st.fx.filter(Boolean).map((s, i) => NAMES[i] + '(x) = ' + s).join('\n')); }
    }

    C.SheetView = SheetView;
    C.DateView = DateView;
    C.UnitsView = UnitsView;
    C.GraphView = GraphView;
})(self.Calc = self.Calc || {});
