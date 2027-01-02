<?php
// Vortex shop API: small JSON endpoints over a SQLite database kept OUTSIDE the public folder
// (sites/<domain>/shop-data/shop.sqlite, next to public_html), so nobody can download it. Works at the top of a
// website (/api/...) or in a folder of one (/shop/api/...).
declare(strict_types=1);
if (realpath((string) ($_SERVER['SCRIPT_FILENAME'] ?? '')) === __FILE__) { http_response_code(404); exit; }

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

const STATUSES = ['awaiting_payment', 'paid', 'processing', 'shipped', 'delivered', 'cancelled'];
const CATEGORIES = ['Ankara', 'Agbada', 'Kaftan', 'Streetwear'];

// The website's folder that holds public_html: shop-data lives there, beside it.
function data_dir(): string {
  $d = getenv('VORTEX_DATA') ?: '';
  if ($d === '') {
    $p = __DIR__;
    while ($p !== dirname($p) && basename($p) !== 'public_html') $p = dirname($p);
    $d = (basename($p) === 'public_html' ? dirname($p) : dirname(__DIR__, 2)) . '/shop-data';
  }
  if (!is_dir($d)) mkdir($d, 0750, true);
  return $d;
}

function config(): array {
  static $c = null;
  if ($c === null) { $f = data_dir() . '/config.php'; $c = is_file($f) ? (array) require $f : []; }
  return $c;
}

function out($data, int $code = 200): never {
  http_response_code($code);
  echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
  exit;
}
function bad(string $message, int $code = 400): never { out(['error' => $message], $code); }

set_exception_handler(function (Throwable $e) {
  error_log('vortex api: ' . $e->getMessage() . ' @ ' . $e->getFile() . ':' . $e->getLine());
  bad('Something went wrong on our side. Please try again.', 500);
});

function body(): array {
  $raw = file_get_contents('php://input', false, null, 0, 1_000_000) ?: '';
  $j = json_decode($raw, true);
  return is_array($j) ? $j : [];
}

function str(array $a, string $k, int $max, bool $required = false): string {
  $v = trim((string) ($a[$k] ?? ''));
  $v = preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/u', '', $v) ?? '';
  if ($required && $v === '') bad("Please fill in: $k");
  if (mb_strlen($v) > $max) bad("$k is too long (at most $max characters)");
  return $v;
}

function db(): PDO {
  static $pdo = null;
  if ($pdo) return $pdo;
  $pdo = new PDO('sqlite:' . data_dir() . '/shop.sqlite', null, null, [
    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
  ]);
  $pdo->exec('PRAGMA journal_mode = WAL; PRAGMA busy_timeout = 5000;');
  migrate($pdo);
  return $pdo;
}

function migrate(PDO $db): void {
  $db->exec(<<<SQL
    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY, name TEXT NOT NULL, price_ngn INTEGER NOT NULL, original_price_ngn INTEGER,
      image TEXT NOT NULL, category TEXT NOT NULL, description TEXT NOT NULL DEFAULT '',
      sizes TEXT NOT NULL DEFAULT '[]', colors TEXT NOT NULL DEFAULT '[]', in_stock INTEGER NOT NULL DEFAULT 1,
      rating REAL, reviews INTEGER, position INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL DEFAULT (datetime('now')));
    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY, created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT,
      name TEXT NOT NULL, email TEXT NOT NULL, phone TEXT NOT NULL, address TEXT NOT NULL, city TEXT NOT NULL,
      state TEXT NOT NULL, country TEXT NOT NULL, note TEXT NOT NULL DEFAULT '', items TEXT NOT NULL,
      subtotal_ngn INTEGER NOT NULL, delivery_ngn INTEGER NOT NULL, total_ngn INTEGER NOT NULL,
      payment TEXT NOT NULL, pay_ref TEXT, paid_at TEXT, status TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS admins (id INTEGER PRIMARY KEY, email TEXT NOT NULL UNIQUE, hash TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT (datetime('now')));
    CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS attempts (ip TEXT NOT NULL, kind TEXT NOT NULL, at INTEGER NOT NULL);
    CREATE INDEX IF NOT EXISTS attempts_at ON attempts (kind, ip, at);
    SQL);
  if ((int) $db->query('SELECT count(*) FROM products')->fetchColumn() === 0 && !setting('seeded')) {
    $ins = $db->prepare('INSERT INTO products (id, name, price_ngn, original_price_ngn, image, category, description, sizes, colors, in_stock, rating, reviews, position) VALUES (?,?,?,?,?,?,?,?,?,1,?,?,?)');
    foreach ((require __DIR__ . '/_seed.php') as $i => $p) {
      $ins->execute([$p['id'], $p['name'], $p['price'], $p['was'] ?? null, $p['image'], $p['category'], $p['description'], json_encode($p['sizes']), json_encode($p['colors']), $p['rating'], $p['reviews'], $i]);
    }
    set_setting('seeded', '1');
  }
}

function setting(string $key, ?string $default = null): ?string {
  $q = db()->prepare('SELECT value FROM settings WHERE key = ?');
  $q->execute([$key]);
  $v = $q->fetchColumn();
  return $v === false ? $default : (string) $v;
}
function set_setting(string $key, ?string $value): void {
  if ($value === null) { db()->prepare('DELETE FROM settings WHERE key = ?')->execute([$key]); return; }
  db()->prepare('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT (key) DO UPDATE SET value = excluded.value')->execute([$key, $value]);
}

// The shop's own numbers, with sensible defaults until the admin changes them.
function store(): array {
  return [
    'usdRate' => (int) setting('usd_rate', '1500'),
    'deliveryFee' => (int) setting('delivery_fee', '2500'),
    'freeDeliveryOver' => (int) setting('free_delivery_over', '50000'),
    'whatsapp' => setting('whatsapp', ''),
    'payments' => [
      'paystack' => (bool) (setting('paystack_public') && setting('paystack_secret')),
      'transfer' => (bool) (setting('bank_name') && setting('account_number') && setting('account_name')),
      'cod' => setting('cod_enabled', '1') === '1',
    ],
  ];
}

function product_view(array $p, int $rate): array {
  return [
    'id' => $p['id'], 'name' => $p['name'], 'price' => (int) $p['price_ngn'], 'priceNGN' => (int) $p['price_ngn'],
    'priceUSD' => round($p['price_ngn'] / max(1, $rate), 2), 'originalPrice' => $p['original_price_ngn'] !== null ? (int) $p['original_price_ngn'] : null,
    'image' => $p['image'], 'category' => $p['category'], 'description' => $p['description'],
    'sizes' => json_decode($p['sizes'], true) ?: [], 'colors' => json_decode($p['colors'], true) ?: [],
    'inStock' => (bool) $p['in_stock'], 'rating' => $p['rating'] !== null ? (float) $p['rating'] : null, 'reviewsCount' => $p['reviews'] !== null ? (int) $p['reviews'] : null,
  ];
}

function order_view(array $o, bool $full = false): array {
  $v = [
    'id' => $o['id'], 'createdAt' => $o['created_at'], 'status' => $o['status'], 'payment' => $o['payment'],
    'items' => json_decode($o['items'], true) ?: [], 'subtotal' => (int) $o['subtotal_ngn'], 'delivery' => (int) $o['delivery_ngn'],
    'total' => (int) $o['total_ngn'], 'paidAt' => $o['paid_at'], 'city' => $o['city'], 'name' => $o['name'],
  ];
  if ($full) $v += ['email' => $o['email'], 'phone' => $o['phone'], 'address' => $o['address'], 'state' => $o['state'], 'country' => $o['country'], 'note' => $o['note'], 'payRef' => $o['pay_ref'], 'updatedAt' => $o['updated_at']];
  return $v;
}

function client_ip(): string {
  $ip = $_SERVER['HTTP_CF_CONNECTING_IP'] ?? explode(',', $_SERVER['HTTP_X_FORWARDED_FOR'] ?? '')[0] ?? '';
  $ip = trim((string) $ip);
  return $ip !== '' ? substr($ip, 0, 64) : (string) ($_SERVER['REMOTE_ADDR'] ?? '?');
}

// At most $max of $kind per IP in $seconds (failed sign-ins, orders). $record=false only checks.
function limit(string $kind, int $max, int $seconds, bool $record = true): void {
  $db = db(); $now = time(); $ip = client_ip();
  $db->prepare('DELETE FROM attempts WHERE at < ?')->execute([$now - 86400]);
  $q = $db->prepare('SELECT count(*) FROM attempts WHERE kind = ? AND ip = ? AND at > ?');
  $q->execute([$kind, $ip, $now - $seconds]);
  if ((int) $q->fetchColumn() >= $max) bad('Too many tries. Please wait a few minutes and try again.', 429);
  if ($record) $db->prepare('INSERT INTO attempts (ip, kind, at) VALUES (?, ?, ?)')->execute([$ip, $kind, $now]);
}
function record_attempt(string $kind): void { db()->prepare('INSERT INTO attempts (ip, kind, at) VALUES (?, ?, ?)')->execute([client_ip(), $kind, time()]); }

// Where the shop is on its website: '' at the top, '/shop' in a folder (from this request's own path).
function base_path(): string {
  $b = rtrim(str_replace('\\', '/', dirname(dirname((string) ($_SERVER['SCRIPT_NAME'] ?? '/api/x.php')))), '/');
  return preg_match('#^(/[A-Za-z0-9._-]+)*$#', $b) ? $b : '';
}

function start_session(): void {
  if (session_status() === PHP_SESSION_ACTIVE) return;
  ini_set('session.gc_maxlifetime', '28800');
  ini_set('session.use_strict_mode', '1');
  session_name('vtx_admin');
  session_set_cookie_params(['lifetime' => 0, 'path' => base_path() . '/', 'secure' => true, 'httponly' => true, 'samesite' => 'Strict']);
  session_start();
}

function current_admin(): ?array {
  start_session();
  $id = $_SESSION['admin'] ?? null;
  if (!$id) return null;
  if (($_SESSION['at'] ?? 0) < time() - 28800) { $_SESSION = []; return null; }
  $_SESSION['at'] = time();
  $q = db()->prepare('SELECT id, email FROM admins WHERE id = ?');
  $q->execute([$id]);
  return $q->fetch() ?: null;
}

// Every change made by the admin must come from the admin page itself: a custom header another website can't send.
function require_admin(): array {
  $a = current_admin();
  if (!$a) bad('Please sign in to the Admin Control Center.', 401);
  if ($_SERVER['REQUEST_METHOD'] !== 'GET' && ($_SERVER['HTTP_X_VORTEX'] ?? '') !== '1') bad('This request must come from the Admin Control Center.', 403);
  return $a;
}

function http_json(string $method, string $url, array $headers): array {
  $ch = curl_init($url);
  curl_setopt_array($ch, [CURLOPT_CUSTOMREQUEST => $method, CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 20, CURLOPT_HTTPHEADER => $headers]);
  $res = curl_exec($ch);
  $code = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
  curl_close($ch);
  return [$code, is_string($res) ? (json_decode($res, true) ?: []) : []];
}
