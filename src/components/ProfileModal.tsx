import React, { useEffect, useState } from 'react';
import { X, Package, Search } from 'lucide-react';
import { Order, STATUS_LABEL, STATUS_STYLE, PAYMENT_LABEL, naira } from '../types';
import { api } from '../api';

export interface SavedOrder {
  order: Order;
  phone: string;
}

interface Props {
  isOpen: boolean;
  onClose: () => void;
  saved: SavedOrder[];
  onUpdate: (order: Order, phone: string) => void;
}

const when = (s: string) => new Date(s.replace(' ', 'T') + 'Z').toLocaleDateString('en-NG', { day: 'numeric', month: 'short', year: 'numeric' });

const OrderCard: React.FC<{ order: Order }> = ({ order }) => (
  <div className="rounded-xl border border-gray-200 p-4">
    <div className="flex items-start justify-between gap-3">
      <div>
        <p className="font-bold text-gray-900">{order.id}</p>
        <p className="text-xs text-gray-500">{when(order.createdAt)} · {PAYMENT_LABEL[order.payment]}</p>
      </div>
      <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${STATUS_STYLE[order.status]}`}>{STATUS_LABEL[order.status]}</span>
    </div>
    <ul className="mt-3 space-y-1 text-sm text-gray-700">
      {order.items.map((i, n) => (
        <li key={n} className="flex justify-between gap-3">
          <span>{i.qty} × {i.name}{[i.size, i.color].filter(Boolean).length ? ` (${[i.size, i.color].filter(Boolean).join(', ')})` : ''}</span>
          <span className="shrink-0">{naira(i.price * i.qty)}</span>
        </li>
      ))}
    </ul>
    <p className="mt-2 border-t pt-2 text-right text-sm font-black">Total {naira(order.total)}</p>
  </div>
);

export const ProfileModal: React.FC<Props> = ({ isOpen, onClose, saved, onUpdate }) => {
  const [id, setId] = useState('');
  const [phone, setPhone] = useState('');
  const [found, setFound] = useState<Order | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  // Refresh the latest orders from this browser so their status is current.
  useEffect(() => {
    if (!isOpen) return;
    setFound(null);
    setError('');
    saved.slice(0, 8).forEach((s) => {
      if (s.order.status === 'delivered' || s.order.status === 'cancelled') return;
      api<{ order: Order }>(`orders.php?id=${encodeURIComponent(s.order.id)}&phone=${encodeURIComponent(s.phone)}`)
        .then((r) => onUpdate(r.order, s.phone))
        .catch(() => {});
    });
  }, [isOpen]);

  if (!isOpen) return null;

  const track = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    setFound(null);
    try {
      const r = await api<{ order: Order }>(`orders.php?id=${encodeURIComponent(id.trim())}&phone=${encodeURIComponent(phone)}`);
      setFound(r.order);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto" role="dialog" aria-modal="true" aria-label="My orders">
      <div className="flex min-h-screen items-center justify-center p-4">
        <div className="fixed inset-0 bg-black/50" onClick={onClose} />
        <div className="relative w-full max-w-xl overflow-hidden rounded-2xl bg-white text-left shadow-2xl">
          <div className="flex items-center justify-between border-b bg-gray-50 px-6 py-4">
            <div className="flex items-center gap-2">
              <Package className="h-5 w-5 text-emerald-600" />
              <h3 className="text-lg font-bold text-gray-900">My orders</h3>
            </div>
            <button onClick={onClose} aria-label="Close" className="text-gray-400 hover:text-gray-600"><X className="h-6 w-6" /></button>
          </div>

          <div className="max-h-[75vh] space-y-5 overflow-y-auto p-6">
            <form onSubmit={track} className="rounded-xl bg-gray-50 p-4">
              <p className="mb-3 text-sm font-semibold text-gray-700">Track an order</p>
              <div className="grid gap-2 sm:grid-cols-[1fr,1fr,auto]">
                <input required value={id} onChange={(e) => setId(e.target.value.toUpperCase())} placeholder="Order number (VTX-123456)" aria-label="Order number" className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none" />
                <input required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone you ordered with" aria-label="Phone number" type="tel" className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none" />
                <button disabled={busy} className="flex items-center justify-center gap-1 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-60">
                  <Search className="h-4 w-4" /> Track
                </button>
              </div>
              {error && <p className="mt-2 text-sm text-red-700">{error}</p>}
            </form>
            {found && <OrderCard order={found} />}

            <div>
              <p className="mb-3 text-sm font-semibold text-gray-700">Ordered on this device</p>
              {saved.length === 0 ? (
                <p className="rounded-xl border border-dashed border-gray-300 p-6 text-center text-sm text-gray-500">
                  Orders you place here show up in this list. Ordered on another phone or computer? Track it above with your order number.
                </p>
              ) : (
                <div className="space-y-3">{saved.map((s) => <OrderCard key={s.order.id} order={s.order} />)}</div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
