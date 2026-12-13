#!/usr/bin/env bash
# Calc – Test für das Selbst-Update auf dem Server (calc-update.php) gegen ein nachgebautes GitHub auf php -S.
# Braucht: PHP mit curl, vorher php tools/build-release.php (nimmt dist/). Aufruf: bash tests/update.sh
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
T="$(mktemp -d)"; GH=18899; SITE=18898
trap 'kill $(jobs -p) 2>/dev/null || true; rm -rf "$T"' EXIT
VER="$(sed -n 's/.*<meta name="calc-version" content="\([^"]*\)">.*/\1/p' "$ROOT/index.html")"
mkdir -p "$T/site" "$T/gh/dl"
cp "$ROOT/dist/calc-install.php" "$ROOT/dist/SHA256SUMS" "$T/gh/dl/"
cat > "$T/gh/router.php" <<PHP
<?php
\$u = parse_url(\$_SERVER['REQUEST_URI'], PHP_URL_PATH);
if (\$u === '/latest') { echo json_encode(['tag_name' => '$VER', 'assets' => [['name' => 'calc-install.php', 'browser_download_url' => 'http://127.0.0.1:$GH/dl/calc-install.php'], ['name' => 'SHA256SUMS', 'browser_download_url' => 'http://127.0.0.1:$GH/dl/SHA256SUMS']]]); return true; }
if (strpos(\$u, '/dl/') === 0) { readfile(__DIR__ . \$u); return true; }
http_response_code(404);
PHP
cp "$ROOT/dist/calc-install.php" "$T/site/"
(cd "$T/site" && php -r '$_SERVER["REQUEST_METHOD"]="POST"; $_POST["cai_go"]=1; include "calc-install.php";' >/dev/null 2>&1) || true
[ -f "$T/site/calc-update.php" ] || { echo "FEHLER: Installer hat calc-update.php nicht angelegt"; exit 1; }
sed -i "s/content=\"$VER\"/content=\"0.0.1\"/" "$T/site/index.html"
echo alt > "$T/site/app/js/alt.js"
php -S 127.0.0.1:$GH -t "$T/gh" "$T/gh/router.php" >/dev/null 2>&1 &
(cd "$T/site" && CU_UPDATE_API=http://127.0.0.1:$GH/latest CU_TEST_ALLOW_HTTP=1 php -S 127.0.0.1:$SITE -t "$T/site" >/dev/null 2>&1) &
sleep 1
st() { curl -s "http://127.0.0.1:$SITE/calc-update.php?status"; }
fail() { echo "FEHLER: $1"; st; echo; exit 1; }
curl -s "http://127.0.0.1:$SITE/calc-update.php" >/dev/null; sleep 3
st | grep -q "updated 0.0.1 -> $VER" || fail "Update hat nicht geklappt"
grep -q "content=\"$VER\"" "$T/site/index.html" || fail "index.html nicht ersetzt"
[ ! -f "$T/site/app/js/alt.js" ] || fail "alte Datei nicht weggeräumt"
echo "ok  Update 0.0.1 -> $VER"
# falsche Prüfsumme: nichts ersetzen
sed -i "s/content=\"$VER\"/content=\"0.0.1\"/" "$T/site/index.html"; rm -f "$T/site/.calc-update.json"
echo "0000000000000000000000000000000000000000000000000000000000000000  calc-install.php" > "$T/gh/dl/SHA256SUMS"
curl -s "http://127.0.0.1:$SITE/calc-update.php" >/dev/null; sleep 2
st | grep -q "does not match" || fail "falsche Prüfsumme nicht erkannt"
grep -q 'content="0.0.1"' "$T/site/index.html" || fail "trotz falscher Prüfsumme ersetzt"
echo "ok  falsche Prüfsumme: nichts ersetzt"
# abgeschaltet
touch "$T/site/.calc-noupdate"; rm -f "$T/site/.calc-update.json"
curl -s "http://127.0.0.1:$SITE/calc-update.php" | grep -q '"auto":false' || fail ".calc-noupdate wirkt nicht"
echo "ok  .calc-noupdate schaltet ab"
echo "Update-Tests bestanden."
