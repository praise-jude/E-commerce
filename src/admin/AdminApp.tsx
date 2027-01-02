import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { api } from '../api';
import { CATEGORIES, Order, OrderStatus, PAYMENT_LABEL, Product, STATUS_LABEL, STATUS_STYLE, naira } from '../types';

type Me = { admin: { email: string } | null; setupOpen: boolean };
type Tab = 'orders' | 'products' | 'settings' | 'account';

const input = 'w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-100';
const primary = 'rounded-lg bg-emerald-700 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-800 disabled:opacity-60';
const secondary = 'rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-bold text-gray-800 hover:bg-gray-50 disabled:opacity-60';
const when = (s: string) => new Date(s.replace(' ', 'T') + 'Z').toLocaleString('en-NG', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="block text-sm">
      <span className="mb-1 block font-semibold text-gray-700">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-gray-500">{hint}</span>}
    </label>
  );
}

function Notice({ error, ok }: { error?: string; ok?: string }) {
  if (error) return <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>;
  if (ok) return <p role="status" className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800">{ok}</p>;
  return null;
}

/* ---------- Sign in / first-time set-up ---------- */

function SignIn({ setupOpen, onIn }: { setupOpen: boolean; onIn: (email: string) => void }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [again, setAgain] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (setupOpen && password !== again) return setError('The two passwords are different.');
    setBusy(true);
    try {
      const r = await api<{ admin: { email: string } }>(`admin.php?a=${setupOpen ? 'setup' : 'login'}`, { json: { email, password } });
      onIn(r.admin.email);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <form onSubmit={submit} className="w-full max-w-sm space-y-4 rounded-2xl bg-white p-8 shadow-lg">
        <div>
          <p className="text-2xl font-black text-emerald-700">VORTEX</p>
          <h1 className="mt-1 text-lg font-bold">{setupOpen ? 'Set up the Admin Control Center' : 'Admin Control Center'}</h1>
          <p className="mt-1 text-sm text-gray-500">{setupOpen ? "Use the shop owner's email and choose a password (10 characters or more)." : 'Sign in to manage orders, products and payments.'}</p>
        </div>
        <Field label="Email"><input className={input} type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} /></Field>
        <Field label="Password"><input className={input} type="password" autoComplete={setupOpen ? 'new-password' : 'current-password'} required minLength={setupOpen ? 10 : 1} value={password} onChange={(e) => setPassword(e.target.value)} /></Field>
        {setupOpen && <Field label="Password again"><input className={input} type="password" autoComplete="new-password" required value={again} onChange={(e) => setAgain(e.target.value)} /></Field>}
        <Notice error={error} />
        <button className={`${primary} w-full py-2.5`} disabled={busy}>{busy ? 'One moment…' : setupOpen ? 'Create admin account' : 'Sign in'}</button>
        <a href={import.meta.env.BASE_URL} className="block text-center text-sm text-gray-500 underline">Back to the shop</a>
      </form>
    </div>
  );
}

/* ---------- Orders ---------- */

function Orders() {
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [filter, setFilter] = useState<OrderStatus | 'all'>('all');
  const [q, setQ] = useState('');
  const [open, setOpen] = useState<string | null>(null);
  const [error, setError] = useState('');

  const refresh = useCallback(() => {
    api<{ orders: Order[] }>('admin.php?a=orders').then((r) => setOrders(r.orders)).catch((e) => setError(e.message));
  }, []);
  useEffect(refresh, [refresh]);

  const setStatus = async (id: string, status: OrderStatus) => {
    setError('');
    try {
      const r = await api<{ order: Order }>('admin.php?a=order-status', { json: { id, status } });
      setOrders((o) => o && o.map((x) => (x.id === id ? r.order : x)));
    } catch (e) {
      setError((e as Error).message);
    }
  };

  const stats = useMemo(() => {
    const all = orders ?? [];
    const today = new Date().toISOString().slice(0, 10);
    const counted = all.filter((o) => o.status !== 'cancelled' && o.status !== 'awaiting_payment');
    return [
      { label: 'Need action', value: String(all.filter((o) => ['awaiting_payment', 'paid', 'processing'].includes(o.status)).length) },
      { label: 'Orders today', value: String(all.filter((o) => o.createdAt.startsWith(today)).length) },
      { label: 'Sales (paid, sent or pay on delivery)', value: naira(counted.reduce((s, o) => s + o.total, 0)) },
      { label: 'All orders', value: String(all.length) },
    ];
  }, [orders]);

  const shown = (orders ?? []).filter((o) => (filter === 'all' || o.status === filter) && (!q || `${o.id} ${o.name} ${o.phone} ${o.email}`.toLowerCase().includes(q.toLowerCase())));

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-xl bg-white p-4 shadow-sm">
            <p className="text-2xl font-black">{orders ? s.value : '…'}</p>
            <p className="text-xs text-gray-500">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <select aria-label="Show orders" className={`${input} w-auto`} value={filter} onChange={(e) => setFilter(e.target.value as OrderStatus | 'all')}>
          <option value="all">All orders</option>
          {(Object.keys(STATUS_LABEL) as OrderStatus[]).map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
        </select>
        <input aria-label="Search orders" placeholder="Search by order number, name or phone" className={`${input} max-w-xs`} value={q} onChange={(e) => setQ(e.target.value)} />
        <button className={secondary} onClick={refresh}>Refresh</button>
      </div>
      <Notice error={error} />

      {orders && shown.length === 0 && <p className="rounded-xl bg-white p-8 text-center text-gray-500">{orders.length ? 'No orders match.' : 'No orders yet. They show up here as soon as a customer checks out.'}</p>}

      <div className="space-y-3">
        {shown.map((o) => (
          <div key={o.id} className="rounded-xl bg-white shadow-sm">
            <button onClick={() => setOpen(open === o.id ? null : o.id)} aria-expanded={open === o.id} className="flex w-full flex-wrap items-center gap-x-4 gap-y-1 p-4 text-left">
              <span className="font-bold">{o.id}</span>
              <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${STATUS_STYLE[o.status]}`}>{STATUS_LABEL[o.status]}</span>
              <span className="text-sm text-gray-600">{o.name}, {o.city}</span>
              <span className="text-sm text-gray-500">{when(o.createdAt)}</span>
              <span className="ml-auto font-black">{naira(o.total)}</span>
            </button>
            {open === o.id && (
              <div className="grid gap-4 border-t p-4 text-sm md:grid-cols-2">
                <div className="space-y-1">
                  <p><b>{o.name}</b></p>
                  <p><a className="text-emerald-700 underline" href={`tel:${o.phone}`}>{o.phone}</a> · <a className="text-emerald-700 underline" href={`mailto:${o.email}`}>{o.email}</a></p>
                  <p>{o.address}, {o.city}, {o.state}, {o.country}</p>
                  {o.note && <p className="rounded bg-amber-50 p-2">Note: {o.note}</p>}
                  <p className="pt-2 text-gray-600">Payment: {PAYMENT_LABEL[o.payment]}{o.paidAt ? `, paid ${when(o.paidAt)}` : ''}</p>
                  {o.payRef && <p className="text-gray-500">Paystack reference: {o.payRef}</p>}
                </div>
                <div>
                  <ul className="space-y-1">
                    {o.items.map((i, n) => (
                      <li key={n} className="flex justify-between gap-3">
                        <span>{i.qty} × {i.name}{[i.size, i.color].filter(Boolean).length ? ` (${[i.size, i.color].filter(Boolean).join(', ')})` : ''}</span>
                        <span>{naira(i.qty * i.price)}</span>
                      </li>
                    ))}
                    <li className="flex justify-between border-t pt-1 text-gray-600"><span>Delivery</span><span>{o.delivery ? naira(o.delivery) : 'Free'}</span></li>
                    <li className="flex justify-between font-black"><span>Total</span><span>{naira(o.total)}</span></li>
                  </ul>
                  <label className="mt-4 block">
                    <span className="mb-1 block font-semibold">Status</span>
                    <select className={input} value={o.status} onChange={(e) => setStatus(o.id, e.target.value as OrderStatus)}>
                      {(Object.keys(STATUS_LABEL) as OrderStatus[]).map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
                    </select>
                  </label>
                  {o.payment === 'transfer' && o.status === 'awaiting_payment' && (
                    <p className="mt-2 text-xs text-gray-500">When the transfer with narration {o.id} reaches your account, set this to Paid.</p>
                  )}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------- Products ---------- */

type Draft = { id?: string; name: string; priceNGN: string; originalPrice: string; category: string; image: string; description: string; sizes: string; colors: string; inStock: boolean };
const blank: Draft = { name: '', priceNGN: '', originalPrice: '', category: CATEGORIES[0], image: '', description: '', sizes: 'S, M, L, XL', colors: '', inStock: true };

function ProductForm({ draft, onDone, onCancel }: { draft: Draft; onDone: () => void; onCancel: () => void }) {
  const [d, setD] = useState(draft);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const set = (k: keyof Draft) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setD({ ...d, [k]: e.target.value });

  const upload = async (file: File) => {
    setError('');
    setBusy(true);
    const form = new FormData();
    form.append('image', file);
    try {
      const r = await api<{ url: string }>('admin.php?a=upload', { method: 'POST', body: form });
      setD((x) => ({ ...x, image: r.url }));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await api('admin.php?a=product-save', {
        json: { ...d, priceNGN: Number(d.priceNGN), originalPrice: d.originalPrice ? Number(d.originalPrice) : null, sizes: d.sizes.split(','), colors: d.colors.split(',') },
      });
      onDone();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4 rounded-xl bg-white p-5 shadow-sm">
      <h2 className="text-lg font-bold">{d.id ? `Edit ${draft.name}` : 'Add a product'}</h2>
      <div className="grid gap-4 md:grid-cols-[180px,1fr]">
        <div>
          <div className="aspect-[4/5] overflow-hidden rounded-lg bg-gray-100">
            {d.image ? <img src={d.image} alt="" className="h-full w-full object-cover" /> : <p className="p-4 text-center text-xs text-gray-500">No photo yet</p>}
          </div>
          <label className={`${secondary} mt-2 block cursor-pointer text-center`}>
            {busy ? 'Uploading…' : 'Upload photo'}
            <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
          </label>
          <p className="mt-1 text-xs text-gray-500">JPG, PNG or WebP, up to 5 MB. Upright photos look best.</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="sm:col-span-2"><Field label="Name"><input className={input} required maxLength={120} value={d.name} onChange={set('name')} /></Field></div>
          <Field label="Price (₦)"><input className={input} required type="number" min={1} value={d.priceNGN} onChange={set('priceNGN')} /></Field>
          <Field label="Old price (₦)" hint="Only for a sale. Shows crossed out."><input className={input} type="number" min={1} value={d.originalPrice} onChange={set('originalPrice')} /></Field>
          <Field label="Category">
            <select className={input} value={d.category} onChange={set('category')}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
          </Field>
          <label className="flex items-center gap-2 self-end pb-2 text-sm font-semibold">
            <input type="checkbox" className="h-4 w-4 accent-emerald-700" checked={d.inStock} onChange={(e) => setD({ ...d, inStock: e.target.checked })} />
            In stock
          </label>
          <div className="sm:col-span-2"><Field label="Photo link" hint="Filled in when you upload. You can also paste an https:// link."><input className={input} required value={d.image} onChange={set('image')} /></Field></div>
          <Field label="Sizes" hint="Separate with commas. Empty = one size."><input className={input} value={d.sizes} onChange={set('sizes')} /></Field>
          <Field label="Colours" hint="Separate with commas. Empty = as shown."><input className={input} value={d.colors} onChange={set('colors')} /></Field>
          <div className="sm:col-span-2"><Field label="Description"><textarea className={input} rows={3} maxLength={2000} value={d.description} onChange={set('description')} /></Field></div>
        </div>
      </div>
      <Notice error={error} />
      <div className="flex gap-2">
        <button className={primary} disabled={busy}>{d.id ? 'Save changes' : 'Add product'}</button>
        <button type="button" className={secondary} onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}

function Products() {
  const [products, setProducts] = useState<Product[] | null>(null);
  const [editing, setEditing] = useState<Draft | null>(null);
  const [error, setError] = useState('');
  const [ok, setOk] = useState('');

  const refresh = useCallback(() => {
    api<{ products: Product[] }>('admin.php?a=products').then((r) => setProducts(r.products)).catch((e) => setError(e.message));
  }, []);
  useEffect(refresh, [refresh]);

  const remove = async (p: Product) => {
    if (!confirm(`Delete "${p.name}" from the shop? Orders already placed keep their details.`)) return;
    setError('');
    try {
      await api('admin.php?a=product-delete', { json: { id: p.id } });
      setOk(`${p.name} deleted.`);
      refresh();
    } catch (e) {
      setError((e as Error).message);
    }
  };
  const toggleStock = async (p: Product) => {
    try {
      await api('admin.php?a=product-save', { json: { ...p, inStock: !p.inStock } });
      refresh();
    } catch (e) {
      setError((e as Error).message);
    }
  };

  if (editing) return <ProductForm draft={editing} onCancel={() => setEditing(null)} onDone={() => { setOk(editing.id ? 'Changes saved.' : 'Product added to the shop.'); setEditing(null); refresh(); }} />;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-600">{products ? `${products.length} products in the shop` : 'Loading…'}</p>
        <button className={primary} onClick={() => { setOk(''); setEditing(blank); }}>Add product</button>
      </div>
      <Notice error={error} ok={ok} />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {(products ?? []).map((p) => (
          <div key={p.id} className="flex gap-3 rounded-xl bg-white p-3 shadow-sm">
            <img src={p.image} alt="" className="h-24 w-20 shrink-0 rounded-lg object-cover" />
            <div className="min-w-0 flex-1">
              <p className="truncate font-bold">{p.name}</p>
              <p className="text-sm">{naira(p.priceNGN)}{p.originalPrice ? <span className="ml-1 text-gray-400 line-through">{naira(p.originalPrice)}</span> : null}</p>
              <p className="text-xs text-gray-500">{p.category}</p>
              <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs font-bold">
                <button className="text-emerald-700 underline" onClick={() => { setOk(''); setEditing({ id: p.id, name: p.name, priceNGN: String(p.priceNGN), originalPrice: p.originalPrice ? String(p.originalPrice) : '', category: p.category, image: p.image, description: p.description, sizes: p.sizes.join(', '), colors: p.colors.join(', '), inStock: p.inStock }); }}>Edit</button>
                <button className={p.inStock ? 'text-gray-700 underline' : 'text-amber-700 underline'} onClick={() => toggleStock(p)}>{p.inStock ? 'Mark sold out' : 'Sold out: put back in stock'}</button>
                <button className="text-red-700 underline" onClick={() => remove(p)}>Delete</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------- Settings ---------- */

type Settings = { usdRate: number; deliveryFee: number; freeDeliveryOver: number; whatsapp: string; codEnabled: boolean; bankName: string; accountName: string; accountNumber: string; paystackPublic: string; paystackSecretSet: boolean };

function SettingsTab() {
  const [s, setS] = useState<Settings | null>(null);
  const [secret, setSecret] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [ok, setOk] = useState('');

  const refresh = () => api<{ settings: Settings }>('admin.php?a=settings').then((r) => setS(r.settings)).catch((e) => setError(e.message));
  useEffect(() => { refresh(); }, []);
  if (!s) return <Notice error={error} ok={error ? '' : 'Loading…'} />;

  const num = (k: keyof Settings) => (e: React.ChangeEvent<HTMLInputElement>) => setS({ ...s, [k]: Number(e.target.value) });
  const txt = (k: keyof Settings) => (e: React.ChangeEvent<HTMLInputElement>) => setS({ ...s, [k]: e.target.value });

  const saveAll = async (extra: Record<string, unknown> = {}) => {
    setBusy(true);
    setError('');
    setOk('');
    try {
      const { paystackSecretSet: _, ...rest } = s;
      await api('admin.php?a=settings', { json: { ...rest, ...(secret ? { paystackSecret: secret } : {}), ...extra } });
      setSecret('');
      setOk('Settings saved. The shop uses them straight away.');
      refresh();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const section = 'space-y-3 rounded-xl bg-white p-5 shadow-sm';
  return (
    <form onSubmit={(e) => { e.preventDefault(); saveAll(); }} className="space-y-4">
      <div className={section}>
        <h2 className="font-bold">Prices and delivery</h2>
        <div className="grid gap-3 sm:grid-cols-3">
          <Field label="Delivery fee (₦)"><input className={input} type="number" min={0} value={s.deliveryFee} onChange={num('deliveryFee')} /></Field>
          <Field label="Free delivery from (₦)" hint="0 = always free"><input className={input} type="number" min={0} value={s.freeDeliveryOver} onChange={num('freeDeliveryOver')} /></Field>
          <Field label="Naira per US dollar" hint="For the $ prices customers can switch to"><input className={input} type="number" min={1} value={s.usdRate} onChange={num('usdRate')} /></Field>
          <Field label="WhatsApp number" hint="Shown in the shop footer, e.g. 2348012345678"><input className={input} value={s.whatsapp} onChange={txt('whatsapp')} /></Field>
        </div>
      </div>

      <div className={section}>
        <h2 className="font-bold">Pay on delivery</h2>
        <label className="flex items-center gap-2 text-sm font-semibold">
          <input type="checkbox" className="h-4 w-4 accent-emerald-700" checked={s.codEnabled} onChange={(e) => setS({ ...s, codEnabled: e.target.checked })} />
          Let customers pay when the order arrives
        </label>
      </div>

      <div className={section}>
        <h2 className="font-bold">Bank transfer</h2>
        <p className="text-sm text-gray-500">Fill in all three to offer bank transfer at checkout. You mark each transfer order as Paid once the money arrives.</p>
        <div className="grid gap-3 sm:grid-cols-3">
          <Field label="Bank"><input className={input} value={s.bankName} onChange={txt('bankName')} /></Field>
          <Field label="Account number"><input className={input} inputMode="numeric" value={s.accountNumber} onChange={txt('accountNumber')} /></Field>
          <Field label="Account name"><input className={input} value={s.accountName} onChange={txt('accountName')} /></Field>
        </div>
      </div>

      <div className={section}>
        <h2 className="font-bold">Paystack (cards and bank apps)</h2>
        <p className="text-sm text-gray-500">From your Paystack dashboard: Settings → API Keys &amp; Webhooks. Both keys are needed. Payments are checked with Paystack before an order is marked Paid.</p>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Public key" hint="Starts with pk_live_ (or pk_test_ for testing)"><input className={input} value={s.paystackPublic} onChange={txt('paystackPublic')} autoComplete="off" /></Field>
          <Field label="Secret key" hint={s.paystackSecretSet ? 'Saved. It is never shown again. Type a new one only to replace it.' : 'Starts with sk_live_. Kept on the server only.'}>
            <input className={input} type="password" value={secret} onChange={(e) => setSecret(e.target.value)} autoComplete="new-password" placeholder={s.paystackSecretSet ? '•••••••• saved' : ''} />
          </Field>
        </div>
        {s.paystackSecretSet && <button type="button" className="text-sm font-bold text-red-700 underline" onClick={() => confirm('Turn off Paystack by removing the secret key?') && saveAll({ removePaystackSecret: true })}>Remove secret key</button>}
      </div>

      <Notice error={error} ok={ok} />
      <button className={primary} disabled={busy}>{busy ? 'Saving…' : 'Save settings'}</button>
    </form>
  );
}

/* ---------- Account ---------- */

function Account({ email }: { email: string }) {
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [error, setError] = useState('');
  const [ok, setOk] = useState('');
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setOk('');
    try {
      await api('admin.php?a=password', { json: { current, next } });
      setCurrent('');
      setNext('');
      setOk('Password changed.');
    } catch (err) {
      setError((err as Error).message);
    }
  };
  return (
    <form onSubmit={submit} className="max-w-md space-y-3 rounded-xl bg-white p-5 shadow-sm">
      <h2 className="font-bold">Change password</h2>
      <p className="text-sm text-gray-500">Signed in as {email}</p>
      <Field label="Current password"><input className={input} type="password" autoComplete="current-password" required value={current} onChange={(e) => setCurrent(e.target.value)} /></Field>
      <Field label="New password" hint="10 characters or more"><input className={input} type="password" autoComplete="new-password" required minLength={10} value={next} onChange={(e) => setNext(e.target.value)} /></Field>
      <Notice error={error} ok={ok} />
      <button className={primary}>Change password</button>
    </form>
  );
}

/* ---------- Shell ---------- */

export function AdminApp() {
  const [me, setMe] = useState<Me | null>(null);
  const [error, setError] = useState('');
  const [tab, setTab] = useState<Tab>('orders');

  useEffect(() => {
    api<Me>('admin.php?a=me').then(setMe).catch((e) => setError(e.message));
  }, []);

  // If the session runs out while working, go back to the sign-in screen.
  useEffect(() => {
    const out = () => setMe((m) => (m?.admin ? { admin: null, setupOpen: false } : m));
    window.addEventListener('vortex:signed-out', out);
    return () => window.removeEventListener('vortex:signed-out', out);
  }, []);

  if (error) return <p className="p-8 text-center text-red-700">{error}</p>;
  if (!me) return <p className="p-8 text-center text-gray-500">Loading…</p>;
  if (!me.admin) return <SignIn setupOpen={me.setupOpen} onIn={(email) => setMe({ admin: { email }, setupOpen: false })} />;

  const tabs: [Tab, string][] = [['orders', 'Orders'], ['products', 'Products'], ['settings', 'Payments & delivery'], ['account', 'Account']];
  const logout = async () => {
    await api('admin.php?a=logout', { json: {} }).catch(() => {});
    setMe({ admin: null, setupOpen: false });
  };

  return (
    <div className="min-h-screen">
      <header className="bg-emerald-900 text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
          <p className="font-black">VORTEX <span className="font-medium text-emerald-200">Admin Control Center</span></p>
          <nav className="flex flex-wrap gap-1" aria-label="Sections">
            {tabs.map(([t, label]) => (
              <button key={t} onClick={() => setTab(t)} aria-current={tab === t ? 'page' : undefined} className={`rounded-lg px-3 py-1.5 text-sm font-semibold ${tab === t ? 'bg-white text-emerald-900' : 'text-emerald-100 hover:bg-emerald-800'}`}>
                {label}
              </button>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-3 text-sm">
            <a href={import.meta.env.BASE_URL} target="_blank" rel="noopener" className="text-emerald-100 underline">View shop</a>
            <button onClick={logout} className="rounded-lg border border-emerald-600 px-3 py-1.5 font-semibold hover:bg-emerald-800">Sign out</button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6">
        {tab === 'orders' && <Orders />}
        {tab === 'products' && <Products />}
        {tab === 'settings' && <SettingsTab />}
        {tab === 'account' && <Account email={me.admin.email} />}
      </main>
    </div>
  );
}
