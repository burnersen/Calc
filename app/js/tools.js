/* Calc – Büro-Werkzeuge: MwSt, gemischte Rechnung, Dreisatz, Skonto, Rabatt, Kalkulation, Zinsen, Prozent, Währung.
   Oben die reinen Rechnungen (C.tools, getestet in tests/run.js), unten das Fenster dazu.
   Alles mit exakten Dezimalzahlen. Gerundet wird mit den Stellen und der Rundung des Büro-Rechners (r = Rundungsfunktion),
   und zwar so, dass Teile immer exakt das Ganze ergeben: Netto + Steuer = Brutto, Rechnung − Skonto = Zahlbetrag. */
(function (C) {
    'use strict';
    const { Dec, CalcError } = C;
    const D = x => (x instanceof Dec ? x : Dec.from(String(x)));
    const H = Dec.from('100');
    const ok = x => x != null && x !== '';

    const tools = {};

    /** MwSt: aus einem bekannten Betrag (net, gross oder tax) die beiden anderen */
    tools.vat = function (given, value, rate, r) {
        const p = D(rate), v = D(value);
        let net, tax, gross;
        if (given === 'net') { net = r(v); tax = r(net.mul(p).div(H)); gross = net.add(tax); }
        else if (given === 'gross') { gross = r(v); net = r(gross.div(Dec.ONE.add(p.div(H)))); tax = gross.sub(net); }
        else {
            if (p.isZero()) throw new CalcError('math');
            tax = r(v); net = r(tax.mul(H).div(p)); gross = net.add(tax);
        }
        return { net, tax, gross };
    };

    /** Gemischte Rechnung: Positionen [{ net, rate }], Steuer je Satz auf die Summe der Netto-Beträge (wie auf der Rechnung) */
    tools.mixed = function (rows, r) {
        const by = new Map();
        for (const x of rows) {
            if (!ok(x.net)) continue;
            const k = D(x.rate).toPlain();
            by.set(k, (by.get(k) || Dec.ZERO).add(D(x.net)));
        }
        const groups = [];
        let net = Dec.ZERO, tax = Dec.ZERO;
        for (const [rate, n0] of [...by.entries()].sort((a, b) => D(b[0]).cmp(D(a[0])))) {
            const n = r(n0), tx = r(n.mul(D(rate)).div(H));
            groups.push({ rate, net: n, tax: tx, gross: n.add(tx) });
            net = net.add(n); tax = tax.add(tx);
        }
        return { groups, net, tax, gross: net.add(tax) };
    };

    /** Dreisatz: a → b, also c → ? Gerade: je mehr, desto mehr. Umgekehrt: je mehr, desto weniger. */
    tools.rule3 = function (a, b, c, inverse, r) {
        a = D(a); b = D(b); c = D(c);
        if (inverse) { if (c.isZero()) throw new CalcError('math'); return r(a.mul(b).div(c)); }
        if (a.isZero()) throw new CalcError('math');
        return r(b.mul(c).div(a));
    };

    /** Skonto: Betrag, Prozent, optional Skontotage und Zahlungsziel (Tage) für den Jahreszins, optional Steuersatz */
    tools.discountCash = function (amount, pct, r, o) {
        o = o || {};
        const a = r(D(amount)), cut = r(a.mul(D(pct)).div(H)), pay = a.sub(cut);
        const res = { amount: a, cut, pay };
        if (ok(o.rate)) { const n = r(pay.div(Dec.ONE.add(D(o.rate).div(H)))); res.payNet = n; res.payTax = pay.sub(n); res.cutTax = cut.sub(r(cut.div(Dec.ONE.add(D(o.rate).div(H))))); }
        if (ok(o.days) && ok(o.net)) {
            const span = D(o.net).sub(D(o.days));
            if (span.sign() > 0 && D(pct).cmp(H) < 0) res.yearly = D(pct).mul(Dec.from('360')).mul(H).div(H.sub(D(pct)).mul(span)).round(2, 'half');
        }
        return res;
    };

    /** Rabatt, auch mehrere hintereinander (10 % und dann 3 %) */
    tools.discount = function (price, pcts, r) {
        let cur = r(D(price));
        const steps = [];
        for (const p of pcts) {
            if (!ok(p)) continue;
            const cut = r(cur.mul(D(p)).div(H));
            steps.push({ pct: D(p), cut, after: cur.sub(cut) });
            cur = cur.sub(cut);
        }
        const base = r(D(price));
        const total = base.sub(cur);
        const eff = base.isZero() ? Dec.ZERO : total.mul(H).div(base).round(4, 'half');
        return { base, steps, total, final: cur, eff };
    };

    /** Kalkulation: Einkaufspreis und eines von Aufschlag %, Marge %, Verkaufspreis */
    tools.margin = function (cost, mode, value, r) {
        const k = r(D(cost)), v = D(value);
        let sale;
        if (mode === 'markup') sale = r(k.add(k.mul(v).div(H)));
        else if (mode === 'margin') {
            const f = Dec.ONE.sub(v.div(H));
            if (f.sign() <= 0) throw new CalcError('math');
            sale = r(k.div(f));
        } else sale = r(v);
        const profit = sale.sub(k);
        return {
            cost: k, sale, profit,
            markup: k.isZero() ? null : profit.mul(H).div(k).round(2, 'half'),
            margin: sale.isZero() ? null : profit.mul(H).div(sale).round(2, 'half'),
        };
    };

    /** Tage zwischen zwei Daten (JJJJ-MM-TT). basis: '30' (deutsche Methode 30/360), 'act' (taggenau) */
    tools.days = function (from, to, basis) {
        const p = s => s.split('-').map(Number);
        const [y1, m1, d1] = p(from), [y2, m2, d2] = p(to);
        if (basis === '30') {
            const lastFeb = (y, m, d) => m === 2 && d === new Date(Date.UTC(y, 2, 0)).getUTCDate();
            const D1 = d1 === 31 || lastFeb(y1, m1, d1) ? 30 : d1;
            const D2 = d2 === 31 || lastFeb(y2, m2, d2) ? 30 : d2;
            return (y2 - y1) * 360 + (m2 - m1) * 30 + (D2 - D1);
        }
        return Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 86400000);
    };

    /** Zinsen: Kapital, Zinssatz pro Jahr, Tage, Jahr mit 360 oder 365 Tagen */
    tools.interest = function (capital, rate, days, year, r) {
        const k = r(D(capital));
        const z = r(k.mul(D(rate)).mul(D(days)).div(H.mul(D(year))));
        return { capital: k, interest: z, total: k.add(z) };
    };

    /** Prozent: p % von g, oder: welcher Anteil ist w von g */
    tools.pctOf = (p, g, r) => r(D(g).mul(D(p)).div(H));
    tools.share = function (w, g) {
        if (D(g).isZero()) throw new CalcError('math');
        return D(w).mul(H).div(D(g)).round(4, 'half');
    };

    /** Währung: Kurs = wie viel Fremdwährung 1 Euro kostet */
    tools.fx = function (amount, rate, toForeign, r) {
        if (D(rate).isZero()) throw new CalcError('math');
        return r(toForeign ? D(amount).mul(D(rate)) : D(amount).div(D(rate)));
    };

    C.tools = tools;
})(self.Calc = self.Calc || {});

/* ---------- Das Fenster „Büro-Werkzeuge“ ---------- */
(function (C) {
    'use strict';
    if (typeof document === 'undefined') return;
    const t = (s, v) => C.t(s, v);
    const { Dec } = C;
    const tools = C.tools;

    const TOOLS = [
        ['vat', 'MwSt'], ['mixed', 'Gemischt'], ['rule3', 'Dreisatz'], ['cash', 'Skonto'], ['disc', 'Rabatt'],
        ['calc', 'Kalkulation'], ['int', 'Zinsen'], ['pct', 'Prozent'], ['fx', 'Währung'],
    ];
    const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
    const addDays = (iso, n) => { const [y, m, d] = iso.split('-').map(Number); const x = new Date(Date.UTC(y, m - 1, d + n)); return x.toISOString().slice(0, 10); };

    C.tools.open = function (view) {
        const h = C.ui.h;
        const o = view.o;
        const nf = C.numfmt();
        const fo = { dec: nf.dec, grp: nf.grp, group: nf.group };
        const places = o.dp() == null || o.cfg.dec === 'A' ? 2 : o.dp();
        const r = d => d.round(places, o.cfg.round);
        const money = d => C.fmt.num(d, Object.assign({ mode: 'fix', places }, fo)).text;
        const plain = d => C.fmt.num(d, Object.assign({ sig: 12 }, fo)).text;
        const date = iso => new Date(iso + 'T12:00:00').toLocaleDateString(C.lang === 'en' ? 'en-GB' : 'de-DE');
        const st = Object.assign({ tool: 'vat', v: {} }, C.store.get('tools', {}));
        const V = st.v;
        // Startwert: was gerade in der Anzeige steht
        const shown = o.entry != null ? o.entry : o.disp.toPlain();
        const startVal = shown && shown !== '0' ? shown : '';
        const num = id => { const s = V[id]; if (s == null || String(s).trim() === '') return null; return C.ui.parseNumber(String(s), nf.dec); };
        const rateDef = o.cfg.tax;
        // Was gerade in der Anzeige steht, kommt in das Betragsfeld jedes Werkzeugs
        if (startVal) for (const id of ['vatV', 'csA', 'dsA', 'kcK', 'inK', 'pcG', 'pcW', 'pcO', 'fxA']) V[id] = startVal;

        const tabs = h('div', { class: 'chips tool-tabs', role: 'tablist' });
        const form = h('div', { class: 'tool-form' });
        const out = h('div', { class: 'tool-out', 'aria-live': 'polite' });
        let result = null;   // { title, lines, res }

        function field(id, label, unit, def, type) {
            if (V[id] == null && def != null) V[id] = def;
            const inp = h('input', { class: 'field', type: type || 'text', inputmode: type ? null : 'decimal', autocomplete: 'off', enterkeyhint: 'done', 'aria-label': t(label) });
            inp.value = V[id] == null ? '' : String(V[id]).replace('.', type ? '.' : nf.dec);
            inp.addEventListener('input', () => { V[id] = inp.value; if (id === 'fxC') { const e = form.querySelector('.tool-ecb'); if (e && e.refill) e.refill(); } calc(); });
            return h('label', { class: 'tf' }, h('span', null, t(label)), h('span', { class: 'tf-in' }, inp, unit ? h('i', null, unit) : null));
        }
        function pick(id, opts, def) {
            if (V[id] == null) V[id] = def;
            const box = h('div', { class: 'chips', style: { 'justify-content': 'flex-start', margin: '4px 0 6px' } });
            const fill = () => box.replaceChildren(...opts.map(([v, n]) => h('button', { type: 'button', 'aria-pressed': String(V[id] === v), on: { click: () => { V[id] = v; fill(); build(); } } }, t(n))));
            fill();
            return box;
        }
        /** Knopf: aktuellen EZB-Kurs für die eingetragene Währung übernehmen (Kurse aus fx.js, offline die zuletzt geholten) */
        function ecb() {
            if (!C.fx) return null;
            const box = h('div', { class: 'tool-ecb' });
            const fill = () => {
                const d = C.fx.data(), code = String(V.fxC || '').trim().toUpperCase();
                const k = d && /^[A-Z]{3}$/.test(code) && code !== 'EUR' ? C.fx.rate('EUR', code, d.rates) : null;
                if (k) {
                    const when = date(d.date), kp = k.roundSig(6);
                    box.replaceChildren(h('button', { type: 'button', class: 'btn', on: { click: () => { V.fxR = kp.toPlain(); V.fxC = code; build(); } } },
                        t('EZB-Kurs vom {d} übernehmen: 1 € = {k} {c}', { d: when, k: plain(kp), c: code })));
                } else if (!d) {
                    box.replaceChildren(h('button', { type: 'button', class: 'btn', on: { click: async () => { box.firstChild.disabled = true; const r = await C.fx.refresh(true); if (!r.ok) C.ui.toast(t('Keine Verbindung. Sobald Internet da ist, kommen die Kurse.')); fill(); } } }, t('Aktuelle EZB-Kurse laden')));
                } else box.replaceChildren(h('small', { class: 'tool-hint' }, t('Für diese Währung hat die EZB keinen Kurs.')));
            };
            fill();
            if (C.fx.data() && C.fx.stale()) C.fx.refresh().then(r => { if (r.ok && box.isConnected) fill(); });
            box.refill = fill;
            return box;
        }
        const rateChips = id => pick(id, [['19', '19 %'], ['7', '7 %'], ['0', '0 %'], ['own', 'eigener']], ['19', '7', '0'].includes(rateDef) ? rateDef : 'own');
        const rateOf = (id, ownId) => (V[id] === 'own' ? num(ownId) : V[id]);

        /** Felder je Werkzeug */
        const FORMS = {
            vat: () => [rateChips('vatR'), V.vatR === 'own' ? field('vatOwn', 'Steuersatz', '%', rateDef) : null,
                pick('vatG', [['net', 'Netto gegeben'], ['gross', 'Brutto gegeben'], ['tax', 'Steuer gegeben']], 'net'),
                field('vatV', V.vatG === 'gross' ? 'Brutto' : V.vatG === 'tax' ? 'MwSt' : 'Netto', '€', startVal)],
            mixed: () => [field('mx19', 'Netto zu 19 %', '€'), field('mx7', 'Netto zu 7 %', '€'), field('mx0', 'Netto ohne Steuer (0 %)', '€')],
            rule3: () => [pick('r3m', [['d', 'gerade (je mehr, desto mehr)'], ['i', 'umgekehrt (je mehr, desto weniger)']], 'd'),
                h('div', { class: 'r3' }, field('r3a', 'Wenn', ''), h('b', null, '→'), field('r3b', 'dann', '')),
                h('div', { class: 'r3' }, field('r3c', 'Wenn', ''), h('b', null, '→'), h('div', { class: 'r3q' }, '?'))],
            cash: () => [field('csA', 'Rechnungsbetrag', '€', startVal), field('csP', 'Skonto', '%', '2'),
                field('csD', 'Skonto bei Zahlung innerhalb', t('Tage'), '10'), field('csN', 'Zahlungsziel ohne Abzug', t('Tage'), '30'),
                field('csR', 'Darin enthaltene MwSt', '%', rateDef)],
            disc: () => [field('dsA', 'Preis', '€', startVal), field('ds1', 'Rabatt 1', '%', '10'), field('ds2', 'Rabatt 2 (optional)', '%'), field('ds3', 'Rabatt 3 (optional)', '%')],
            calc: () => [field('kcK', 'Einkaufspreis', '€', startVal),
                pick('kcM', [['markup', 'Aufschlag %'], ['margin', 'Marge %'], ['sale', 'Verkaufspreis']], 'markup'),
                field('kcV', V.kcM === 'sale' ? 'Verkaufspreis' : V.kcM === 'margin' ? 'Marge' : 'Aufschlag', V.kcM === 'sale' ? '€' : '%')],
            int: () => [field('inK', 'Kapital', '€', startVal), field('inP', 'Zinssatz pro Jahr', '%'),
                pick('inB', [['30', '30/360 (deutsch)'], ['act365', 'taggenau/365'], ['act360', 'taggenau/360']], '30'),
                pick('inT', [['dates', 'Von bis'], ['days', 'Tage']], 'dates'),
                V.inT === 'days' ? field('inD', 'Tage', '') : h('div', { class: 'r3' }, field('inF', 'Von', '', today(), 'date'), field('inE', 'Bis', '', addDays(today(), 30), 'date'))],
            pct: () => [pick('pcM', [['of', 'p % von G'], ['share', 'Anteil in %'], ['chg', 'Änderung in %']], 'of'),
                V.pcM === 'of' ? [field('pcP', 'Prozent', '%'), field('pcG', 'von', '', startVal)]
                    : V.pcM === 'share' ? [field('pcW', 'Teil', '', startVal), field('pcG2', 'vom Ganzen', '')]
                        : [field('pcO', 'Alter Wert', '', startVal), field('pcN', 'Neuer Wert', '')]],
            fx: () => [field('fxR', 'Kurs: 1 € =', '', '1.08'), field('fxC', 'Währung', '', 'USD', 'text'), ecb(),
                pick('fxD', [['to', '€ → Fremdwährung'], ['from', 'Fremdwährung → €']], 'to'), field('fxA', 'Betrag', '', startVal)],
        };

        /** Ergebnis je Werkzeug: Zeilen fürs Fenster und den Streifen */
        const L = (label, v, o2) => Object.assign({ label, v }, o2 || {});
        const CALC = {
            vat() {
                const p = rateOf('vatR', 'vatOwn'), v = num('vatV');
                if (p == null || v == null) return null;
                const x = tools.vat(V.vatG, v, p, r);
                const pr = plain(Dec.from(p)) + ' %';
                return { title: t('MwSt') + ' ' + pr, res: V.vatG === 'gross' ? x.net : x.gross, rows: [
                    L('Netto', x.net, { big: V.vatG === 'gross' }), L('MwSt', x.tax, { sub: pr, mark: V.vatG === 'gross' ? '−' : '+' }), L('Brutto', x.gross, { big: V.vatG !== 'gross' })] };
            },
            mixed() {
                const rows = [['19', num('mx19')], ['7', num('mx7')], ['0', num('mx0')]].filter(x => x[1] != null).map(([rate, net]) => ({ rate, net }));
                if (!rows.length) return null;
                const x = tools.mixed(rows, r);
                const out = [];
                for (const g of x.groups) { out.push(L('Netto', g.net, { sub: g.rate + ' %' })); if (g.rate !== '0') out.push(L('MwSt', g.tax, { sub: g.rate + ' %', mark: '+' })); }
                out.push(L('Netto gesamt', x.net, { line: true }), L('MwSt gesamt', x.tax), L('Brutto', x.gross, { big: true }));
                return { title: t('Gemischte Rechnung'), res: x.gross, rows: out };
            },
            rule3() {
                const a = num('r3a'), b = num('r3b'), c = num('r3c');
                if (a == null || b == null || c == null) return null;
                const x = tools.rule3(a, b, c, V.r3m === 'i', d => d.roundSig(15, 'half'));
                const rx = r(x);
                return { title: t('Dreisatz') + (V.r3m === 'i' ? ' (' + t('umgekehrt') + ')' : ''), res: rx, rows: [
                    L(plain(Dec.from(a)) + ' → ' + plain(Dec.from(b)), null, { text: true }), L(plain(Dec.from(c)) + ' → ?', rx, { big: true, plainLabel: true })] };
            },
            cash() {
                const a = num('csA'), p = num('csP');
                if (a == null || p == null) return null;
                const x = tools.discountCash(a, p, r, { days: num('csD'), net: num('csN'), rate: num('csR') });
                const rows = [L('Rechnungsbetrag', x.amount), L('Skonto', x.cut, { sub: plain(Dec.from(p)) + ' %', mark: '−', neg: true }), L('Zahlbetrag', x.pay, { big: true })];
                if (x.payTax) rows.push(L('Darin MwSt', x.payTax, { sub: plain(Dec.from(num('csR'))) + ' %', info: true }), L('Steueranteil im Skonto', x.cutTax, { info: true }));
                const d = num('csD'), n = num('csN');
                if (d != null) rows.push(L(t('Mit Skonto zahlen bis {d}', { d: date(addDays(today(), Number(d))) }), null, { text: true }));
                if (n != null) rows.push(L(t('Ohne Abzug fällig am {d}', { d: date(addDays(today(), Number(n))) }), null, { text: true }));
                if (x.yearly) rows.push(L(t('Das Skonto entspricht {p} % Zinsen im Jahr', { p: plain(x.yearly) }), null, { text: true }));
                return { title: t('Skonto') + ' ' + plain(Dec.from(p)) + ' %', res: x.pay, rows };
            },
            disc() {
                const a = num('dsA');
                if (a == null) return null;
                const x = tools.discount(a, [num('ds1'), num('ds2'), num('ds3')], r);
                if (!x.steps.length) return null;
                const rows = [L('Preis', x.base)];
                x.steps.forEach(s => rows.push(L('Rabatt', s.cut, { sub: plain(s.pct) + ' %', mark: '−', neg: true })));
                rows.push(L('Endpreis', x.final, { big: true }), L(t('Zusammen {p} % Rabatt, gespart {s}', { p: plain(x.eff), s: money(x.total) }), null, { text: true }));
                return { title: t('Rabatt'), res: x.final, rows };
            },
            calc() {
                const k = num('kcK'), v = num('kcV');
                if (k == null || v == null) return null;
                const x = tools.margin(k, V.kcM, v, r);
                const rows = [L('Einkaufspreis', x.cost), L('Gewinn', x.profit, { mark: '+' }), L('Verkaufspreis', x.sale, { big: true })];
                if (x.markup) rows.push(L(t('Aufschlag {p} %, Marge {m} %', { p: plain(x.markup), m: x.margin ? plain(x.margin) : '–' }), null, { text: true }));
                return { title: t('Kalkulation'), res: x.sale, rows };
            },
            int() {
                const k = num('inK'), p = num('inP');
                if (k == null || p == null) return null;
                let days;
                const basis = V.inB === '30' ? '30' : 'act';
                if (V.inT === 'days') { days = num('inD'); if (days == null) return null; }
                else { if (!V.inF || !V.inE) return null; days = String(tools.days(V.inF, V.inE, basis)); }
                if (Number(days) < 0) return null;
                const x = tools.interest(k, p, days, V.inB === 'act365' ? '365' : '360', r);
                return { title: t('Zinsen') + ' ' + plain(Dec.from(p)) + ' %', res: x.interest, rows: [
                    L('Kapital', x.capital), L(t('{n} Tage', { n: days }), null, { text: true }), L('Zinsen', x.interest, { big: true, mark: '+' }), L('Kapital mit Zinsen', x.total)] };
            },
            pct() {
                if (V.pcM === 'of') {
                    const p = num('pcP'), g = num('pcG');
                    if (p == null || g == null) return null;
                    const x = tools.pctOf(p, g, r);
                    return { title: t('Prozent'), res: x, rows: [L(plain(Dec.from(p)) + ' % ' + t('von') + ' ' + plain(Dec.from(g)), x, { big: true, plainLabel: true }),
                        L('plus', Dec.from(g).add(x)), L('minus', Dec.from(g).sub(x))] };
                }
                if (V.pcM === 'share') {
                    const w = num('pcW'), g = num('pcG2');
                    if (w == null || g == null) return null;
                    const x = tools.share(w, g);
                    return { title: t('Anteil in %'), res: x, pctRes: true, rows: [L(plain(Dec.from(w)) + ' ' + t('von') + ' ' + plain(Dec.from(g)), x, { big: true, pct: true, plainLabel: true })] };
                }
                const a = num('pcO'), b = num('pcN');
                if (a == null || b == null) return null;
                const x = tools.share(Dec.from(b).sub(Dec.from(a)), a);
                return { title: t('Änderung in %'), res: x, pctRes: true, rows: [L(plain(Dec.from(a)) + ' → ' + plain(Dec.from(b)), x, { big: true, pct: true, plainLabel: true })] };
            },
            fx() {
                const k = num('fxR'), a = num('fxA');
                if (k == null || a == null) return null;
                const cur = String(V.fxC || '').trim().slice(0, 8) || 'FW';
                const x = tools.fx(a, k, V.fxD === 'to', r);
                const from = V.fxD === 'to' ? '€' : cur, to = V.fxD === 'to' ? cur : '€';
                return { title: t('Währung') + ' 1 € = ' + plain(Dec.from(k)) + ' ' + cur, res: x, rows: [
                    L(plain(Dec.from(a)) + ' ' + from, null, { text: true, plainLabel: true }), L(to, x, { big: true, plainLabel: true })] };
            },
        };

        function calc() {
            C.store.set('tools', st);
            try { result = CALC[st.tool](); } catch (e) { result = null; if (!(e instanceof C.CalcError)) throw e; out.replaceChildren(h('p', { class: 'tool-err' }, t('Mathe-Fehler'))); return; }
            if (!result) { out.replaceChildren(h('p', { class: 'tool-hint' }, t('Werte eintragen, das Ergebnis erscheint sofort.'))); return; }
            out.replaceChildren(...result.rows.map(x => {
                const lab = x.plainLabel || x.text ? x.label : t(x.label);
                if (x.text) return h('div', { class: 'to-row text' }, lab);
                const val = x.v == null ? '' : x.pct ? plain(x.v) + ' %' : money(x.v);
                return h('div', { class: 'to-row' + (x.big ? ' big' : '') + (x.neg ? ' neg' : '') + (x.info ? ' info' : '') + (x.line ? ' line' : '') },
                    h('span', null, lab, x.sub ? h('small', null, ' ' + x.sub) : null), h('b', null, (x.mark === '−' ? '−' : '') + val));
            }));
        }
        function build() {
            tabs.replaceChildren(...TOOLS.map(([id, n]) => h('button', { type: 'button', role: 'tab', 'aria-selected': String(st.tool === id), 'aria-pressed': String(st.tool === id), on: { click: () => { st.tool = id; build(); } } }, t(n))));
            form.replaceChildren(...[FORMS[st.tool]()].flat(3).filter(Boolean));
            calc();
        }

        const toTape = () => {
            if (!result) return C.ui.toast(t('Erst Werte eintragen.'));
            const lines = result.rows.filter(x => x.v != null).map(x => ({
                label: x.plainLabel ? x.label : x.label, v: x.v.toPlain(), mark: x.pct ? '%' : x.mark === '−' ? '−' : x.mark === '+' ? '+' : '',
                kind: x.big ? 'res' : x.info ? 'info' : 'in', rate: x.sub && /%$/.test(x.sub) ? x.sub.replace(/\s*%$/, '') : null, pct: !!x.pct,
            }));
            view.toolResult({ title: result.title, lines, res: result.res.toPlain(), dp: places });
            s.close();
        };
        const toDisp = () => {
            if (!result) return C.ui.toast(t('Erst Werte eintragen.'));
            view.setEntry(result.res.toPlain());
            s.close();
        };
        const s = C.ui.sheet({
            title: t('Büro-Werkzeuge'), wide: true,
            body: h('div', { class: 'tools' }, tabs, form, out),
            foot: [h('button', { class: 'btn', type: 'button', on: { click: toDisp } }, t('In die Anzeige')),
                h('button', { class: 'btn pri', type: 'button', style: { flex: '1' }, on: { click: toTape } }, t('Auf den Streifen'))],
        });
        build();
        // am Rechner gleich ins erste leere Feld, am Handy nicht (sonst klappt die Tastatur ungefragt auf)
        if (matchMedia('(pointer: fine)').matches) { const f = form.querySelector('input:not([type=date])'); if (f) f.focus(); }
    };
})(self.Calc = self.Calc || {});
