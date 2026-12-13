/**
 * Calc – Tests für den Rechenkern (Dezimalzahlen, Ausdrücke, Tischrechner), Übersetzungen, Designs und Dateiliste.
 * Braucht nur Node.js (ab 18), keine Pakete.
 *
 *   node tests/run.js
 */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');
const ctx = { console, self: {} };
ctx.self = ctx;
vm.createContext(ctx);
for (const f of ['decimal.js', 'format.js', 'engine.js', 'office.js', 'tools.js', 'extras.js', 'fx.js']) {
    vm.runInContext(fs.readFileSync(path.join(ROOT, 'app/js', f), 'utf8'), ctx, { filename: f });
}
const C = ctx.Calc;
const { Dec, ExprCalc, Office } = C;

let pass = 0, fail = 0;
function eq(got, want, what) {
    if (String(got) === String(want)) { pass++; return; }
    fail++;
    console.log('FEHLER  ' + what + '\n        erwartet: ' + want + '\n        bekommen: ' + got);
}

/* ---------- Dezimalzahlen ---------- */
const D = s => Dec.from(s);
eq(D('0.1').add('0.2'), '0.3', '0,1 + 0,2');
eq(D('1').div('3').mul('3').roundSig(15), '1', '1/3 × 3');
eq(D('10').div('4'), '2.5', '10 / 4');
eq(D('-7').mod('3'), '2', '−7 mod 3');
eq(D('2').powInt(100), '1267650600228229401496703205376', '2^100');
eq(D('2').powInt(-2), '0.25', '2^−2');
eq(D('2.25').sqrt(), '1.5', '√2,25');
eq(D('2').sqrt().roundSig(20), '1.4142135623730950488', '√2');
eq(D('2.345').round(2), '2.35', 'kaufmännisch runden');
eq(D('-2.345').round(2), '-2.35', 'kaufmännisch runden negativ');
eq(D('2.341').round(2, 'up'), '2.35', 'aufrunden');
eq(D('2.349').round(2, 'down'), '2.34', 'abschneiden');
eq(D('1e5').toPlain(), '100000', '1e5');
eq(D('0.00012').adj(), '-4', 'adj');
eq(D('123.4500').toPlain(), '123.45', 'Nullen hinten');

/* ---------- Anzeige ---------- */
const de = { dec: ',', grp: '.' };
eq(C.fmt.num(D('1234567.891'), de).text, '1.234.567,891', 'Tausender');
eq(C.fmt.num(D('-0.5'), de).text, '−0,5', 'Minus');
eq(C.fmt.num(D('1e20'), de).text, '1E20', 'groß');
eq(C.fmt.num(D('1.5e-9'), de).text, '1,5E−9', 'klein');
eq(C.fmt.num(D('2'), Object.assign({ mode: 'fix', places: 2 }, de)).text, '2,00', 'FIX 2');
eq(C.fmt.num(D('12345'), Object.assign({ mode: 'sci', places: 3 }, de)).text, '1,23E4', 'SCI 3');
eq(C.fmt.num(D('12345'), Object.assign({ mode: 'eng' }, de)).text, '12,345E3', 'ENG');
eq(C.fmt.entry('1234.', de).text, '1.234,', 'Eingabe mit Komma');
const fr = C.fmt.fraction(D('0.75'));
eq(fr && fr.n + '/' + fr.d, '3/4', 'Bruch 0,75');
const fr3 = C.fmt.fraction(D('1').div(3));
eq(fr3 && fr3.n + '/' + fr3.d, '1/3', 'Bruch 1/3');
eq(C.fmt.fraction(Dec.PI), 'null', 'π ist kein Bruch');
eq(C.fmt.dms(D('12.5')), '12°30′0″', 'Grad Minuten');

/* ---------- Ausdrücke ---------- */
function calc(keys, kind, opts) {
    const c = new ExprCalc(kind || 'sci');
    Object.assign(c, opts || {});
    for (const k of keys) c.press(k);
    if (!c.shown && !c.err) c.press('=');
    return c.err ? 'E:' + c.err : C.fmt.num(D(c.res), { dec: '.', grp: '', group: false, sig: 12 }).text;
}
const K = s => s.split(' ');
eq(calc(K('2 + 3 * 4')), '14', 'Punkt vor Strich');
eq(calc(K('lp 2 + 3 rp * 4')), '20', 'Klammern');
eq(calc(K('lp 2 + 3 * 4')), '14', 'Klammer schließt sich selbst');
eq(calc(K('neg 2 ^ 2')), '−4', '−2² = −4');
eq(calc(K('lp neg 2 rp ^ 2')), '4', '(−2)² = 4');
eq(calc(K('2 ^ 3 ^ 2')), '512', 'Potenz von rechts');
eq(calc(K('fn:sin 3 0')), '0.5', 'sin 30°');
eq(calc(K('fn:sin 1 8 0')), '0', 'sin 180°');
eq(calc(K('fn:cos 9 0')), '0', 'cos 90°');
eq(calc(K('fn:tan 9 0')), 'E:math', 'tan 90° Fehler');
eq(calc(K('fn:tan 4 5')), '1', 'tan 45°');
eq(calc(K('fn:sin const:pi'), 'sci', { angle: 'rad' }), '0', 'sin π (RAD)');
eq(calc(K('fn:sin 1 0 0'), 'sci', { angle: 'grad' }), '1', 'sin 100 gon');
eq(calc(K('fn:asin 0 dot 5')), '30', 'sin⁻¹ 0,5');
eq(calc(K('fn:log 1 0 0 0')), '3', 'log 1000');
eq(calc(K('fn:ln const:e')), '1', 'ln e');
eq(calc(K('fn:sqrt 1 4 4')), '12', '√144');
eq(calc(K('fn:cbrt 2 7')), '3', '∛27');
eq(calc(K('fn:cbrt neg 8')), '−2', '∛−8');
eq(calc(K('3 root 8')), '2', '³√8 über ˣ√');
eq(calc(K('8 ^ lp 1 / 3')), '2', '8^(1/3)');
eq(calc(K('5 post:!')), '120', '5!');
eq(calc(K('1 0 nCr 3')), '120', '10 C 3');
eq(calc(K('1 0 nPr 3')), '720', '10 P 3');
eq(calc(K('2 const:pi')), '6.28318530718', '2π');
eq(calc(K('1 / 2 const:pi')), '0.159154943092', '1 ÷ 2π (Mal ohne Zeichen zuerst)');
eq(calc(K('1 / 2 const:pi'), 'sci', { implicitStrong: false }), '1.57079632679', '1 ÷ 2π (wie ×)');
eq(calc(K('2 lp 3 + 4')), '14', '2(3+4)');
eq(calc(K('1 0 post:inv')), '0.1', '10⁻¹');
eq(calc(K('3 post:sq + 4 post:sq')), '25', 'x²');
eq(calc(K('2 0 0 + 1 0 pct'), 'basic'), '220', '200 + 10 %');
eq(calc(K('2 0 0 - 1 0 pct'), 'basic'), '180', '200 − 10 %');
eq(calc(K('2 0 0 * 1 0 pct'), 'basic'), '20', '200 × 10 %');
eq(calc(K('5 / 0')), 'E:math', 'durch null');
eq(calc(K('1 0 ^ 1 0 0 0 0')), 'E:overflow', 'Überlauf');
eq(calc(K('1 EE 3 + 1')), '1001', '1E3 + 1');
eq(calc(K('1 EE - 3')), '0.001', '1E−3');
eq(calc(K('7 mod 3')), '1', 'mod');
eq(calc(K('fn:abs neg 5')), '5', 'Abs');
eq(calc(K('fn:pow10 2')), '100', '10^2');
eq(calc(K('2 +')), 'E:syntax', 'unvollständig (wissenschaftlich)');
eq(calc(K('2 +'), 'basic'), '2', 'unvollständig (einfach)');
eq(calc(K('0 dot 1 + 0 dot 2'), 'basic'), '0.3', '0,1 + 0,2 einfach');

// nochmal „=“ wiederholt die letzte Rechenart
{
    const c = new ExprCalc('basic');
    for (const k of K('5 + 3 = = =')) c.press(k);
    eq(c.res, '14', '5 + 3 = = =');
}
// Ergebnis weiterverwenden
{
    const c = new ExprCalc('basic');
    for (const k of K('5 + 3 = * 2 =')) c.press(k);
    eq(c.res, '16', 'Ergebnis × 2');
    for (const k of K('7')) c.press(k);
    eq(c.tokens.length + ':' + c.tokens[0].s, '1:7', 'neue Ziffer fängt neu an');
}
// Ans im wissenschaftlichen Modus, = wiederholt die Rechnung
{
    const c = new ExprCalc('sci');
    for (const k of K('2 = + 1 = =')) c.press(k);
    eq(c.res, '4', 'Ans + 1 = =');
}
// ± im einfachen Modus
{
    const c = new ExprCalc('basic');
    for (const k of K('5 + 3 pm =')) c.press(k);
    eq(c.res, '2', '5 + (−3)');
}
// Speicher
{
    const c = new ExprCalc('sci');
    for (const k of K('5 mplus 3 mplus ac var:M * 2 =')) c.press(k);
    eq(c.res, '16', 'M+ und M');
}
// Rechenzeichen tauschen, Minus nach Mal ist Vorzeichen
{
    const c = new ExprCalc('basic');
    for (const k of K('6 + * 2 =')) c.press(k);
    eq(c.res, '12', 'Rechenzeichen tauschen');
    const d = new ExprCalc('basic');
    for (const k of K('6 * - 2 =')) d.press(k);
    eq(d.res, '-12', '6 × −2');
}
// Löschen
{
    const c = new ExprCalc('basic');
    for (const k of K('1 2 3 del del 4 =')) c.press(k);
    eq(c.res, '14', 'Ziffern löschen');
}

/* ---------- Tischrechner ---------- */
function office(keys, cfg) {
    const o = new Office(null);
    if (cfg) o.setCfg(cfg);
    for (const k of keys) o.press(k);
    return o;
}
const fx = (o, v) => C.Office.lineValue({ v: v.toPlain ? v.toPlain() : v, dp: o.dp(), kind: 'res' }, { dec: '.', grp: '' });
{
    const o = office(K('1 2 + 5 + 3 - S 1 0 + T'), { logic: 'add', dec: '2' });
    const marks = o.lines.map(l => (l.v == null ? '' : Office.lineValue(l, { dec: '.', grp: '' })) + l.mark).join(' ');
    eq(marks, '12.00+ 5.00+ 3.00− 14.00◇ 10.00+ 24.00✱', 'Tischrechner: + − ◇ ✱');
    eq(o.gt, '24', 'GT nach Summe');
    eq(o.items, 0, 'Postenzähler nach Summe');
}
{
    const o = office(K('1 2 * 3 = +'), { logic: 'add' });
    eq(o.acc, '36', 'Tischrechner: Produkt addieren');
}
{
    const o = office(K('1 2 * 3 + 4 + T'), { logic: 'add' });
    eq(o.lines.filter(l => l.kind === 'tot')[0].v, '40', 'Tischrechner: 12×3 + 4');
}
{
    const o = office(K('1 0 0 0 0 + 2 5 0 +'), { logic: 'add', dec: 'A' });
    eq(o.acc, '102.5', 'Addiermodus: Cent automatisch');
}
{
    const o = office(K('1 2 + 5 * 2 ='), { logic: 'arith' });
    eq(o.disp, '34', 'normale Logik ohne Punkt vor Strich');
}
{
    const o = office(K('2 0 0 + 1 5 pct'), { logic: 'arith' });
    eq(o.disp, '230', 'Aufschlag 15 %');
    const p = office(K('2 0 0 - 1 5 pct'), { logic: 'arith' });
    eq(p.disp, '170', 'Rabatt 15 %');
}
{
    const o = office(K('1 0 0 taxp'), { tax: '19' });
    eq(o.disp, '119', 'Steuer +');
    const p = office(K('1 1 9 taxm'), { tax: '19' });
    eq(p.disp, '100', 'Steuer −');
}
{
    const o = office(K('8 0 mu 2 0 ='), { logic: 'add' });
    eq(o.disp, '100', 'Aufschlag auf Marge (EK 80, 20 % Marge)');
    const p = office(K('8 0 delta 1 0 0 ='), { logic: 'arith' });
    eq(p.disp, '25', 'Δ% 80 → 100');
}
{
    const o = office(K('1 0 + 2 0 + 3 0 + T'), { logic: 'add' });
    const ev = o.tape.events.find(e => e.v === '20');
    o.editValue(ev.id, '25');
    eq(o.lines.filter(l => l.kind === 'tot')[0].v, '65', 'Zeile korrigieren rechnet neu');
    o.deleteEvent(ev.id);
    eq(o.lines.filter(l => l.kind === 'tot')[0].v, '40', 'Zeile löschen rechnet neu');
    o.undo();
    eq(o.entry, null, 'Rückgängig (Summe)');
    eq(o.acc, '40', 'Rückgängig stellt Stand wieder her');
}
{
    const o = office(K('1 0 0 mplus 5 0 mplus mr + T'), { logic: 'add' });
    eq(o.lines.filter(l => l.kind === 'tot')[0].v, '150', 'Speicher MR');
}
{
    const o = office(K('1 / 0 ='), { logic: 'arith' });
    eq(o.err, 'math', 'Tischrechner: durch null');
}
{
    const o = office(K('1 0 + 2 0 + T 5 + T GT GT'), { logic: 'add' });
    eq(o.lines.filter(l => l.kind === 'gt').map(l => l.v).join(','), '35,35', 'GT zweimal');
    eq(o.gt, '0', 'GT gelöscht');
}
{
    const o = office(K('1 0 + 2 0 *'), { logic: 'arith' });
    o.press('+');
    eq(o.lines[o.lines.length - 1].mark, '+', 'normale Logik: Zeichen tauschen');
}
/* Buchhaltung: Summen und Ketten exakt, gerundet wird nur, was gedruckt wird (Fehler bis 1.0.1) */
{
    const tot = o => o.lines.filter(l => l.kind === 'tot').map(l => l.v).join(',');
    eq(tot(office(K('dot 3 3 3 + dot 3 3 3 + dot 3 3 4 + T'), { logic: 'add', dec: '2' })), '1', '0,333 + 0,333 + 0,334 = 1,00');
    eq(tot(office(K('dot 0 0 5 + dot 0 0 5 + T'), { logic: 'add', dec: '2' })), '0.01', '0,005 + 0,005 = 0,01');
    eq(office(K('1 0 / 3 * 3 ='), { logic: 'arith', dec: '2' }).disp, '10', '10 ÷ 3 × 3 = 10,00');
    eq(office(K('1 / 3 * 3 ='), { logic: 'arith', dec: 'F' }).disp, '1', '1 ÷ 3 × 3 = 1 (Stellen F)');
    eq(office(K('1 0 / 3 * 3 ='), { logic: 'add', dec: '2' }).disp, '10', 'Tischrechner: 10 ÷ 3 × 3 = 10,00');
    eq(tot(office(K('1 / 3 = + 1 / 3 = + 1 / 3 = + T'), { logic: 'add', dec: '2' })), '0.99', 'gedruckte Ergebnisse zählen wie gedruckt');
    eq(office(K('5 + 3 = = ='), { logic: 'arith' }).disp, '14', 'Konstante: nochmal = wiederholt + 3');
    eq(office(K('2 * 3 = ='), { logic: 'arith' }).disp, '18', 'Konstante: nochmal = wiederholt × 3');
    eq(office(K('2 0 0 + 1 0 pct'), { logic: 'add' }).disp, '20', 'Tischrechner: 10 % der Summe');
    eq(tot(office(K('2 0 0 + 1 0 pct + T'), { logic: 'add' })), '220', 'Tischrechner: Summe + 10 %');
    eq(office(K('5 0 / 0 pct'), { logic: 'arith' }).err, 'math', '÷ 0 mit %');
    eq(office(K('1 0 0 taxm'), { tax: '19' }).disp, '84.03', 'Brutto 100 → netto 84,03');
    const m = office(K('1 0 0 taxm'), { tax: '19' });
    eq(m.lines.map(l => l.v).join(','), '100,15.97,84.03', 'netto + Steuer = brutto auf den Cent');
    eq(office(K('2 dot 3 4 1 pm + T'), { logic: 'add', round: 'up' }).disp, '-2.35', 'Aufrunden negativ (weg von null)');
    eq(office(K('2 dot 3 4 9 pm + T'), { logic: 'add', round: 'down' }).disp, '-2.34', 'Abschneiden negativ');
}

/* ---------- Büro-Werkzeuge ---------- */
{
    const T = C.tools, r2 = d => d.round(2, 'half');
    const j = o => Object.keys(o).filter(k => o[k] && o[k].toPlain).map(k => k + '=' + o[k].toPlain()).join(' ');
    eq(j(T.vat('net', '1000', '19', r2)), 'net=1000 tax=190 gross=1190', 'MwSt aus netto');
    eq(j(T.vat('gross', '100', '19', r2)), 'net=84.03 tax=15.97 gross=100', 'MwSt aus brutto');
    eq(j(T.vat('gross', '200', '10', r2)), 'net=181.82 tax=18.18 gross=200', '10 % enthalten');
    eq(j(T.vat('tax', '19', '19', r2)), 'net=100 tax=19 gross=119', 'MwSt aus Steuer');
    eq(j(T.vat('gross', '1.07', '7', r2)), 'net=1 tax=0.07 gross=1.07', '7 % Cent');
    const m = T.mixed([{ net: '840.34', rate: '19' }, { net: '186.92', rate: '7' }], r2);
    eq(m.tax.toPlain() + ' ' + m.gross.toPlain(), '172.74 1200', 'gemischte Rechnung');
    const m2 = T.mixed([{ net: '0.10', rate: '19' }, { net: '0.10', rate: '19' }, { net: '0.10', rate: '19' }], r2);
    eq(m2.tax.toPlain(), '0.06', 'Steuer auf die Summe je Satz (0,30 × 19 %)');
    eq(T.rule3('3', '135', '8', false, r2), '360', 'Dreisatz gerade');
    eq(T.rule3('4', '6', '3', true, r2), '8', 'Dreisatz umgekehrt');
    eq(T.rule3('3', '10', '1', false, r2), '3.33', 'Dreisatz gerundet');
    const s = T.discountCash('2380', '2', r2, { days: '10', net: '30', rate: '19' });
    eq(j(s), 'amount=2380 cut=47.6 pay=2332.4 payNet=1960 payTax=372.4 cutTax=7.6 yearly=36.73', 'Skonto');
    const d = T.discount('100', ['10', '3', null], r2);
    eq(d.final.toPlain() + ' ' + d.eff.toPlain(), '87.3 12.7', 'Rabatt 10 % + 3 %');
    eq(j(T.margin('80', 'markup', '25', r2)), 'cost=80 sale=100 profit=20 markup=25 margin=20', 'Kalkulation Aufschlag');
    eq(T.margin('80', 'margin', '20', r2).sale, '100', 'Kalkulation Marge');
    eq(T.margin('80', 'sale', '120', r2).markup, '50', 'Kalkulation aus Verkaufspreis');
    eq(T.days('2026-01-31', '2026-03-31', '30'), 60, '30/360: 31.1. bis 31.3.');
    eq(T.days('2026-02-28', '2026-03-31', '30'), 30, '30/360: Ende Februar');
    eq(T.days('2026-01-01', '2027-01-01', 'act'), 365, 'taggenau ein Jahr');
    eq(T.interest('10000', '5', '90', '360', r2).interest, '125', 'Zinsen 90 Tage');
    eq(T.pctOf('19', '250', r2), '47.5', '19 % von 250');
    eq(T.share('47', '380'), '12.3684', 'Anteil 47 von 380');
    eq(T.fx('100', '1.08', true, r2), '108', 'Währung hin');
    eq(T.fx('108', '1.08', false, r2), '100', 'Währung zurück');
    let err = '';
    try { T.rule3('0', '1', '1', false, r2); } catch (e) { err = e.code; }
    eq(err, 'math', 'Dreisatz durch null');
    const o = office(K('1 0 0 +'), { logic: 'add' });
    o.addTool({ title: 'MwSt 19 %', lines: [{ label: 'Netto', v: '1000', kind: 'in' }, { label: 'MwSt', v: '190', mark: '+', kind: 'in', rate: '19' }, { label: 'Brutto', v: '1190', kind: 'res' }], res: '1190', dp: 2 });
    o.press('+'); o.press('T');
    eq(o.lines.filter(l => l.kind === 'tot')[0].v, '1290', 'Werkzeug-Ergebnis auf den Streifen und weiterrechnen');
    o.replay();
    eq(o.lines.filter(l => l.kind === 'tot')[0].v, '1290', 'Werkzeug-Zeilen überstehen Neuberechnung');
}

/* ---------- Übersetzungen: jeder Text im Code hat eine englische Fassung ---------- */
(function () {
    const i18n = path.join(ROOT, 'app/js/i18n.js');
    if (!fs.existsSync(i18n)) return;
    const ictx = { self: {} };
    ictx.self = ictx;
    vm.createContext(ictx);
    vm.runInContext(fs.readFileSync(i18n, 'utf8'), ictx);
    const EN = ictx.Calc.EN;
    const missing = new Set();
    for (const f of fs.readdirSync(path.join(ROOT, 'app/js'))) {
        const src = fs.readFileSync(path.join(ROOT, 'app/js', f), 'utf8');
        for (const m of src.matchAll(/\bt\('((?:[^'\\]|\\.)*)'/g)) {
            const s = m[1].replace(/\\'/g, "'");
            if (!(s in EN)) missing.add(s);
        }
        for (const m of src.matchAll(/\b(?:label|n|s|name|d): '((?:[^'\\]|\\.)*)'/g)) if (/[A-Za-zÄÖÜäöüß]{2}/.test(m[1]) && !(m[1] in EN)) missing.add(m[1]);
        for (const m of src.matchAll(/\b(?:sw|chips)\('\w*', '([^']+)'(?:, (?:\[[^\]]*(?:\][^\]]*)*?\]\]|'[^']*'))?(?:, '([^']+)')?/g)) for (const x of [m[1], m[2]]) if (x && !(x in EN)) missing.add(x);
        for (const m of src.matchAll(/\brow\(\[[^\]]*\], '([^']+)'\)/g)) if (!(m[1] in EN)) missing.add(m[1]);
        for (const m of src.matchAll(/(?:ERRORS|LOGIC|ROUND_N|KIND) = \{([^}]*)\}/g)) for (const v of m[1].matchAll(/: '([^']+)'/g)) if (!(v[1] in EN)) missing.add(v[1]);
        // Texte in Listen wie [['auto', 'Wie das Gerät'], …] und ['--acc', 'Akzent', '…']
        for (const m of src.matchAll(/\[\s*(?:'[^']*'|[\d.]+)\s*,\s*'([^']*[a-zäöüß][^']*)'(?:\s*,\s*'([^']*)')?/g)) for (const x of [m[1], m[2]]) if (x && /[a-zäöüß]{3}/.test(x) && !/^--|^'|^\w+\(|^[a-z]+$/.test(x) && !(x in EN)) missing.add(x);
    }
    const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
    for (const m of html.matchAll(/data-i18n(?:-label|-title)?="([^"]*)"/g)) if (!(m[1] in EN)) missing.add(m[1]);
    eq([...missing].join(' | '), '', 'englische Texte vollständig');
})();

/* ---------- Designs: Kontrast reicht überall ---------- */
(function () {
    const css = path.join(ROOT, 'app/css/themes.css');
    if (!fs.existsSync(css)) return;
    const src = fs.readFileSync(css, 'utf8');
    const themes = {};
    for (const m of src.matchAll(/\[data-theme="([a-z-]+)"\]\s*\{([^}]*)\}/g)) {
        const vars = themes[m[1]] = themes[m[1]] || {};
        for (const v of m[2].matchAll(/(--[a-z0-9-]+)\s*:\s*([^;]+);/g)) vars[v[1]] = v[2].trim();
    }
    const hex = s => {
        const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(s || '');
        if (!m) return null;
        let h = m[1];
        if (h.length === 3) h = h.split('').map(c => c + c).join('');
        return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16));
    };
    const lum = c => {
        const f = x => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); };
        return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]);
    };
    const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
    const PAIRS = [
        ['--disp-fg', '--disp-bg', 7], ['--disp-dim', '--disp-bg', 3],
        ['--num-fg', '--num-bg', 4.5], ['--op-fg', '--op-bg', 4.5], ['--fn-fg', '--fn-bg', 4.5],
        ['--eq-fg', '--eq-bg', 4.5], ['--del-fg', '--del-bg', 4.5],
        ['--text', '--card', 7], ['--muted', '--card', 4.5], ['--acc-fg', '--acc', 4.5],
        ['--tape-ink', '--tape-bg', 7], ['--tape-neg', '--tape-bg', 4.5], ['--tape-dim', '--tape-bg', 4.5],
        ['--alt', '--body-solid', 3],
    ];
    let checked = 0;
    for (const [name, vars] of Object.entries(themes)) {
        for (const [fg, bg, min] of PAIRS) {
            const a = hex(vars[fg]), b = hex(vars[bg]);
            if (!a || !b) continue;
            checked++;
            const r = ratio(a, b);
            if (r < min) eq(r.toFixed(2), '≥ ' + min, 'Kontrast ' + name + ' ' + fg + ' auf ' + bg);
            else pass++;
        }
    }
    eq(checked > 40, true, 'Kontrast geprüft (' + checked + ' Paare)');
})();

/* ---------- Offline-Vorrat: jede Datei der App steht in sw.js ---------- */
(function () {
    const sw = path.join(ROOT, 'sw.js');
    if (!fs.existsSync(sw)) return;
    const src = fs.readFileSync(sw, 'utf8');
    const m = /const FILES = (\[[\s\S]*?\]);/.exec(src);
    eq(!!m, true, 'Dateiliste in sw.js');
    if (!m) return;
    const listed = new Set(vm.runInNewContext('(' + m[1] + ')'));
    const want = ['./', 'index.html', 'manifest.webmanifest'];
    (function walk(dir) {
        for (const f of fs.readdirSync(path.join(ROOT, dir))) {
            const p = dir + '/' + f;
            if (fs.statSync(path.join(ROOT, p)).isDirectory()) walk(p);
            else if (!/\.(txt|md)$/.test(f) && !p.startsWith('app/shots/')) want.push(p);
        }
    })('app');
    eq(want.filter(f => !listed.has(f)).join(', '), '', 'fehlt im Offline-Vorrat (php tools/build-release.php --update)');
    eq([...listed].filter(f => !want.includes(f)).join(', '), '', 'steht im Offline-Vorrat, gibt es aber nicht');
    // jede Datei, die index.html lädt, gibt es
    const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
    for (const r of html.matchAll(/(?:src|href)="(app\/[^"]+)"/g)) eq(fs.existsSync(path.join(ROOT, r[1])), true, 'index.html lädt ' + r[1]);
})();

/* ---------- Extras: Rechenblatt ---------- */
(function () {
    const txt = ['Haushalt', 'Miete = 850', 'Strom 92', 'Internet 39,99', 'Essen 4 x 120', 'Kosten = summe', 'Pro Person = Kosten / 2', '', '# Prozente',
        '19 % von 250', '200 + 10 %', '* 2', '√16 + 2', '1.234,56 + 0,44', '2(3+4)', 'Text ohne Zahl', '10 / 0', 'Strom 92 Gas 40', '2 à 8,50', 'vorher - 1', '0,1 + 0,2'].join('\n');
    const r = C.sheet.evaluate(txt, { dec: ',' });
    const v = i => (r.lines[i].v ? r.lines[i].v.toPlain() : r.lines[i].kind);
    eq(v(0), 'text', 'Blatt: Text ohne Zahl ist Beschriftung');
    eq(v(1), '850', 'Blatt: Zuweisung');
    eq(v(3), '39.99', 'Blatt: Komma als Dezimalzeichen');
    eq(v(4), '480', 'Blatt: x heißt mal');
    eq(v(5), '1461.99', 'Blatt: summe bis zur Leerzeile');
    eq(v(6), '730.995', 'Blatt: gemerkter Wert');
    eq(v(7), 'empty', 'Blatt: Leerzeile');
    eq(v(8), 'head', 'Blatt: Überschrift');
    eq(v(9), '47.5', 'Blatt: 19 % von 250');
    eq(v(10), '220', 'Blatt: 200 + 10 %');
    eq(v(11), '440', 'Blatt: Rechenzeichen am Anfang nimmt die Zeile davor');
    eq(v(12), '6', 'Blatt: Wurzelzeichen ohne Klammer');
    eq(v(13), '1235', 'Blatt: Tausenderpunkt');
    eq(v(14), '14', 'Blatt: Mal ohne Zeichen vor Klammer');
    eq(v(15), 'text', 'Blatt: Satz ohne Zahl');
    eq(v(16), 'err', 'Blatt: durch 0');
    eq(v(17), '132', 'Blatt: zwei Werte mit Text dazwischen werden addiert');
    eq(v(18), '17', 'Blatt: à heißt mal');
    eq(v(19), '16', 'Blatt: vorher');
    eq(v(20), '0.3', 'Blatt: exakt (0,1 + 0,2)');
    eq(C.sheet.evaluate('Rent = 1,234.50\nRent * 2', { dec: '.' }).lines[1].v.toPlain(), '2469', 'Blatt: englisches Zahlenformat');
})();

/* ---------- Extras: Datum & Zeit ---------- */
(function () {
    const D = C.dates;
    eq(D.easter(2027), '2027-03-28', 'Ostern 2027');
    eq(D.easter(2026), '2026-04-05', 'Ostern 2026');
    eq(D.holidayName('2027-05-27', 'BY'), 'Fronleichnam', 'Fronleichnam in Bayern');
    eq(D.holidayName('2027-05-27', 'NI'), null, 'kein Fronleichnam in Niedersachsen');
    eq(D.holidayName('2026-11-18', 'SN'), 'Buß- und Bettag', 'Buß- und Bettag 2026 in Sachsen');
    eq(D.holidayName('2027-11-17', 'SN'), 'Buß- und Bettag', 'Buß- und Bettag 2027');
    eq(D.holidayName('2027-03-08', 'BE'), 'Internationaler Frauentag', 'Frauentag Berlin');
    eq(D.holidayName('2027-10-31', 'HH'), 'Reformationstag', 'Reformationstag Hamburg');
    eq(D.workdays('2027-01-01', '2027-01-31', 'BY').days, 19, 'Arbeitstage Januar 2027 Bayern');
    eq(D.workdays('2027-01-01', '2027-01-31', 'NW').days, 20, 'Arbeitstage Januar 2027 NRW');
    eq(D.diff('2026-12-13', '2027-01-01'), 19, 'Tage zwischen zwei Daten');
    eq(D.diff('2027-03-27', '2027-03-29'), 2, 'Sommerzeit macht keinen Tag Unterschied');
    eq(JSON.stringify(D.ymd('2000-02-29', '2026-12-13')), '{"y":26,"m":9,"d":14}', 'Jahre, Monate, Tage');
    eq(D.deadline('2027-01-31', 1, 'months'), '2027-02-28', 'Monatsende bleibt im Monat');
    eq(D.deadline('2026-12-23', 3, 'workdays', 'NW'), '2026-12-29', '3 Arbeitstage über Weihnachten');
    eq(D.deadline('2027-01-05', -3, 'workdays', 'BY'), '2026-12-30', 'Arbeitstage rückwärts');
    eq(D.deadline('2026-12-13', 14, 'days'), '2026-12-27', '14 Tage');
    eq(D.nextWorkday('2026-12-25', 'NW'), '2026-12-28', 'nächster Werktag nach Weihnachten');
    eq(D.isoWeek('2027-01-01').week + '/' + D.isoWeek('2027-01-01').year, '53/2026', 'KW 1.1.2027');
    eq(D.isoWeek('2026-12-13').week, 50, 'KW 13.12.2026');
    eq(D.isoWeek('2024-12-30').week + '/' + D.isoWeek('2024-12-30').year, '1/2025', 'KW 30.12.2024');
    eq(['7:45', '8,5', '1h 20m', '90 min', '-0:30', 'abc'].map(s => String(D.duration(s, ','))).join(' '), '27900 30600 4800 5400 -1800 null', 'Dauer lesen');
    eq(D.hm(D.worktime('22:00', '06:15', 1800)), '7:45', 'Arbeitszeit über Mitternacht');
    eq(D.hm(D.worktime('08:00', '16:30', 1800)), '8:00', 'Arbeitszeit mit Pause');
})();

/* ---------- Extras: Umrechner ---------- */
(function () {
    const U = C.units;
    eq(U.convert('len', '1', 'mi', 'km').toPlain(), '1.609344', '1 Meile');
    eq(U.convert('speed', '36', 'km/h', 'm/s').roundSig(12).toPlain(), '10', 'km/h nach m/s');
    eq(U.convert('temp', '100', '°C', '°F').toPlain(), '212', '100 °C');
    eq(U.convert('temp', '-40', '°F', '°C').toPlain(), '-40', '−40 °F');
    eq(U.convert('temp', '0', 'K', '°C').toPlain(), '-273.15', '0 K');
    let bad = false;
    try { U.convert('temp', '-300', '°C', 'K'); } catch (e) { bad = true; }
    eq(bad, true, 'unter dem absoluten Nullpunkt geht nicht');
    eq(U.convert('data', '1', 'GiB', 'MB').toPlain(), '1073.741824', 'GiB nach MB');
    eq(U.convert('angle', '180', '°', 'rad').roundSig(15).toPlain(), '3.14159265358979', '180° im Bogenmaß');
    eq(U.convert('area', '1', 'ha', 'm²').toPlain(), '10000', 'Hektar');
    eq(U.convertBase('255', 10, 16) + ' ' + U.convertBase('-ff', 16, 2) + ' ' + U.convertBase('12', 2, 10) + ' ' + U.convertBase('123456789012345678901234567890', 10, 16), 'FF -11111111 null 18EE90FF6C373E0EE4E3F0AD2', 'Zahlensysteme');
    for (const c of U.CATS) for (const u of c.units) if (c.id !== 'temp' && c.id !== 'base') eq(U.factor(u.f).isZero(), false, 'Faktor ' + c.id + ' ' + u.id);
})();

/* ---------- Extras: Graph ---------- */
(function () {
    const P = C.plot;
    const f = P.compile('x^2 - 2x - 3');
    eq(f(0) + ' ' + f(3), '-3 0', 'Graph: Term auswerten');
    eq(P.roots(f, -10, 10).join(' '), '-1 3', 'Graph: Nullstellen');
    eq(P.extrema(f, -10, 10).map(e => e.kind + e.x + '|' + e.y).join(' '), 'min1|-4', 'Graph: Tiefpunkt');
    eq(P.roots(P.compile('x²'), -5, 5).join(' '), '0', 'Graph: Berührpunkt');
    eq(P.roots(P.compile('1/x'), -5, 5).length, 0, 'Graph: Polstelle ist keine Nullstelle');
    eq(P.roots(P.compile('2x(x-1,5)'), -5, 5).join(' '), '0 1.5', 'Graph: Komma als Dezimalzeichen, Mal ohne Zeichen');
    eq(P.compile('-x^2')(3), -9, 'Graph: −x² ist −(x²)');
    eq(P.compile('2^-1')(0), 0.5, 'Graph: negative Hochzahl');
    eq(P.compile('|x-3|')(1), 2, 'Graph: Betrag');
    eq(P.compile('3sin(πx/2)')(1), 3, 'Graph: π und sin');
    eq(P.compile('sin x + 1')(0), 1, 'Graph: sin ohne Klammer');
    eq(P.extrema(P.compile('tan x'), -5, 5).length, 0, 'Graph: tan hat keine Extrema');
    let bad = false;
    try { P.compile('x+?'); } catch (e) { bad = true; }
    eq(bad, true, 'Graph: Unsinn wird gemeldet');
})();

/* ---------- Wechselkurse (EZB über Frankfurter), Netz und Speicher nachgebaut ---------- */
async function fxTests() {
    const F = C.fx, mem = {};
    C.store = { get: (k, d) => (k in mem ? JSON.parse(mem[k]) : d), set: (k, v) => { mem[k] = JSON.stringify(v); } };
    let calls = [], answer = () => ({ date: '2026-12-11', base: 'EUR', rates: { USD: 1.0812, GBP: 0.8435, CHF: 0.9391, JPY: 162.5, PLN: 4.27, HUF: 391.2, XXX: 'kaputt', usd: 2 } });
    F.fetch = async (url) => { calls.push(url); const a = answer(url); if (!a) throw new Error('offline'); return { ok: a !== 'err', json: async () => a }; };
    const at = s => new Date(s).getTime();
    F.clock = () => at('2026-12-12T10:00:00');
    eq(new Date(F.dueSince(at('2026-12-12T10:00:00'))).getHours() + ':' + new Date(F.dueSince(at('2026-12-12T10:00:00'))).getDate(), '16:11', 'Kurse: vor 16:30 gilt gestern 16:30');
    eq(new Date(F.dueSince(at('2026-12-12T17:00:00'))).getDate(), 12, 'Kurse: nach 16:30 gilt heute');
    eq(F.stale(), true, 'Kurse: ohne Daten fällig');
    let r = await F.refresh();
    eq(r.ok + ' ' + r.changed + ' ' + calls.length, 'true true 1', 'Kurse: erstes Holen');
    eq(calls[0], 'https://api.frankfurter.dev/v1/latest', 'Kurse: Frankfurter wie im Suchmaschinen-Modul');
    eq(F.codes().join(' '), 'EUR USD GBP CHF JPY PLN HUF', 'Kurse: Reihenfolge, Unsinn aussortiert');
    eq(F.convert('100', 'EUR', 'USD').toPlain(), '108.12', 'Kurse: 100 € in Dollar');
    eq(F.convert('108.12', 'USD', 'EUR').toPlain(), '100', 'Kurse: zurück exakt');
    eq(F.convert('50', 'USD', 'GBP').roundSig(10).toPlain(), '39.00758417', 'Kurse: Dollar in Pfund über den Euro');
    eq(F.convert('5', 'EUR', 'ABC'), null, 'Kurse: unbekannte Währung');
    eq(F.rate('EUR', 'CHF').toPlain(), '0.9391', 'Kurse: 1 € = x CHF');
    F.clock = () => at('2026-12-12T15:00:00');
    r = await F.refresh();
    eq(r.changed + ' ' + calls.length, 'false 1', 'Kurse: vor 16:30 nicht noch einmal holen');
    r = await F.refresh(true);
    eq(r.error + ' ' + calls.length, 'undefined 2', 'Kurse: von Hand neu laden geht');
    F.clock = () => at('2026-12-12T15:00:30');
    r = await F.refresh(true);
    eq(r.error + ' ' + calls.length, 'wait 2', 'Kurse: von Hand höchstens einmal pro Minute');
    F.clock = () => at('2026-12-12T17:00:00');
    answer = () => null;
    r = await F.refresh();
    eq(r.ok + ' ' + r.error + ' ' + calls.length + ' ' + F.data().date, 'false net 4 2026-12-11', 'Kurse: ohne Netz beide Server probiert, alte Kurse bleiben');
    F.clock = () => at('2026-12-12T17:02:00');
    r = await F.refresh();
    eq(r.error + ' ' + calls.length, 'wait 4', 'Kurse: nach einem Fehler nicht ständig neu versuchen');
    F.clock = () => at('2026-12-12T17:10:00');
    answer = url => (url.includes('.dev') ? 'err' : { date: '2026-12-12', rates: { USD: 1.09, GBP: 0.85, CHF: 0.94, JPY: 163, PLN: 4.3 } });
    r = await F.refresh();
    eq(r.ok + ' ' + r.changed + ' ' + F.data().date + ' ' + F.rate('EUR', 'USD').toPlain(), 'true true 2026-12-12 1.09', 'Kurse: Ersatzserver springt ein');
    eq(F.clean({ date: 'gestern', rates: {} }), null, 'Kurse: kaputte Antwort wird abgelehnt');
    F.fetch = null; F.clock = null; delete C.store;
}

fxTests().catch(e => { fail++; console.log('FEHLER  Kurse: ' + e.stack); }).then(() => {
    console.log((fail ? '\n' : '') + pass + ' Tests bestanden' + (fail ? ', ' + fail + ' fehlgeschlagen' : '') + '.');
    process.exit(fail ? 1 : 0);
});
