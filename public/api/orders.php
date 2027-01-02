<?php
// Orders from the shop.
//   POST            place an order (prices always come from the database, never from the browser)
//   POST ?verify=1  check a Paystack payment with Paystack itself, then mark the order paid
//   GET ?id=&phone= track an order (the order number and the phone number used must both match)
declare(strict_types=1);
require __DIR__ . '/_lib.php';

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
  limit('track', 30, 600);
  $id = strtoupper(trim((string) ($_GET['id'] ?? '')));
  $phone = preg_replace('/\D/', '', (string) ($_GET['phone'] ?? ''));
  if (!preg_match('/^VTX-\d{6}$/', $id) || strlen($phone) < 7) bad('Enter your order number (like VTX-123456) and the phone number you ordered with.');
  $q = db()->prepare('SELECT * FROM orders WHERE id = ?');
  $q->execute([$id]);
  $o = $q->fetch();
  if (!$o || substr(preg_replace('/\D/', '', $o['phone']), -7) !== substr($phone, -7)) bad("We couldn't find that order. Check the number and the phone you used.", 404);
  out(['order' => order_view($o)]);
}
if ($method !== 'POST') bad('Method not allowed', 405);

if (isset($_GET['verify'])) {
  limit('verify', 30, 600);
  $b = body();
  $q = db()->prepare('SELECT * FROM orders WHERE id = ?');
  $q->execute([str($b, 'id', 20, true)]);
  $o = $q->fetch();
  if (!$o || $o['payment'] !== 'paystack') bad('Order not found.', 404);
  if ($o['status'] !== 'awaiting_payment') out(['order' => order_view($o)]);
  $secret = setting('paystack_secret');
  if (!$secret) bad('Online payment is not set up yet.', 409);
  [$code, $res] = http_json('GET', 'https://api.paystack.co/transaction/verify/' . rawurlencode($o['pay_ref']), ['Authorization: Bearer ' . $secret]);
  $d = $res['data'] ?? [];
  $ok = $code === 200 && ($res['status'] ?? false) === true && ($d['status'] ?? '') === 'success'
    && (int) ($d['amount'] ?? 0) === (int) $o['total_ngn'] * 100 && strtoupper((string) ($d['currency'] ?? '')) === 'NGN'
    && ($d['reference'] ?? '') === $o['pay_ref'];
  if (!$ok) bad("We haven't received this payment yet. If you were charged, send us your order number and we'll check.", 402);
  db()->prepare("UPDATE orders SET status = 'paid', paid_at = datetime('now'), updated_at = datetime('now') WHERE id = ? AND status = 'awaiting_payment'")->execute([$o['id']]);
  $q->execute([$o['id']]);
  out(['order' => order_view($q->fetch())]);
}

// Place an order.
limit('order', 10, 3600);
$b = body();
$c = is_array($b['customer'] ?? null) ? $b['customer'] : [];
$name = str($c, 'name', 100, true);
$email = str($c, 'email', 150, true);
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) bad('Please enter a real email address.');
$phone = str($c, 'phone', 25, true);
if (!preg_match('/^[+\d][\d\s()-]{6,24}$/', $phone)) bad('Please enter a real phone number.');
$address = str($c, 'address', 250, true);
$city = str($c, 'city', 80, true);
$state = str($c, 'state', 80, true);
$country = str($c, 'country', 80, true);
$note = str($b, 'note', 500);
$payment = (string) ($b['payment'] ?? '');
$store = store();
if (!in_array($payment, ['paystack', 'transfer', 'cod'], true) || !$store['payments'][$payment]) bad('Please choose a way to pay.');

$items = is_array($b['items'] ?? null) ? $b['items'] : [];
if (!$items || count($items) > 30) bad('Your cart is empty.');
$get = db()->prepare('SELECT * FROM products WHERE id = ?');
$lines = [];
$subtotal = 0;
foreach ($items as $it) {
  if (!is_array($it)) bad('Your cart has something we could not read. Please add it again.');
  $get->execute([(string) ($it['id'] ?? '')]);
  $p = $get->fetch();
  if (!$p) bad('Something in your cart is no longer sold. Please remove it and try again.', 409);
  if (!$p['in_stock']) bad("{$p['name']} has just sold out. Please remove it and try again.", 409);
  $qty = (int) ($it['qty'] ?? 0);
  if ($qty < 1 || $qty > 20) bad('Quantities go from 1 to 20.');
  $sizes = json_decode($p['sizes'], true) ?: [];
  $colors = json_decode($p['colors'], true) ?: [];
  $size = (string) ($it['size'] ?? '');
  $color = (string) ($it['color'] ?? '');
  if ($sizes && !in_array($size, $sizes, true)) bad("Please choose a size for {$p['name']}.");
  if ($colors && !in_array($color, $colors, true)) bad("Please choose a colour for {$p['name']}.");
  $lines[] = ['id' => $p['id'], 'name' => $p['name'], 'image' => $p['image'], 'size' => $size, 'color' => $color, 'qty' => $qty, 'price' => (int) $p['price_ngn']];
  $subtotal += (int) $p['price_ngn'] * $qty;
}
$delivery = $subtotal >= $store['freeDeliveryOver'] ? 0 : $store['deliveryFee'];
$total = $subtotal + $delivery;

$db = db();
do { $id = 'VTX-' . random_int(100000, 999999); $e = $db->prepare('SELECT 1 FROM orders WHERE id = ?'); $e->execute([$id]); } while ($e->fetchColumn());
$payRef = $payment === 'paystack' ? $id . '-' . bin2hex(random_bytes(4)) : null;
$status = $payment === 'cod' ? 'processing' : 'awaiting_payment';
$db->prepare('INSERT INTO orders (id, name, email, phone, address, city, state, country, note, items, subtotal_ngn, delivery_ngn, total_ngn, payment, pay_ref, status) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)')
  ->execute([$id, $name, $email, $phone, $address, $city, $state, $country, $note, json_encode($lines, JSON_UNESCAPED_UNICODE), $subtotal, $delivery, $total, $payment, $payRef, $status]);

$q = $db->prepare('SELECT * FROM orders WHERE id = ?');
$q->execute([$id]);
$res = ['order' => order_view($q->fetch())];
if ($payment === 'paystack') $res['paystack'] = ['key' => setting('paystack_public'), 'email' => $email, 'amount' => $total * 100, 'reference' => $payRef];
if ($payment === 'transfer') $res['bank'] = ['bankName' => setting('bank_name'), 'accountName' => setting('account_name'), 'accountNumber' => setting('account_number')];
out($res, 201);
