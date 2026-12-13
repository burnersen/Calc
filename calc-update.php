<?php
/**
 * Calc – Selbst-Update auf dem Server (wie bei LED Lauftext, https://github.com/burnersen/led)
 *
 * Calc ruft diese Datei beim Start einmal leise auf (fetch, die Antwort wird nicht gebraucht).
 * Höchstens alle 10 Minuten fragt sie dann GitHub nach dem neuesten Release von Calc. Ist es neuer als das,
 * was hier liegt, lädt sie calc-install.php und SHA256SUMS aus dem Release, prüft die Prüfsumme und jede
 * einzelne Datei darin und tauscht dann alles in einem Rutsch aus (erst Zwischennamen, dann umbenennen).
 * Nie eine ältere Version, nie etwas außerhalb von index.html, sw.js, manifest.webmanifest, LICENSE,
 * calc-update.php und app/. Geht etwas schief, bleibt alles, wie es war.
 *
 * Danach merken die Geräte die neue Version beim nächsten Start (Service Worker) und holen sie sich selbst.
 *
 * Abschalten: eine leere Datei .calc-noupdate neben diese Datei legen.
 * Nachsehen, was zuletzt passiert ist: calc-update.php?status
 *
 * Lizenz: GNU Affero General Public License v3.0, siehe Datei LICENSE.
 */

error_reporting(E_ALL);
ini_set('display_errors', '0');

define('CU_REPO', 'burnersen/Calc');
define('CU_ASSET', 'calc-install.php');
define('CU_SUMS', 'SHA256SUMS');
define('CU_EVERY', 600);
define('CU_DIR', __DIR__);

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, no-cache, must-revalidate, private');
header('X-Robots-Tag: noindex, nofollow');
header('X-Content-Type-Options: nosniff');
header("Content-Security-Policy: default-src 'none'; frame-ancestors 'none'");

/** Version des hier installierten Calc aus index.html, '' wenn keine */
function cu_installed()
{
    $head = (string)@file_get_contents(CU_DIR . '/index.html', false, null, 0, 8192);
    return preg_match('~<meta name="calc-version" content="([0-9][0-9A-Za-z.\-]*)">~', $head, $m) ? $m[1] : '';
}

function cu_state_file()
{
    return CU_DIR . '/.calc-update.json';
}

function cu_send($data)
{
    $body = json_encode($data, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    header('Content-Length: ' . strlen($body));
    header('Connection: close');
    echo $body;
    // Antwort sofort abschicken, die Prüfung läuft danach weiter, ohne dass die Seite wartet
    if (function_exists('fastcgi_finish_request')) {
        fastcgi_finish_request();
    } else {
        @ob_end_flush();
        @flush();
    }
}

function cu_http_get($url, $timeout)
{
    $ua = 'calc-updater/' . cu_installed();
    $test = getenv('CU_TEST_ALLOW_HTTP') === '1';
    if (function_exists('curl_init')) {
        $ch = curl_init($url);
        curl_setopt_array($ch, array(
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_FOLLOWLOCATION => true,
            CURLOPT_MAXREDIRS => 5,
            CURLOPT_CONNECTTIMEOUT => $timeout,
            CURLOPT_TIMEOUT => $timeout * 6,
            CURLOPT_USERAGENT => $ua,
            CURLOPT_HTTPHEADER => array('Accept: application/vnd.github+json, application/octet-stream, */*'),
            CURLOPT_PROTOCOLS => $test ? (CURLPROTO_HTTP | CURLPROTO_HTTPS) : CURLPROTO_HTTPS,
            CURLOPT_REDIR_PROTOCOLS => $test ? (CURLPROTO_HTTP | CURLPROTO_HTTPS) : CURLPROTO_HTTPS,
        ));
        $body = curl_exec($ch);
        $code = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);
        return ($body !== false && $code === 200) ? $body : null;
    }
    if (!ini_get('allow_url_fopen')) return null;
    $ctx = stream_context_create(array('http' => array(
        'method' => 'GET', 'timeout' => $timeout * 6, 'follow_location' => 1, 'max_redirects' => 5, 'ignore_errors' => true,
        'header' => "User-Agent: $ua\r\nAccept: application/vnd.github+json, application/octet-stream, */*\r\n",
    )));
    $body = @file_get_contents($url, false, $ctx);
    if ($body === false || !isset($http_response_header)) return null;
    $last = '';
    foreach ($http_response_header as $h) if (stripos($h, 'HTTP/') === 0) $last = $h;
    return preg_match('#^HTTP/\S+\s+200\b#', $last) ? $body : null;
}

/** Dateien aus einem Calc-Installer lesen und jede Prüfsumme kontrollieren. null = kaputt. */
function cu_payload($installer)
{
    $mark = "\n__halt_compiler();";
    $p = strpos($installer, $mark);
    if ($p === false) return null;
    $files = array();
    foreach (explode("\n", substr($installer, $p + strlen($mark))) as $line) {
        $line = trim($line);
        if ($line === '') continue;
        $x = explode("\t", $line);
        if (count($x) !== 3) return null;
        $path = $x[0];
        if (!preg_match('~^[A-Za-z0-9._\-]+(/[A-Za-z0-9._\-]+)*$~', $path) || strpos($path, '..') !== false) return null;
        if (!in_array($path, array('index.html', 'sw.js', 'manifest.webmanifest', 'LICENSE', 'calc-update.php'), true) && strpos($path, 'app/') !== 0) return null;
        $bin = base64_decode($x[2], true);
        if ($bin === false || !hash_equals($x[1], hash('sha256', $bin))) return null;
        $files[$path] = $bin;
    }
    return isset($files['index.html'], $files['sw.js']) ? $files : null;
}

/** Alles erst unter Zwischennamen schreiben, dann umbenennen. '' = gut, sonst der Pfad, der nicht ging. */
function cu_install(array $files)
{
    $dir = CU_DIR;
    $tmp = array();
    $fail = '';
    foreach ($files as $path => $bin) {
        $target = $dir . '/' . $path;
        $parent = dirname($target);
        if (!is_dir($parent) && !@mkdir($parent, 0755, true) && !is_dir($parent)) { $fail = $path; break; }
        $t = $target . '.cu-tmp';
        if (@file_put_contents($t, $bin) !== strlen($bin) || hash_file('sha256', $t) !== hash('sha256', $bin)) { @unlink($t); $fail = $path; break; }
        $tmp[$t] = $target;
    }
    if ($fail !== '') {
        foreach ($tmp as $t => $target) @unlink($t);
        return $fail;
    }
    // index.html zuletzt: erst wenn alles andere liegt, meldet die Seite die neue Version
    uksort($tmp, function ($a, $b) { return (substr($a, -18) === '/index.html.cu-tmp') - (substr($b, -18) === '/index.html.cu-tmp'); });
    foreach ($tmp as $t => $target) {
        if (!@rename($t, $target)) { $fail = substr($target, strlen($dir) + 1); break; }
        @chmod($target, 0644);
        if (function_exists('opcache_invalidate')) @opcache_invalidate($target, true);
    }
    foreach ($tmp as $t => $target) if (is_file($t)) @unlink($t);
    if ($fail !== '') return $fail;
    foreach (array('js', 'css', 'fonts', 'icons', 'shots') as $sub) {
        foreach ((array)@glob($dir . '/app/' . $sub . '/*') as $old) {
            if (is_file($old) && !isset($files['app/' . $sub . '/' . basename($old)])) @unlink($old);
        }
    }
    return '';
}

/** Ein Durchgang. Liefert, was passiert ist (für die Statusdatei und die Tests). */
function cu_check($api)
{
    $cur = cu_installed();
    if ($cur === '') return 'no Calc installed here';
    $rel = cu_http_get($api, 5);
    if ($rel === null) return 'no answer from GitHub';
    $j = json_decode($rel, true);
    if (!is_array($j) || empty($j['tag_name']) || !empty($j['draft']) || !empty($j['prerelease'])) return 'no usable release';
    $new = ltrim((string)$j['tag_name'], 'v');
    if (!preg_match('/^\d+\.\d+\.\d+$/', $new)) return 'not a version: ' . $new;
    if (version_compare($new, $cur, '<=')) return 'newest already (' . $cur . ')';
    $urls = array();
    foreach ((isset($j['assets']) && is_array($j['assets'])) ? $j['assets'] : array() as $as) {
        if (isset($as['name'], $as['browser_download_url'])) $urls[$as['name']] = (string)$as['browser_download_url'];
    }
    if (empty($urls[CU_ASSET]) || empty($urls[CU_SUMS])) return 'release ' . $new . ' has no ' . CU_ASSET . ' or ' . CU_SUMS;
    $sums = cu_http_get($urls[CU_SUMS], 5);
    $file = cu_http_get($urls[CU_ASSET], 5);
    if ($sums === null || $file === null) return 'download of ' . $new . ' failed';
    $want = null;
    foreach (preg_split('/\r?\n/', $sums) as $line) {
        if (preg_match('/^([0-9a-f]{64})\s+\*?' . preg_quote(CU_ASSET, '/') . '$/i', trim($line), $m)) $want = strtolower($m[1]);
    }
    if ($want === null || !hash_equals($want, hash('sha256', $file))) return 'checksum of ' . $new . ' does not match, nothing replaced';
    $files = cu_payload($file);
    if ($files === null) return 'installer of ' . $new . ' is damaged, nothing replaced';
    if (strpos($files['index.html'], '<meta name="calc-version" content="' . $new . '">') === false) return 'installer of ' . $new . ' carries another version, nothing replaced';
    if (!is_writable(CU_DIR)) return 'no right to write in ' . CU_DIR;
    $fail = cu_install($files);
    if ($fail !== '') return 'could not write ' . $fail . ', nothing replaced';
    return 'updated ' . $cur . ' -> ' . $new;
}

function cu_read_state()
{
    $s = json_decode((string)@file_get_contents(cu_state_file()), true);
    return is_array($s) ? $s : array();
}

$off = file_exists(CU_DIR . '/.calc-noupdate');
if (isset($_GET['status'])) {
    $s = cu_read_state();
    echo json_encode(array('version' => cu_installed(), 'auto' => !$off, 'last' => isset($s['last']) ? gmdate('c', (int)$s['last']) : null, 'result' => isset($s['result']) ? $s['result'] : null), JSON_UNESCAPED_SLASHES);
    exit;
}
cu_send(array('version' => cu_installed(), 'auto' => !$off));
if ($off) exit;
ignore_user_abort(true);
@set_time_limit(120);

$fh = @fopen(cu_state_file(), 'c+');
if (!$fh) exit;                                   // keine Schreibrechte: keine Updates, aber auch kein Fehler
if (!flock($fh, LOCK_EX | LOCK_NB)) exit;         // läuft schon
$state = json_decode((string)stream_get_contents($fh), true);
$last = is_array($state) && isset($state['last']) ? (int)$state['last'] : 0;
if (time() - $last < CU_EVERY) { flock($fh, LOCK_UN); fclose($fh); exit; }
$write = function ($result) use ($fh) {
    ftruncate($fh, 0);
    rewind($fh);
    fwrite($fh, json_encode(array('last' => time(), 'result' => $result), JSON_UNESCAPED_SLASHES));
    fflush($fh);
};
$write('checking');
// CU_UPDATE_API nur für die Tests (Umgebungsvariable, nie aus einer Anfrage)
$api = getenv('CU_UPDATE_API') ?: 'https://api.github.com/repos/' . CU_REPO . '/releases/latest';
$write(cu_check($api));
flock($fh, LOCK_UN);
fclose($fh);
