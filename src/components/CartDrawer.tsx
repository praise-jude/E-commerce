import React from 'react';
import { X, Trash2, ShoppingBag } from 'lucide-react';
import { CartItem, Currency, money } from '../types';

export const lineKey = (i: CartItem) => `${i.product.id}|${i.selectedSize}|${i.selectedColor}`;

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdateQuantity: (key: string, quantity: number) => void;
  currency: Currency;
  rate: number;
  freeDeliveryOver: number;
  onProceedToCheckout: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({ isOpen, onClose, items, onUpdateQuantity, currency, rate, freeDeliveryOver, onProceedToCheckout }) => {
  if (!isOpen) return null;
  const subtotal = items.reduce((sum, i) => sum + i.product.priceNGN * i.quantity, 0);
  const toFree = freeDeliveryOver - subtotal;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden" role="dialog" aria-modal="true" aria-label="Your cart">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="absolute inset-y-0 right-0 flex max-w-full pl-10">
        <div className="flex w-screen max-w-md flex-col bg-white shadow-xl">
          <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
            <div className="flex items-center gap-2">
              <ShoppingBag className="h-5 w-5 text-emerald-600" />
              <h2 className="text-lg font-bold text-gray-900">Your cart</h2>
            </div>
            <button onClick={onClose} aria-label="Close cart" className="text-gray-400 hover:text-gray-600">
              <X className="h-6 w-6" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-6 py-4">
            {items.length === 0 ? (
              <div className="py-16 text-center">
                <ShoppingBag className="mx-auto mb-4 h-16 w-16 text-gray-300" />
                <p className="text-gray-500">Your cart is empty.</p>
                <button onClick={onClose} className="mt-4 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-700">
                  Start shopping
                </button>
              </div>
            ) : (
              <div className="divide-y divide-gray-200">
                {items.map((item) => {
                  const key = lineKey(item);
                  return (
                    <div key={key} className="flex gap-4 py-4">
                      <img src={item.product.image} alt={item.product.name} className="h-20 w-20 rounded-md border border-gray-200 object-cover" />
                      <div className="flex flex-1 flex-col justify-between">
                        <div>
                          <div className="flex justify-between gap-3 font-bold text-gray-900">
                            <h3>{item.product.name}</h3>
                            <p className="shrink-0">{money(item.product.priceNGN * item.quantity, currency, rate)}</p>
                          </div>
                          <p className="mt-1 text-sm text-gray-500">{[item.selectedSize, item.selectedColor].filter(Boolean).join(', ') || item.product.category}</p>
                        </div>
                        <div className="mt-2 flex items-center justify-between text-sm">
                          <div className="flex items-center rounded-md border border-gray-300">
                            <button aria-label="One less" onClick={() => onUpdateQuantity(key, item.quantity - 1)} className="px-2 py-1 text-gray-600 hover:bg-gray-100">−</button>
                            <span className="px-3 py-1 text-gray-900">{item.quantity}</span>
                            <button aria-label="One more" onClick={() => onUpdateQuantity(key, Math.min(20, item.quantity + 1))} className="px-2 py-1 text-gray-600 hover:bg-gray-100">+</button>
                          </div>
                          <button onClick={() => onUpdateQuantity(key, 0)} className="flex items-center gap-1 text-red-600 hover:text-red-700">
                            <Trash2 className="h-4 w-4" />
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {items.length > 0 && (
            <div className="border-t border-gray-200 bg-gray-50 px-6 py-4">
              <div className="mb-2 flex justify-between font-bold text-gray-900">
                <p>Subtotal</p>
                <p>{money(subtotal, currency, rate)}</p>
              </div>
              <p className="mb-4 text-xs text-gray-500">
                {toFree > 0 ? `Add ${money(toFree, currency, rate)} more for free delivery. Delivery is worked out at checkout.` : 'Your order gets free delivery.'}
              </p>
              <button onClick={onProceedToCheckout} className="w-full rounded-lg bg-emerald-600 px-6 py-3 font-bold text-white shadow-sm hover:bg-emerald-700">
                Go to checkout
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
