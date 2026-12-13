# Calc

[Deutsch](README.md) · **English**

[![Works offline](https://img.shields.io/badge/works-offline-2563eb)](#offline-and-as-an-app)
[![License: AGPLv3](https://img.shields.io/badge/License-AGPLv3-blue)](#license)
[![Ko-fi](https://img.shields.io/badge/Ko--fi-Support%20me-FF5E5B?logo=kofi&logoColor=white)](https://ko-fi.com/burnersen)

**[⬇️ Download the latest release](../../releases/latest)** · **[☕ Buy me a coffee](https://ko-fi.com/burnersen)**

A calculator with three modes: **Basic** for quick everyday sums, **Scientific** like the school calculator you remember, and **Office**, a desk calculator with a running paper tape and bookkeeping tools (VAT, rule of three, cash discount, interest …). Plus four **extras**: a **worksheet** to calculate like on a notepad, **date & time** with working days and German public holidays, a **unit and currency converter** with daily ECB rates and a **graph** with zeros, maxima and minima. Seventeen themes with 3D keys, your own colors and background picture, German and English. Runs in the browser and as an app on phones, tablets and computers, edge to edge in full screen, and keeps itself up to date.

Calc is an installable web app (PWA). Open it once and everything is stored on the device, after that Calc runs **completely without internet**, for good. There is no server, no account, no database. Everything you save stays in your browser. Plain JavaScript and CSS, no frameworks, no dependencies, no build step, nothing is loaded from third-party servers. The only exception: if you use the currency converter, Calc fetches the ECB exchange rates once a day (via the free Frankfurter service, no account, no data about you).

Upload `calc-install.php`, open it in the browser, done. Or unpack the ZIP and upload it, which works on any web space, even without PHP.

<p align="center">
  <img src="docs/en/einfach.png" alt="Basic mode in the School classic theme: LCD display, 3D keys" width="250">
  <img src="docs/en/wissenschaftlich.png" alt="Scientific mode in the School calculator theme with LCD display and golden second functions" width="250">
  <img src="docs/en/buero.png" alt="Office mode in the Paper theme with the paper tape on top" width="250">
</p>

<h3 align="center">New in 1.3.0</h3>

<table>
  <tr>
    <td align="center" width="33%"><img src="docs/en/waehrung.png" alt="Currency converter: 250 euros in all currencies, ECB rates with date" width="230"><br><sub>Currencies with ECB rates</sub></td>
    <td align="center" width="33%"><img src="docs/en/waehrung-buero.png" alt="Office currency tool with a button for the current ECB rate" width="230"><br><sub>ECB rate with one tap in the office tools</sub></td>
    <td align="center" width="33%"><img src="docs/en/regler.png" alt="Color mixer while dragging the hue slider: the window is gone, the equals key changes live" width="230"><br><sub>See the calculator while dragging</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/en/hintergrund.png" alt="Basic in the Night theme with an own background picture as the case" width="230"><br><sub>Own background picture</sub></td>
    <td align="center"><img src="docs/en/farbmischer.png" alt="Color mixer with hue, saturation and lightness sliders, color picker and gradient switch" width="230"><br><sub>Color mixer with sliders</sub></td>
    <td align="center"><img src="docs/en/quer-einfach.png" alt="Basic in landscape on a phone: a long number fits the display" width="230"><br><sub>Every number fits in landscape</sub></td>
  </tr>
</table>

<h3 align="center">Themes</h3>

<table>
  <tr>
    <td align="center" width="33%"><img src="docs/en/klassik.png" alt="Scientific in the School classic theme, slate blue with white keys" width="230"><br><sub>School classic (default)</sub></td>
    <td align="center" width="33%"><img src="docs/en/solar.png" alt="Scientific in the Solar theme with a solar cell" width="230"><br><sub>Solar</sub></td>
    <td align="center" width="33%"><img src="docs/en/grafik.png" alt="Basic in the Graphing theme" width="230"><br><sub>Graphing</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/en/achtziger.png" alt="Office in the Eighties theme: aluminium case, segment digits" width="230"><br><sub>Eighties</sub></td>
    <td align="center"><img src="docs/en/nacht.png" alt="Scientific in the Night theme" width="230"><br><sub>Night: deep dark with amber</sub></td>
    <td align="center"><img src="docs/en/aurora.png" alt="Basic in the Aurora theme with glass keys" width="230"><br><sub>Aurora: northern lights behind glass</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/en/retro.png" alt="Basic in the Retro theme with glowing digits" width="230"><br><sub>Retro: glowing digits in a wooden case</sub></td>
    <td align="center"><img src="docs/en/kontrast.png" alt="Office in the Contrast theme" width="230"><br><sub>Contrast: maximum legibility</sub></td>
    <td align="center"><img src="docs/en/ozean.png" alt="Scientific in the Ocean theme" width="230"><br><sub>Ocean: blue with turquoise</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/en/salbei.png" alt="Basic in the Sage theme" width="230"><br><sub>Sage: calm green</sub></td>
    <td align="center"><img src="docs/en/mokka.png" alt="Office in the Mocha theme with a light paper tape" width="230"><br><sub>Mocha: tape like paper</sub></td>
    <td align="center"><img src="docs/en/lavendel.png" alt="Basic in the Lavender theme with round keys" width="230"><br><sub>Lavender</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/en/graphit.png" alt="Basic in the Graphite theme, true black" width="230"><br><sub>Graphite: true black</sub></td>
    <td align="center"><img src="docs/en/designs.png" alt="Choosing a theme with previews" width="230"><br><sub>Choose a theme</sub></td>
  </tr>
</table>

<h3 align="center">Extras and office</h3>

<table>
  <tr>
    <td align="center" width="33%"><img src="docs/en/rechenblatt.png" alt="Worksheet: lines with text and numbers, results on the right" width="230"><br><sub>Worksheet</sub></td>
    <td align="center" width="33%"><img src="docs/en/datum.png" alt="Date and time: difference of two dates and working days" width="230"><br><sub>Date & time with working days</sub></td>
    <td align="center" width="33%"><img src="docs/en/graph.png" alt="Graph of a parabola and a sine wave, minimum marked" width="230"><br><sub>Graph with zeros and extrema</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/en/umrechner.png" alt="Unit converter in the Ocean theme: all length units at a glance" width="230"><br><sub>Unit converter</sub></td>
    <td align="center"><img src="docs/en/werkzeuge.png" alt="Office tools in the Sand theme: cash discount with due dates" width="230"><br><sub>Office tools (VAT, discount …)</sub></td>
    <td align="center"><img src="docs/en/streifen.png" alt="Tap a line on the tape: note, correct the value, use it, delete it" width="230"><br><sub>Tape: tap a line</sub></td>
  </tr>
</table>

<p align="center"><img src="docs/en/quer.png" alt="School calculator in landscape: functions on the left, numbers on the right" width="620"><br><sub>In landscape the keys sit side by side</sub></p>

<p align="center"><img src="docs/en/computer.png" alt="Office mode on a computer: paper tape on the left, desk calculator on the right" width="820"><br><sub>On a computer: tape on the left, desk calculator on the right, everything by keyboard</sub></p>

<sub>Screenshots of version 1.3.1. The calculations are made up.</sub>

> 💜 **Like Calc?** A ⭐ on GitHub is the easiest way to tell me. Or [tell me what you use it for](../../issues/new), I read every message. Thanks for being here!

## Contents

[The three modes](#the-three-modes) · [Extras](#extras) · [Look and feel](#look-and-feel) · [Usage](#usage) · [Offline and as an app](#offline-and-as-an-app) · [Installation](#installation) · [Updating](#updating) · [Layout](#layout) · [Good to know](#good-to-know) · [License](#license)

## The three modes

Switch modes at the top by tapping, by swiping across the switcher or with <kbd>Alt</kbd>+<kbd>1</kbd>, <kbd>2</kbd>, <kbd>3</kbd> on a computer. The fourth button opens the [extras](#extras) (<kbd>Alt</kbd>+<kbd>4</kbd> to <kbd>7</kbd>). Every mode keeps its own state.

### Basic

- Clean, large keys, large display. While typing the calculation is shown large with the result faintly below, after “=” they swap places.
- **Operator precedence:** 2 + 3 × 4 = 14. **Percent like a pocket calculator:** 200 + 10 % = 220, 200 − 10 % = 180.
- **“=” again** repeats the last operation: 5 + 3 = = = gives 8, 11, 14.
- **Exact:** 0.1 + 0.2 is 0.3, not 0.30000000000000004. Calc uses real decimal numbers, division to 40 digits.
- **History** of all calculations.

### Scientific

Modelled on classic school calculators: calculation with cursor on top, result below, second functions printed above each key.

- sin, cos, tan and inverses, **hyp** for sinh, cosh, tanh, **DEG / RAD / GRAD**. sin 30° is exactly 0.5, sin 180° exactly 0.
- x², x³, xʸ, √, ∛, ʸ√x, x⁻¹, 10ˣ, eˣ, ×10ˣ, log, ln, factorial, nCr, nPr, mod, absolute value, random number.
- π, e, **Ans**, **M+ / M− / MR / MC**, memories **A to F** (STO, RCL).
- Results as a **fraction** (S⇔D) or in **degrees, minutes, seconds**. Number formats Normal, FIX, SCI, ENG.
- Like a school calculator: 2π and 2(3+4) work without a times sign, and implied multiplication goes first (switchable). −2² is −4. Pressing “=” again repeats the calculation with the new Ans.

### Office: desk calculator with paper tape

- **Two logics, switchable:** **adding machine logic** (number, then + or −, ◇ subtotal, ✱ total, GT grand total, item counter) or **normal logic** (12 + 5 × 2 = 34, step by step).
- **Decimals** F, 0 to 4 or **ADD** (automatic cents), **rounding** half up, up or truncate.
- **+Tax / −Tax** with your tax rate, **MU** (markup on margin), **Δ%** (percent change), markup and discount with %, memory keys, 00 or 000.
- **The tape:** negatives in red, rules under subtotals and totals. Tap a line to add a note, **correct the value (everything after it is recalculated)**, bring it into the display, copy or delete it. Note lines, a name for the tape, unlimited undo.
- **Copy, share, save, print:** as aligned text, as a spreadsheet (CSV) or on paper. **New tape** moves the old one to the **archive**.
- Portrait phones show the tape on top (drag to resize), landscape, tablets and computers next to the keys.
- **Calculates the way bookkeeping needs it:** exact inside, only what is printed is rounded, and every printed number is exactly the one used from there on. 0.333 + 0.333 + 0.334 gives 1.00, 10 ÷ 3 × 3 gives 10.00. Tax is rounded to the cent per calculation, net + tax is always exactly gross. Pressing “=” again repeats the last calculation.
- **Office tools** (calculator icon on the tape, <kbd>W</kbd> on a computer): **VAT** from net, gross or tax, **mixed invoice** with 19 % and 7 %, **rule of three** (direct and inverse), **cash discount** with due dates and the equivalent yearly rate, **stacked discounts**, **pricing** (markup, margin, selling price), **interest** (30/360 or actual days), **percent** and **currency** (own rate or the current ECB rate with one tap). The result goes onto the tape with labels, or into the display.

## Extras

- **Worksheet:** write line by line like on a notepad, text is allowed, the result appears on the right (tap to copy). `Rent = 850` remembers a value, `sum` adds up the lines above (up to the last empty line or `# heading`), `prev` is the line before, `19 % of 250` and `200 + 10 %` work like on a desk calculator. Exact decimals, several named sheets, copy or save with results.
- **Date & time:** days between two dates, weeks, years/months/days, **working days Mon–Fri without the public holidays of the chosen German state**, calendar weeks; deadlines in days, working days, weeks, months or years with the next working day; working time with break and hourly rate; adding up hours (`7:45`, `6.5`, `1h 20m`).
- **Currency:** daily reference rates of the European Central Bank (more than 30 currencies), fetched once a day after 16:30 and kept on the device, so offline the last rates stay in use with their date shown. “Reload” fetches right away (at most once a minute). Exact conversion via the euro, shown with two decimals.
- **Unit converter:** length, area, volume, weight, temperature, speed, time, data, energy, power, pressure, angle and number bases. One value, all units at a glance, exact factors.
- **Graph:** up to three functions written like in a school book (`x^2 - 2x - 3`, `sin x`, `|x-3|`), drag to move, pinch or scroll to zoom, tap for a value. Finds zeros, maxima, minima and intersections in the visible area, plus a table of values.

## Look and feel

- **Seventeen themes** that differ in shape, shadow and type, not just color:
  - **Clear:** light, airy, calm
  - **Night:** deep dark with amber, round keys
  - **Aurora:** northern lights behind glass
  - **School calculator:** greenish LCD with 7-segment digits and faint unlit segments, solar cell, dark function keys, golden second functions, orange DEL and AC. An original design, not a copy of any particular model.
  - **Retro:** glowing green digits behind black glass, keys in cream, rust orange and mustard
  - **Paper:** a warm office, ink and ribbon, the tape with lines
  - **Contrast:** black, white and signal yellow, for the best legibility
  - **Sage**, **Sand**, **Lavender**, **Ocean**, **Graphite** (true black) and **Mocha**: calm colors for every day
  - Four themes in the style of well-known school calculators, original designs without brands: **School classic** (slate blue, white keys, light blue second functions, the theme on first start), **Solar** (dark case with a solar cell, yellow second functions), **Graphing** (black with a light display) and **Eighties** (aluminium case, segment digits)
- **Like the device** switches between your day and your night favorite with the light or dark setting of the device.
- **3D keys:** a light gradient in each key's own color, readability preserved. Turn it off in the settings or per area in the color mixer.
- **Own background picture:** pick a photo under Design and it becomes the case behind display and keys. The keys keep the theme colors, a veil slider calms the picture. It is scaled to screen size and stays on the device.
- Every key label has at least 4.5:1 contrast, the display 7:1, checked by an automated test.
- **Color mixer:** recolor accent, background, case, display, every key group, second-function labels and the tape, live on the real calculator, with a contrast badge per row, automatic text colors, “Fix contrast” and “Match the accent color”. Since 1.3.0 with sliders for hue, saturation and lightness, a color picker and hex code. **While you drag a slider the window disappears** so you see the calculator live, it comes back when you let go. Save as many own themes as you like, export and import them as files.

## Usage

- **Keys** react as soon as the finger touches them, with a visible press. Optional vibration (Android) and a soft click. ⌫ and the cursor keys repeat while held.
- **No keyboard pops up unexpectedly:** Calc shows no input field you did not open yourself. The phone keyboard only appears when you write a note or correct a value on purpose.
- **Display:** swipe across it to delete the last digit, long press to copy and paste, double tap copies.
- **Number format** 1,234.5 or 1.234,5 or 1 234,5 or 1’234.5, thousands separators can be turned off.
- **Keep the screen on** while Calc is open (switchable).
- **Adapts to every screen**, from a small iPhone to a 4K monitor, portrait and landscape, also in Split View on the iPad. Long numbers shrink until they always fit the display, also in landscape on a phone. An automated test checks every device size in every theme.

**On a computer** everything works with the keyboard, the pressed key lights up on screen. <kbd>?</kbd> shows all shortcuts.

| Keys | What |
|---|---|
| <kbd>0</kbd> to <kbd>9</kbd>, <kbd>.</kbd> or <kbd>,</kbd> | Digits and decimal point |
| <kbd>+</kbd> <kbd>-</kbd> <kbd>*</kbd> <kbd>/</kbd> (also <kbd>x</kbd> and <kbd>:</kbd>) | Operators |
| <kbd>Enter</kbd> or <kbd>=</kbd> | Calculate (adding machine: + or = after × ÷) |
| <kbd>⌫</kbd> · <kbd>Esc</kbd> · <kbd>Del</kbd> | Delete a digit · clear all · clear entry only (office) |
| <kbd>%</kbd> | Percent |
| <kbd>Ctrl</kbd>+<kbd>C</kbd> · <kbd>Ctrl</kbd>+<kbd>V</kbd> | Copy result · paste a number |
| <kbd>Alt</kbd>+<kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd> | Basic · Scientific · Office |
| <kbd>s</kbd> <kbd>c</kbd> <kbd>t</kbd>, with <kbd>Shift</kbd> the inverse | sin, cos, tan |
| <kbd>l</kbd> <kbd>n</kbd> · <kbd>r</kbd> <kbd>R</kbd> · <kbd>^</kbd> <kbd>q</kbd> · <kbd>i</kbd> <kbd>!</kbd> | log, ln · √, ∛ · power, square · reciprocal, factorial |
| <kbd>p</kbd> <kbd>e</kbd> <kbd>E</kbd> <kbd>a</kbd> <kbd>(</kbd> <kbd>)</kbd> <kbd>←</kbd> <kbd>→</kbd> | π, e, ×10ˣ, Ans, parentheses, cursor |
| <kbd>s</kbd> <kbd>t</kbd> <kbd>g</kbd> (office) | ◇ subtotal, ✱ total, GT |
| <kbd>Ctrl</kbd>+<kbd>Z</kbd> (office) | Undo the last step |

## Offline and as an app

- **Loading once is enough.** On the first visit Calc stores every file on the device. After that it starts in airplane mode, for good.
- **Install** via “Add to Home Screen” (iPhone, iPad), “Install app” (Android) or the install icon in the address bar (Chrome, Edge) or “Add to Dock” (Safari on Mac). The settings contain instructions for your device.
- **Edge to edge like a real app:** installed, Calc fills the whole screen, the background runs under the status bar and down to the bottom. In landscape iPhone and iPad hide the status bar completely. On Android Calc goes into true full screen on the first tap (switchable), on computers there is “Full screen” in the menu. Adapts to every screen from a small phone to a 4K monitor.
- **Updates arrive by themselves:** on start, when you come back to the app and when the network returns, Calc looks for a new version, loads it completely in the background and switches over at the next quiet moment, without asking. Your calculations are still there. Without a network Calc simply starts from its local copy.
- **Your data stays on the device:** settings, themes, history, tape and archive live in the browser's storage. Calc sends nothing and loads nothing from third-party servers, except the ECB exchange rates once you use the currency converter. Nothing about you goes along, only the request for the current rates. Use **Backup** in the settings to move to another device.

## Installation

Calc only needs web space with **HTTPS**. No PHP, no database.

- **Installer** (needs PHP 7.0+): upload `calc-install.php` from the [latest release](../../releases/latest), open it in the browser, click “Install now”. It writes `index.html`, `sw.js`, `manifest.webmanifest` and `app/`, checks every file and deletes itself.
- **By hand:** unpack `calc-<version>.zip` and upload the contents of the `calc/` folder.
- **Try locally:** `php -S localhost:8000` or `python3 -m http.server` in the folder, then open `http://localhost:8000`.

## Updating

**Self update (from 1.1.0, with PHP):** the installer adds `calc-update.php`. Calc calls it quietly on start, and at most every 10 minutes it asks GitHub for the latest release, verifies it against `SHA256SUMS` and every single file, and swaps everything at once. Never an older version, on any error nothing changes. `calc-update.php?status` shows the last result, an empty file `.calc-noupdate` turns it off.

To update by hand, upload the new installer or ZIP. Users get the new version the next time they open Calc, their data stays on their devices.

## Layout

```
index.html            the page (the version is here: <meta name="calc-version">)
calc-update.php       self update on the server (new releases from GitHub, checked with SHA-256)
sw.js                 service worker: offline copy with file list and checksum
manifest.webmanifest  app name, icons, shortcuts
app/js/               decimal.js (exact decimals), engine.js (expressions), office.js (desk calculator), tools.js (office tools),
                      extras.js (worksheet, date, converter, graph), extras-views.js, fx.js (ECB rates),
                      format.js, views.js, theme.js, ui.js, settings.js, app.js, i18n.js (English) …
app/css/              themes.css (the themes), app.css (layout)
app/fonts/            Inter, Manrope, Space Grotesk, JetBrains Mono, DSEG (all SIL Open Font License)
app/icons/            app icons
tests/                run.js (core, extras, exchange rates, translations, contrast, file list), geraete.js (phone, tablet, computer, offline), update.sh (self update)
tools/                build-release.php (installer and ZIP), icons and screenshots
```

Build it yourself: `php tools/build-release.php`, see [BUILD.md](BUILD.md).

## Good to know

- **iPhone and iPad:** Safari clears the stored data of websites that have not been used for a while. Installed via “Add to Home Screen” this does not happen. A backup file never hurts.
- **Precision:** plus, minus and times are exact, division and square root to 40 digits. Functions like sin, log or powers with decimals are accurate to 15 digits, 12 are shown. Numbers go up to 10⁹⁹⁹⁹.
- **Exchange rates** are the ECB reference rates, a mid rate without bank fees or margins. Banks and credit cards usually charge a little more. New rates come on working days around 4 pm CET, on weekends and holidays the rates of the last working day apply.
- **Fractions** are only shown when the result really is a fraction (denominator up to one billion), π stays a decimal.
- **The tape remembers the key presses**, not just the printed lines. That is why every number you typed can be corrected later and everything after it is recalculated, with the settings (decimals, rounding, logic) that applied back then.

## ☕ Support

Calc is free and made in my spare time, on my own hardware and power bill. If it saved you time and you want to say thanks, you can [leave a small tip on Ko-fi](https://ko-fi.com/burnersen), that keeps motivation and coffee going. ☕ Completely voluntary, and either way: thanks for using it!

## Disclaimer

Calc is free hobby software provided **as is, without any warranty**. Please double-check results for important calculations. See sections 15 and 16 of the [license](LICENSE).

## License

GNU Affero General Public License v3.0, see [LICENSE](LICENSE). The fonts are under the SIL Open Font License 1.1, see `app/fonts/`.
