<?php
// The Admin Control Center's API: <shop>/api/admin.php?a=<action>. Everything except me, login and setup needs the
// admin signed in; every change must carry the X-Vortex header that only the admin page sends.
declare(strict_types=1);
require __DIR__ . '/_lib.php';

$a = (string) ($_GET['a'] ?? '');
$method = $_SERVER['REQUEST_METHOD'];
$db = db();

// Setting up the first admin is only possible while the set-up window in shop-data/config.php is open, and only
// with the owner's email written there. After that, the only way in is the admin's own password.
function setup_open(): bool {
  $c = config();
  $n = (int) db()->query('SELECT count(*) FROM admins')->fetchColumn();
  return $n === 0 && !empty($c['owner_email']) && (int) ($c['setup_until'] ?? 0) > time();
}

switch ("$method $a") {
  case 'GET me':
    $me = current_admin();
    out(['admin' => $me ? ['email' => $me['email']] : null, 'setupOpen' => !$me && setup_open()]);

  case 'POST setup':
    limit('setup', 10, 900);
    $b = body();
    if (!setup_open()) bad('Set-up is closed. Sign in with your admin email and password.', 403);
    $email = strtolower(str($b, 'email', 150, true));
    $pw = (string) ($b['password'] ?? '');
    if (!hash_equals(strtolower((string) config()['owner_email']), $email)) bad("That isn't the owner's email for this shop.", 403);
    if (strlen($pw) < 10) bad('Choose a password of at least 10 characters.');
    $db->prepare('INSERT INTO admins (email, hash) VALUES (?, ?)')->execute([$email, password_hash($pw, PASSWORD_DEFAULT)]);
    start_session(); session_regenerate_id(true);
    $_SESSION['admin'] = (int) $db->lastInsertId(); $_SESSION['at'] = time();
    out(['admin' => ['email' => $email]]);

  case 'POST login':
    limit('login-fail', 8, 900, false);
    $b = body();
    $q = $db->prepare('SELECT * FROM admins WHERE email = ?');
    $q->execute([strtolower(str($b, 'email', 150, true))]);
    $row = $q->fetch();
    if (!$row || !password_verify((string) ($b['password'] ?? ''), $row['hash'])) { record_attempt('login-fail'); bad('Wrong email or password.', 401); }
    if (password_needs_rehash($row['hash'], PASSWORD_DEFAULT)) $db->prepare('UPDATE admins SET hash = ? WHERE id = ?')->execute([password_hash((string) $b['password'], PASSWORD_DEFAULT), $row['id']]);
    start_session(); session_regenerate_id(true);
    $_SESSION['admin'] = (int) $row['id']; $_SESSION['at'] = time();
    out(['admin' => ['email' => $row['email']]]);

  case 'POST logout':
    start_session(); $_SESSION = []; session_destroy();
    out(['ok' => true]);
}

$me = require_admin();

switch ("$method $a") {
  case 'POST password':
    $b = body();
    $q = $db->prepare('SELECT hash FROM admins WHERE id = ?');
    $q->execute([$me['id']]);
    if (!password_verify((string) ($b['current'] ?? ''), (string) $q->fetchColumn())) bad('Your current password is wrong.', 403);
    if (strlen((string) ($b['next'] ?? '')) < 10) bad('Choose a new password of at least 10 characters.');
    $db->prepare('UPDATE admins SET hash = ? WHERE id = ?')->execute([password_hash((string) $b['next'], PASSWORD_DEFAULT), $me['id']]);
    session_regenerate_id(true);
    out(['ok' => true]);

  case 'GET orders':
    $rows = $db->query('SELECT * FROM orders ORDER BY created_at DESC LIMIT 1000')->fetchAll();
    out(['orders' => array_map(fn ($o) => order_view($o, true), $rows)]);

  case 'POST order-status':
    $b = body();
    $status = (string) ($b['status'] ?? '');
    if (!in_array($status, STATUSES, true)) bad('Unknown status.');
    $id = str($b, 'id', 20, true);
    $u = $db->prepare("UPDATE orders SET status = ?, updated_at = datetime('now'), paid_at = CASE WHEN ? = 'paid' AND paid_at IS NULL THEN datetime('now') ELSE paid_at END WHERE id = ?");
    $u->execute([$status, $status, $id]);
    if (!$u->rowCount()) bad('Order not found.', 404);
    $q = $db->prepare('SELECT * FROM orders WHERE id = ?'); $q->execute([$id]);
    out(['order' => order_view($q->fetch(), true)]);

  case 'GET products':
    $rate = store()['usdRate'];
    out(['products' => array_map(fn ($p) => product_view($p, $rate), $db->query('SELECT * FROM products ORDER BY position, created_at DESC')->fetchAll())]);

  case 'POST product-save':
    $b = body();
    $name = str($b, 'name', 120, true);
    $price = (int) ($b['priceNGN'] ?? 0);
    if ($price < 1 || $price > 100_000_000) bad('Enter the price in naira.');
    $was = isset($b['originalPrice']) && $b['originalPrice'] !== '' && $b['originalPrice'] !== null ? (int) $b['originalPrice'] : null;
    if ($was !== null && $was <= $price) bad('The old price must be higher than the new price (or leave it empty).');
    $category = (string) ($b['category'] ?? '');
    if (!in_array($category, CATEGORIES, true)) bad('Choose a category.');
    $image = str($b, 'image', 500, true);
    if (!preg_match('#^(https://[^\s"<>]+|' . preg_quote(base_path(), '#') . '/uploads/[a-f0-9]{24}\.(jpg|png|webp))$#', $image)) bad('Upload a photo, or paste a link that starts with https://');
    $list = function (string $k) use ($b): array {
      $v = is_array($b[$k] ?? null) ? $b[$k] : explode(',', (string) ($b[$k] ?? ''));
      $v = array_values(array_unique(array_filter(array_map(fn ($x) => mb_substr(trim((string) $x), 0, 40), $v), fn ($x) => $x !== '')));
      return array_slice($v, 0, 20);
    };
    $vals = [$name, $price, $was, $image, $category, str($b, 'description', 2000), json_encode($list('sizes'), JSON_UNESCAPED_UNICODE), json_encode($list('colors'), JSON_UNESCAPED_UNICODE), !empty($b['inStock']) ? 1 : 0];
    $id = (string) ($b['id'] ?? '');
    if ($id !== '') {
      $u = $db->prepare('UPDATE products SET name = ?, price_ngn = ?, original_price_ngn = ?, image = ?, category = ?, description = ?, sizes = ?, colors = ?, in_stock = ? WHERE id = ?');
      $u->execute([...$vals, $id]);
      if (!$u->rowCount()) { $e = $db->prepare('SELECT 1 FROM products WHERE id = ?'); $e->execute([$id]); if (!$e->fetchColumn()) bad('Product not found.', 404); }
    } else {
      $id = 'p-' . bin2hex(random_bytes(5));
      $pos = (int) $db->query('SELECT coalesce(min(position), 0) - 1 FROM products')->fetchColumn();
      $db->prepare('INSERT INTO products (name, price_ngn, original_price_ngn, image, category, description, sizes, colors, in_stock, id, position) VALUES (?,?,?,?,?,?,?,?,?,?,?)')->execute([...$vals, $id, $pos]);
    }
    $q = $db->prepare('SELECT * FROM products WHERE id = ?'); $q->execute([$id]);
    out(['product' => product_view($q->fetch(), store()['usdRate'])]);

  case 'POST product-delete':
    $b = body();
    $d = $db->prepare('DELETE FROM products WHERE id = ?');
    $d->execute([str($b, 'id', 40, true)]);
    if (!$d->rowCount()) bad('Product not found.', 404);
    out(['ok' => true]);

  case 'POST upload':
    $f = $_FILES['image'] ?? null;
    if (!$f || ($f['error'] ?? 1) !== UPLOAD_ERR_OK) bad('Choose a photo to upload.');
    if ($f['size'] > 5 * 1024 * 1024) bad('That photo is over 5 MB. Please use a smaller one.');
    $info = @getimagesize($f['tmp_name']);
    $ext = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp'][$info['mime'] ?? ''] ?? null;
    if (!$ext) bad('Upload a JPG, PNG or WebP photo.');
    $dir = dirname(__DIR__) . '/uploads';
    if (!is_dir($dir)) mkdir($dir, 0755, true);
    $name = bin2hex(random_bytes(12)) . '.' . $ext;
    if (!move_uploaded_file($f['tmp_name'], "$dir/$name")) bad('The photo could not be saved. Please try again.', 500);
    chmod("$dir/$name", 0644);
    out(['url' => base_path() . "/uploads/$name"]);

  case 'GET settings':
    out(['settings' => [
      'usdRate' => (int) setting('usd_rate', '1500'), 'deliveryFee' => (int) setting('delivery_fee', '2500'), 'freeDeliveryOver' => (int) setting('free_delivery_over', '50000'),
      'whatsapp' => setting('whatsapp', ''), 'codEnabled' => setting('cod_enabled', '1') === '1',
      'bankName' => setting('bank_name', ''), 'accountName' => setting('account_name', ''), 'accountNumber' => setting('account_number', ''),
      'paystackPublic' => setting('paystack_public', ''), 'paystackSecretSet' => (bool) setting('paystack_secret'),
    ]]);

  case 'POST settings':
    $b = body();
    $num = function (string $k, int $min, int $max) use ($b): ?string {
      if (!array_key_exists($k, $b)) return null;
      $v = (int) $b[$k];
      if ($v < $min || $v > $max) bad("$k must be between $min and $max.");
      return (string) $v;
    };
    foreach (['usd_rate' => ['usdRate', 1, 100000], 'delivery_fee' => ['deliveryFee', 0, 1000000], 'free_delivery_over' => ['freeDeliveryOver', 0, 100000000]] as $key => [$k, $min, $max]) {
      $v = $num($k, $min, $max); if ($v !== null) set_setting($key, $v);
    }
    if (array_key_exists('codEnabled', $b)) set_setting('cod_enabled', !empty($b['codEnabled']) ? '1' : '0');
    foreach (['whatsapp' => ['whatsapp', 25], 'bank_name' => ['bankName', 80], 'account_name' => ['accountName', 120], 'account_number' => ['accountNumber', 20]] as $key => [$k, $max]) {
      if (array_key_exists($k, $b)) set_setting($key, str($b, $k, $max));
    }
    if (array_key_exists('paystackPublic', $b)) {
      $pk = str($b, 'paystackPublic', 120);
      if ($pk !== '' && !preg_match('/^pk_(test|live)_[A-Za-z0-9]+$/', $pk)) bad('The Paystack public key starts with pk_live_ or pk_test_.');
      set_setting('paystack_public', $pk);
    }
    if (!empty($b['removePaystackSecret'])) set_setting('paystack_secret', null);
    elseif (($sk = str($b, 'paystackSecret', 120)) !== '') {
      if (!preg_match('/^sk_(test|live)_[A-Za-z0-9]+$/', $sk)) bad('The Paystack secret key starts with sk_live_ or sk_test_.');
      set_setting('paystack_secret', $sk);
    }
    out(['ok' => true]);
}

bad('Unknown action.', 404);
