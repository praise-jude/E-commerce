<?php
// GET: the shop's products and its public settings (prices, delivery fee, which ways to pay are switched on).
declare(strict_types=1);
require __DIR__ . '/_lib.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') bad('Method not allowed', 405);
$store = store();
$rows = db()->query('SELECT * FROM products ORDER BY position, created_at DESC')->fetchAll();
out(['products' => array_map(fn ($p) => product_view($p, $store['usdRate']), $rows), 'store' => $store]);
