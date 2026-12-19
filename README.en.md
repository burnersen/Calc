# Calc

[Deutsch](README.md) · **English**

[![Works offline](https://img.shields.io/badge/works-offline-2563eb)](MANUAL.md#offline-and-as-an-app)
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

> 💜 Like Calc? A ⭐ on GitHub is the easiest way to tell me.

## Installation

Calc only needs web space with **HTTPS**. No PHP, no database.

- **Installer** (needs PHP 7.0+): upload `calc-install.php` from the [latest release](../../releases/latest), open it in the browser, click “Install now”. It writes `index.html`, `sw.js`, `manifest.webmanifest` and `app/`, checks every file and deletes itself.
- **By hand:** unpack `calc-<version>.zip` and upload the contents of the `calc/` folder.
- **Try locally:** `php -S localhost:8000` or `python3 -m http.server` in the folder, then open `http://localhost:8000`.

## Updating

**Self update (from 1.1.0, with PHP):** the installer adds `calc-update.php`. Calc calls it quietly on start, and at most every 10 minutes it asks GitHub for the latest release, verifies it against `SHA256SUMS` and every single file, and swaps everything at once. Never an older version, on any error nothing changes. `calc-update.php?status` shows the last result, an empty file `.calc-noupdate` turns it off.

To update by hand, upload the new installer or ZIP. Users get the new version the next time they open Calc, their data stays on their devices.

## 📖 More

**[Full guide](MANUAL.md):** all themes and pictures, the three modes and the extras in detail, usage and keyboard, offline and as an app, layout and good to know.

## ☕ Support and disclaimer

If Calc saves you time, you can [buy me a coffee on Ko-fi](https://ko-fi.com/burnersen). ☕

Calc is free hobby software provided as is, without any warranty, at your own risk. Please double-check results for important calculations. See sections 15 and 16 of the [license](LICENSE).

## License

GNU Affero General Public License v3.0, see [LICENSE](LICENSE). The fonts are under the SIL Open Font License 1.1, see `app/fonts/`.
