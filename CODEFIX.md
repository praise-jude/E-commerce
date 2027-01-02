## What this is

Vortex, a Nigerian fashion shop (Ankara, Agbada, Kaftan, Streetwear) with a real backend and an Admin Control Center.

- Shop: https://vortex.royalmancloud.com/
- Admin Control Center: https://vortex.royalmancloud.com/admin/ (owner only, password protected)

## How it works

- Front end: React + TypeScript + Tailwind, built with Vite. Two pages: `index.html` (shop) and `admin/index.html` (Admin Control Center).
- Back end: small PHP files in `public/api/` (copied as-is into the build). Data is in SQLite, in a `shop-data/` folder NEXT TO `public_html`, never inside it, so nobody can download it.
  - `products.php`: products and shop settings.
  - `orders.php`: place an order (prices always come from the database), track an order (order number + phone), check a Paystack payment with Paystack before marking it paid.
  - `admin.php`: sign-in, orders, products, photo upload, payment and delivery settings.
- Payments: Paystack (when both keys are set in Admin → Payments & delivery), bank transfer (when bank details are set), pay on delivery (on/off).
- The Paystack secret key is only ever typed into the Admin Control Center. It is never in the code, in git or in chat.

## How to run it

```bash
npm install
npm run dev      # the page only; the PHP API runs on the hosting
npm run build    # type check + build into dist/
```

## Hosting

- Its own Royalman Cloud hosting account hxqqayb (Starter, on the owner's account), website vortex.royalmancloud.com. The shop is the whole website.
- Deploy = build, then put `dist/` into `public_html`, keeping `public_html/uploads` (product photos) and never touching `shop-data/` (next to `public_html`).
- The build is for the top of a website. For a folder instead, build with `VORTEX_BASE=/folder/`; the PHP works out its own address.
- `royalman.json` says where this project deploys; CodeFix uses it.
- First admin: open /admin/ and set a password with the owner's email (allowed once, until the set-up time in `shop-data/config.php` runs out).

## Folders

- `src/`: the shop (App.tsx, components/) and `src/admin/` (Admin Control Center)
- `src/api.ts`: calls to the PHP API
- `public/api/`: the PHP back end
- `admin/index.html`: the admin page

## Rules

- Prices, stock and totals are decided by the server, never by the browser.
- No fake data: no sample customers, orders or payments.
- Keep `shop-data/` and `uploads/` on every deploy.

## Done

- Real orders, tracking, Paystack verification, bank transfer and pay on delivery.
- Admin Control Center: orders (status changes), products (add, edit, photos, sold out, delete), payments and delivery settings, password change.
- Old browser-only admin panel and fake profile removed.
- Tested live on a phone-sized screen; test orders deleted.

## Next

- Owner: open https://vortex.royalmancloud.com/admin/, create the admin password, then add bank details and/or Paystack keys in "Payments & delivery".
