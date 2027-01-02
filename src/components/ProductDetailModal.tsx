import React, { useEffect, useState } from 'react';
import { X, ShoppingBag } from 'lucide-react';
import { Product, Currency, money } from '../types';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product, size: string, color: string, quantity: number) => void;
  currency: Currency;
  rate: number;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({ product, onClose, onAddToCart, currency, rate }) => {
  const [size, setSize] = useState('');
  const [color, setColor] = useState('');
  const [quantity, setQuantity] = useState(1);

  // Every product opens fresh: its own first size and colour, quantity 1.
  useEffect(() => {
    setSize(product?.sizes[0] ?? '');
    setColor(product?.colors[0] ?? '');
    setQuantity(1);
  }, [product?.id]);

  useEffect(() => {
    if (!product) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [product, onClose]);

  if (!product) return null;

  const choice = (label: string, options: string[], value: string, set: (v: string) => void) =>
    options.length > 0 && (
      <div className="mt-4">
        <p className="mb-2 text-xs font-bold text-gray-700">{label}</p>
        <div className="flex flex-wrap gap-2">
          {options.map((o) => (
            <button
              key={o}
              type="button"
              onClick={() => set(o)}
              aria-pressed={value === o}
              className={`rounded-lg border px-3 py-1.5 text-xs font-bold ${
                value === o ? 'border-emerald-600 bg-emerald-50 text-emerald-700' : 'border-gray-200 text-gray-700 hover:border-gray-300'
              }`}
            >
              {o}
            </button>
          ))}
        </div>
      </div>
    );

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto" role="dialog" aria-modal="true" aria-label={product.name}>
      <div className="flex min-h-screen items-center justify-center p-4">
        <div className="fixed inset-0 bg-black/50" onClick={onClose} />
        <div className="relative w-full max-w-2xl overflow-hidden rounded-2xl bg-white text-left shadow-2xl">
          <button onClick={onClose} aria-label="Close" className="absolute right-4 top-4 z-10 rounded-full bg-white/90 p-2 text-gray-600 shadow hover:bg-white">
            <X className="h-5 w-5" />
          </button>

          <div className="grid grid-cols-1 sm:grid-cols-2">
            <div className="aspect-[4/5] bg-gray-100">
              <img src={product.image} alt={product.name} className="h-full w-full object-cover" />
            </div>

            <div className="flex flex-col justify-between p-6">
              <div>
                <span className="text-xs font-bold text-emerald-600">{product.category}</span>
                <h3 className="mt-1 text-xl font-black text-gray-900">{product.name}</h3>
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="text-2xl font-black text-emerald-700">{money(product.priceNGN, currency, rate)}</span>
                  {product.originalPrice ? <span className="text-sm text-gray-400 line-through">{money(product.originalPrice, currency, rate)}</span> : null}
                </div>
                <p className="mt-3 text-sm text-gray-600">{product.description}</p>
                {choice('Size', product.sizes, size, setSize)}
                {choice('Colour', product.colors, color, setColor)}
              </div>

              <div className="mt-6 border-t border-gray-100 pt-4">
                {product.inStock ? (
                  <div className="flex items-center gap-3">
                    <div className="flex items-center rounded-lg border border-gray-300">
                      <button aria-label="One less" onClick={() => setQuantity(Math.max(1, quantity - 1))} className="px-3 py-2 text-gray-600 hover:bg-gray-100">−</button>
                      <span className="px-4 py-2 font-bold text-gray-900">{quantity}</span>
                      <button aria-label="One more" onClick={() => setQuantity(Math.min(20, quantity + 1))} className="px-3 py-2 text-gray-600 hover:bg-gray-100">+</button>
                    </div>
                    <button
                      onClick={() => { onAddToCart(product, size, color, quantity); onClose(); }}
                      className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-emerald-600 px-6 py-3 font-bold text-white shadow-lg transition hover:bg-emerald-700"
                    >
                      <ShoppingBag className="h-5 w-5" />
                      Add to cart
                    </button>
                  </div>
                ) : (
                  <p className="rounded-lg bg-gray-100 px-4 py-3 text-center text-sm font-bold text-gray-600">Sold out for now</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
