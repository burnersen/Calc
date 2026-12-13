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
  <img src="docs/en/einfach.png" alt="Basic mode in the Clear theme" width="250">
  <img src="docs/en/wissenschaftlich.png" alt="Scientific mode in the School calculator theme with LCD display and golden second functions" width="250">
  <img src="docs/en/buero.png" alt="Office mode in the Paper theme with the paper tape on top" width="250">
</p>

<table>
  <tr>
    <td align="center" width="33%"><img src="docs/en/nacht.png" alt="Scientific in the Night theme" width="230"><br><sub>Night: deep dark with amber</sub></td>
    <td align="center" width="33%"><img src="docs/en/aurora.png" alt="Basic in the Aurora theme with glass keys" width="230"><br><sub>Aurora: northern lights behind glass</sub></td>
    <td align="center" width="33%"><img src="docs/en/retro.png" alt="Basic in the Retro theme with glowing digits" width="230"><br><sub>Retro: glowing digits in a wooden case</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/en/kontrast.png" alt="Office in the Contrast theme" width="230"><br><sub>Contrast: maximum legibility</sub></td>
    <td align="center"><img src="docs/en/designs.png" alt="Choosing a theme with previews" width="230"><br><sub>Choose a theme</sub></td>
    <td align="center"><img src="docs/en/farbmischer.png" alt="Color mixer with a contrast check for each key color" width="230"><br><sub>Color mixer with contrast check</sub></td>
  </tr>
</table>

<table>
  <tr>
    <td align="center" width="33%"><img src="docs/en/rechenblatt.png" alt="Worksheet: lines with text and numbers, results on the right" width="230"><br><sub>New in 1.2.0: worksheet</sub></td>
    <td align="center" width="33%"><img src="docs/en/datum.png" alt="Date and time: difference of two dates and working days" width="230"><br><sub>New: date & time</sub></td>
    <td align="center" width="33%"><img src="docs/en/graph.png" alt="Graph of a parabola and a sine wave" width="230"><br><sub>New: graph</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/en/waehrung.png" alt="Currency converter in the School classic theme: 250 euros in all currencies, ECB rates with date" width="230"><br><sub>New in 1.3.0: currencies with ECB rates</sub></td>
    <td align="center"><img src="docs/en/hintergrund.png" alt="Basic in the Night theme with an own background picture as the case" width="230"><br><sub>New: own background picture</sub></td>
    <td align="center"><img src="docs/en/quer-einfach.png" alt="Basic mode in landscape on a phone" width="230"><br><sub>Landscape: the number always fits</sub></td>
  </tr>
</table>

<p align="center"><img src="docs/en/computer.png" alt="Office mode on a computer: paper tape on the left, desk calculator on the right" width="820"></p>

<sub>Screenshots of version 1.3.0. The calculations are made up.</sub>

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

- **Seventeen themes** that differ in shape, shadow and type, not just color: **Clear**, **Night**, **Aurora**, **School calculator** (greenish LCD with 7-segment digits and faint unlit segments, solar cell, golden second functions; an original design, not a copy of any particular model), **Retro** (glowing digits behind black glass), **Paper**, **Contrast** and since 1.1.0 **Sage**, **Sand**, **Lavender**, **Ocean**, **Graphite** (true black) and **Mocha**, and since 1.2.0 four themes in the style of well-known school calculators (original designs, no brands): **School classic**, **Solar**, **Graphing** and **Eighties**. **Like the device** follows light and dark mode.
- **School classic** is the theme on first start since 1.3.0.
- **3D keys:** a light gradient in each key's own color, readability preserved. Turn it off in the settings or per area in the color mixer.
- **Own background picture:** pick a photo under Design and it becomes the case behind display and keys. The keys keep the theme colors, a veil slider calms the picture. It is scaled to screen size and stays on the device.
- Every key label has at least 4.5:1 contrast, the display 7:1, checked by an automated test.
- **Color mixer:** recolor accent, background, case, display, every key group, second-function labels and the tape, live on the real calculator, with a contrast badge per row, automatic text colors, “Fix contrast” and “Match the accent color”. Since 1.3.0 with sliders for hue, saturation and lightness, a color picker and hex code. **While you drag a slider the window disappears** so you see the calculator live, it comes back when you let go. Save as many own themes as you like, export and import them as files.
- Keys react on touch with visible feedback, optional vibration and click. **No keyboard pops up unexpectedly:** there is no input field you did not open yourself.
- Full keyboard support on computers, press <kbd>?</kbd> for all shortcuts.

## Offline and as an app

- **Loading once is enough.** On the first visit Calc stores every file on the device. After that it starts in airplane mode, for good.
- **Install** via “Add to Home Screen” (iPhone, iPad), “Install app” (Android) or the install icon in the address bar (Chrome, Edge) or “Add to Dock” (Safari on Mac). The settings contain instructions for your device.
- **Edge to edge like a real app:** installed, Calc fills the whole screen, the background runs under the status bar and down to the bottom. In landscape iPhone and iPad hide the status bar completely. On Android Calc goes into true full screen on the first tap (switchable), on computers there is “Full screen” in the menu. Adapts to every screen from a small phone to a 4K monitor.
- **Updates arrive by themselves:** on start, when you come back to the app and when the network returns, Calc looks for a new version, loads it completely in the background and switches over at the next quiet moment, without asking. Your calculations are still there. Without a network Calc simply starts from its local copy.
- **Your data stays on the device.** Use **Backup** in the settings to move to another device.

## Installation

Calc only needs web space with **HTTPS**. No PHP, no database.

- **Installer** (needs PHP 7.0+): upload `calc-install.php` from the [latest release](../../releases/latest), open it in the browser, click “Install now”. It writes `index.html`, `sw.js`, `manifest.webmanifest` and `app/`, checks every file and deletes itself.
- **By hand:** unpack `calc-<version>.zip` and upload the contents of the `calc/` folder.
- **Try locally:** `php -S localhost:8000` or `python3 -m http.server` in the folder, then open `http://localhost:8000`.

**Self update (from 1.1.0, with PHP):** the installer adds `calc-update.php`. Calc calls it quietly on start, and at most every 10 minutes it asks GitHub for the latest release, verifies it against `SHA256SUMS` and every single file, and swaps everything at once. Never an older version, on any error nothing changes. `calc-update.php?status` shows the last result, an empty file `.calc-noupdate` turns it off.

To update by hand, upload the new installer or ZIP. Users get the new version the next time they open Calc, their data stays on their devices.

Build it yourself: `php tools/build-release.php`, see [BUILD.md](BUILD.md).

## Disclaimer

Calc is free hobby software provided **as is, without any warranty**. Please double-check results for important calculations. See sections 15 and 16 of the [license](LICENSE).

## License

GNU Affero General Public License v3.0, see [LICENSE](LICENSE). The fonts are under the SIL Open Font License 1.1, see `app/fonts/`.
