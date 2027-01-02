import React, { useEffect, useState } from 'react';
import { X, ShieldCheck, CheckCircle2, Copy } from 'lucide-react';
import { CartItem, Currency, Customer, Order, PaymentMethod, StoreInfo, PAYMENT_LABEL, money, naira } from '../types';
import { api, load, save } from '../api';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  currency: Currency;
  store: StoreInfo;
  onPlaced: (order: Order) => void;
}

type Placed = { order: Order; paystack?: { key: string; email: string; amount: number; reference: string }; bank?: { bankName: string; accountName: string; accountNumber: string } };

declare global {
  interface Window {
    PaystackPop?: { setup: (o: Record<string, unknown>) => { openIframe: () => void } };
  }
}

function loadPaystack(): Promise<void> {
  if (window.PaystackPop) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = 'https://js.paystack.co/v1/inline.js';
    s.onload = () => resolve();
    s.onerror = () => reject(new Error('Paystack could not load. Check your connection and try again.'));
    document.head.appendChild(s);
  });
}

const EMPTY: Customer = { name: '', email: '', phone: '', address: '', city: '', state: '', country: 'Nigeria' };

export const CheckoutModal: React.FC<Props> = ({ isOpen, onClose, items, currency, store, onPlaced }) => {
  const methods = (Object.keys(PAYMENT_LABEL) as PaymentMethod[]).filter((m) => store.payments[m]);
  const [customer, setCustomer] = useState<Customer>(() => load('vortex.customer', EMPTY));
  const [note, setNote] = useState('');
  const [payment, setPayment] = useState<PaymentMethod | ''>('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [placed, setPlaced] = useState<Placed | null>(null);
  const [paid, setPaid] = useState(false);

  useEffect(() => {
    if (isOpen) { setError(''); setPlaced(null); setPaid(false); setNote(''); }
  }, [isOpen]);
  useEffect(() => {
    if (!payment || !methods.includes(payment)) setPayment(methods[0] ?? '');
  }, [methods.join(), payment]);

  if (!isOpen) return null;

  const subtotal = items.reduce((s, i) => s + i.product.priceNGN * i.quantity, 0);
  const delivery = subtotal >= store.freeDeliveryOver ? 0 : store.deliveryFee;
  const total = subtotal + delivery;
  const set = (k: keyof Customer) => (e: React.ChangeEvent<HTMLInputElement>) => setCustomer({ ...customer, [k]: e.target.value });

  const verify = async (id: string) => {
    setBusy(true);
    setError('');
    try {
      const r = await api<{ order: Order }>('orders.php?verify=1', { json: { id } });
      setPlaced((p) => (p ? { ...p, order: r.order } : p));
      onPlaced(r.order);
      setPaid(true);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const payWithPaystack = async (p: Placed) => {
    if (!p.paystack) return;
    try {
      await loadPaystack();
    } catch (e) {
      setError((e as Error).message);
      return;
    }
    window.PaystackPop!.setup({
      key: p.paystack.key,
      email: p.paystack.email,
      amount: p.paystack.amount,
      currency: 'NGN',
      ref: p.paystack.reference,
      callback: function () { verify(p.order.id); },
      onClose: function () { setError('Payment window closed. Your order is saved: press "Pay now" to finish paying.'); },
    }).openIframe();
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!payment) return;
    setBusy(true);
    setError('');
    save('vortex.customer', customer);
    try {
      const r = await api<Placed>('orders.php', {
        json: {
          customer, note, payment,
          items: items.map((i) => ({ id: i.product.id, qty: i.quantity, size: i.selectedSize, color: i.selectedColor })),
        },
      });
      setPlaced(r);
      onPlaced(r.order);
      if (r.paystack) payWithPaystack(r);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const field = (k: keyof Customer, label: string, type = 'text', auto = '') => (
    <label className="block text-sm">
      <span className="mb-1 block font-semibold text-gray-700">{label}</span>
      <input
        required
        type={type}
        autoComplete={auto}
        value={customer[k]}
        onChange={set(k)}
        className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-100"
      />
    </label>
  );

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto" role="dialog" aria-modal="true" aria-label="Checkout">
      <div className="flex min-h-screen items-center justify-center p-4">
        <div className="fixed inset-0 bg-black/50" onClick={busy ? undefined : onClose} />
        <div className="relative w-full max-w-xl overflow-hidden rounded-2xl bg-white text-left shadow-2xl">
          <div className="flex items-center justify-between border-b bg-gray-50 px-6 py-4">
            <h3 className="text-lg font-bold text-gray-900">{placed ? `Order ${placed.order.id}` : 'Checkout'}</h3>
            <button onClick={onClose} disabled={busy} aria-label="Close" className="text-gray-400 hover:text-gray-600">
              <X className="h-6 w-6" />
            </button>
          </div>

          {placed ? (
            <div className="space-y-4 p-6">
              {placed.order.payment === 'paystack' && !paid && placed.order.status === 'awaiting_payment' ? (
                <>
                  <p className="text-gray-700">Your order is saved. Pay {naira(placed.order.total)} with Paystack to confirm it.</p>
                  <button onClick={() => payWithPaystack(placed)} disabled={busy} className="w-full rounded-lg bg-emerald-600 px-6 py-3 font-bold text-white hover:bg-emerald-700 disabled:opacity-60">
                    {busy ? 'Checking your payment…' : 'Pay now'}
                  </button>
                  <button onClick={() => verify(placed.order.id)} disabled={busy} className="w-full text-sm font-semibold text-emerald-700 underline">
                    I've paid: check again
                  </button>
                </>
              ) : (
                <div className="flex items-start gap-3 rounded-xl bg-emerald-50 p-4 text-emerald-900">
                  <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0" />
                  <div>
                    <p className="font-bold">
                      {placed.order.payment === 'transfer' ? 'Order saved. Now make the transfer.' : paid ? 'Payment received. Thank you!' : 'Order placed. Thank you!'}
                    </p>
                    <p className="mt-1 text-sm">
                      Keep your order number <b>{placed.order.id}</b>. You can follow it any time under "My orders".
                      {placed.order.payment === 'cod' && ' You pay when it arrives.'}
                    </p>
                  </div>
                </div>
              )}

              {placed.bank && (
                <div className="rounded-xl border border-gray-200 p-4 text-sm">
                  <p className="mb-2 font-bold text-gray-900">Transfer {naira(placed.order.total)} to:</p>
                  <dl className="grid grid-cols-[auto,1fr] gap-x-4 gap-y-1">
                    <dt className="text-gray-500">Bank</dt><dd className="font-semibold">{placed.bank.bankName}</dd>
                    <dt className="text-gray-500">Account number</dt>
                    <dd className="flex items-center gap-2 font-semibold">
                      {placed.bank.accountNumber}
                      <button aria-label="Copy account number" onClick={() => navigator.clipboard?.writeText(placed.bank!.accountNumber)} className="text-emerald-700"><Copy className="h-4 w-4" /></button>
                    </dd>
                    <dt className="text-gray-500">Account name</dt><dd className="font-semibold">{placed.bank.accountName}</dd>
                    <dt className="text-gray-500">Narration</dt><dd className="font-semibold">{placed.order.id}</dd>
                  </dl>
                  <p className="mt-3 text-gray-600">Put your order number as the narration. We confirm your order as soon as the money arrives.</p>
                </div>
              )}
              {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
              {(paid || placed.order.payment !== 'paystack') && (
                <button onClick={onClose} className="w-full rounded-lg border border-gray-300 px-6 py-3 font-bold text-gray-800 hover:bg-gray-50">Done</button>
              )}
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-4 p-6">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="sm:col-span-2">{field('name', 'Full name', 'text', 'name')}</div>
                {field('email', 'Email', 'email', 'email')}
                {field('phone', 'Phone number', 'tel', 'tel')}
                <div className="sm:col-span-2">{field('address', 'Delivery address', 'text', 'street-address')}</div>
                {field('city', 'City', 'text', 'address-level2')}
                {field('state', 'State', 'text', 'address-level1')}
                <div className="sm:col-span-2">{field('country', 'Country', 'text', 'country-name')}</div>
                <label className="block text-sm sm:col-span-2">
                  <span className="mb-1 block font-semibold text-gray-700">Note for us (optional)</span>
                  <input value={note} maxLength={500} onChange={(e) => setNote(e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-emerald-600 focus:outline-none" />
                </label>
              </div>

              <fieldset>
                <legend className="mb-2 text-sm font-semibold text-gray-700">How do you want to pay?</legend>
                {methods.length === 0 ? (
                  <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">The shop isn't taking orders right now. Please check back soon.</p>
                ) : (
                  <div className="grid gap-2">
                    {methods.map((m) => (
                      <label key={m} className={`flex cursor-pointer items-center gap-3 rounded-lg border px-4 py-3 text-sm font-semibold ${payment === m ? 'border-emerald-600 bg-emerald-50' : 'border-gray-200'}`}>
                        <input type="radio" name="payment" value={m} checked={payment === m} onChange={() => setPayment(m)} className="accent-emerald-600" />
                        {PAYMENT_LABEL[m]}
                      </label>
                    ))}
                  </div>
                )}
              </fieldset>

              <dl className="space-y-1 rounded-xl bg-gray-50 p-4 text-sm">
                <div className="flex justify-between"><dt>Items</dt><dd>{money(subtotal, currency, store.usdRate)}</dd></div>
                <div className="flex justify-between"><dt>Delivery</dt><dd>{delivery === 0 ? 'Free' : money(delivery, currency, store.usdRate)}</dd></div>
                <div className="flex justify-between border-t pt-2 text-base font-black"><dt>Total</dt><dd>{money(total, currency, store.usdRate)}</dd></div>
                {currency === 'USD' && <p className="pt-1 text-xs text-gray-500">You pay in naira: {naira(total)}.</p>}
              </dl>

              {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
              <button type="submit" disabled={busy || !payment || items.length === 0} className="flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 px-6 py-3 font-bold text-white hover:bg-emerald-700 disabled:opacity-60">
                <ShieldCheck className="h-5 w-5" />
                {busy ? 'Placing your order…' : payment === 'paystack' ? `Place order and pay ${naira(total)}` : 'Place order'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
