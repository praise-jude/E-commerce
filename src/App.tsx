import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Product, CartItem, Currency, Order, StoreInfo, CATEGORIES, money, naira } from './types';
import { api, load, save } from './api';
import { ProductDetailModal } from './components/ProductDetailModal';
import { CartDrawer, lineKey } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { ProfileModal, SavedOrder } from './components/ProfileModal';

const DEFAULT_STORE: StoreInfo = { usdRate: 1500, deliveryFee: 2500, freeDeliveryOver: 50000, whatsapp: '', payments: { paystack: false, transfer: false, cod: false } };

export function App() {
  const [products, setProducts] = useState<Product[]>([]);
  const [store, setStore] = useState<StoreInfo>(DEFAULT_STORE);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [currency, setCurrency] = useState<Currency>(() => load('vortex.currency', 'NGN'));
  const [cart, setCart] = useState<CartItem[]>(() => load('vortex.cart', []));
  const [wishlist, setWishlist] = useState<string[]>(() => load('vortex.wishlist', []));
  const [orders, setOrders] = useState<SavedOrder[]>(() => load('vortex.orders', []));
  const [selected, setSelected] = useState<Product | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [ordersOpen, setOrdersOpen] = useState(false);

  const fetchProducts = useCallback(() => {
    setLoading(true);
    setLoadError('');
    api<{ products: Product[]; store: StoreInfo }>('products.php')
      .then((r) => {
        setProducts(r.products);
        setStore(r.store);
        // Keep the cart in step with the shop: current prices, and nothing that was removed or sold out.
        setCart((c) => c.flatMap((i) => {
          const p = r.products.find((x) => x.id === i.product.id);
          return p && p.inStock ? [{ ...i, product: p }] : [];
        }));
      })
      .catch((e) => setLoadError(e.message))
      .finally(() => setLoading(false));
  }, []);
  useEffect(fetchProducts, [fetchProducts]);

  useEffect(() => save('vortex.cart', cart), [cart]);
  useEffect(() => save('vortex.wishlist', wishlist), [wishlist]);
  useEffect(() => save('vortex.orders', orders), [orders]);
  useEffect(() => save('vortex.currency', currency), [currency]);

  const shown = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => (category === 'All' || p.category === category) && (!q || `${p.name} ${p.description} ${p.category}`.toLowerCase().includes(q)));
  }, [products, category, search]);

  const addToCart = (product: Product, size: string, color: string, qty: number) => {
    setCart((prev) => {
      const key = `${product.id}|${size}|${color}`;
      const at = prev.findIndex((i) => lineKey(i) === key);
      if (at > -1) return prev.map((i, n) => (n === at ? { ...i, quantity: Math.min(20, i.quantity + qty) } : i));
      return [...prev, { product, quantity: qty, selectedSize: size, selectedColor: color }];
    });
    setCartOpen(true);
  };
  const updateQuantity = (key: string, quantity: number) =>
    setCart((prev) => (quantity <= 0 ? prev.filter((i) => lineKey(i) !== key) : prev.map((i) => (lineKey(i) === key ? { ...i, quantity } : i))));

  const rememberOrder = (order: Order, phone: string) =>
    setOrders((prev) => [{ order, phone }, ...prev.filter((s) => s.order.id !== order.id)].slice(0, 50));
  const updateOrder = (order: Order, phone: string) =>
    setOrders((prev) => prev.map((s) => (s.order.id === order.id ? { order, phone } : s)));

  const payments = [store.payments.paystack && 'by card', store.payments.transfer && 'by bank transfer', store.payments.cod && 'on delivery'].filter(Boolean) as string[];
  const itemCount = cart.reduce((s, i) => s + i.quantity, 0);

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800">
      <div className="bg-emerald-800 px-4 py-2 text-center text-xs font-medium text-white sm:text-sm">
        Free delivery on orders over {naira(store.freeDeliveryOver)}
        {payments.length > 0 && ` · Pay ${payments.join(', ').replace(/, ([^,]*)$/, ' or $1')}`}
      </div>

      <header className="sticky top-0 z-40 bg-white shadow-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-4 sm:px-6 lg:px-8">
          <a href={import.meta.env.BASE_URL} className="flex items-center gap-2">
            <span className="text-2xl font-black tracking-tight text-emerald-700">VORTEX</span>
            <span className="hidden rounded bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-800 sm:inline">Nigeria</span>
          </a>

          <input
            type="search"
            aria-label="Search the shop"
            placeholder="Search Ankara, Agbada, Kaftan…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="mx-8 hidden max-w-md flex-1 rounded-full border border-gray-300 bg-gray-50 px-4 py-2 text-sm focus:border-emerald-600 focus:bg-white focus:outline-none lg:block"
          />

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={() => setCurrency(currency === 'NGN' ? 'USD' : 'NGN')}
              aria-label={`Show prices in ${currency === 'NGN' ? 'US dollars' : 'naira'}`}
              className="rounded-lg bg-gray-100 px-3 py-2 text-xs font-bold text-gray-700 hover:bg-gray-200"
            >
              {currency === 'NGN' ? '₦ NGN' : '$ USD'}
            </button>
            <button onClick={() => setOrdersOpen(true)} className="rounded-lg bg-gray-100 px-3 py-2 text-xs font-bold text-gray-700 hover:bg-gray-200">
              My orders
            </button>
            <button onClick={() => setCartOpen(true)} aria-label={`Cart, ${itemCount} items`} className="relative rounded-full bg-emerald-600 p-2.5 text-white shadow-md hover:bg-emerald-700">
              🛍️
              {itemCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-amber-500 px-1 text-xs font-bold text-white">{itemCount}</span>
              )}
            </button>
          </div>
        </div>
        <div className="px-4 pb-3 lg:hidden">
          <input
            type="search"
            aria-label="Search the shop"
            placeholder="Search Ankara, Agbada, Kaftan…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-full border border-gray-300 bg-gray-50 px-4 py-2 text-sm focus:border-emerald-600 focus:bg-white focus:outline-none"
          />
        </div>
      </header>

      <section className="relative bg-emerald-900 text-white">
        <div className="absolute inset-0 bg-[radial-gradient(#10b981_1px,transparent_1px)] opacity-20 [background-size:16px_16px]" />
        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="max-w-2xl">
            <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">Authentic Nigerian fashion &amp; style</h1>
            <p className="mt-4 text-lg text-emerald-100">
              Ankara prints, executive Agbada, Kaftans and modern streetwear, made by tailors in Lagos and delivered across Nigeria.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <a href="#shop" className="rounded-xl bg-amber-500 px-8 py-3.5 font-bold text-white shadow-lg transition hover:bg-amber-600">Shop the collection</a>
              <button onClick={() => setOrdersOpen(true)} className="rounded-xl border border-emerald-400 bg-emerald-800/50 px-8 py-3.5 font-bold text-white transition hover:bg-emerald-700">
                Track my order
              </button>
            </div>
          </div>
        </div>
      </section>

      <main id="shop" className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b pb-6">
          <div className="flex flex-wrap gap-2">
            {['All', ...CATEGORIES].map((c) => (
              <button
                key={c}
                onClick={() => setCategory(c)}
                aria-pressed={category === c}
                className={`rounded-full px-5 py-2 text-sm font-semibold transition ${category === c ? 'bg-emerald-700 text-white shadow' : 'border border-gray-200 bg-white text-gray-600 hover:bg-gray-100'}`}
              >
                {c}
              </button>
            ))}
          </div>
          {!loading && !loadError && <p className="text-sm text-gray-500"><span className="font-semibold text-gray-800">{shown.length}</span> {shown.length === 1 ? 'item' : 'items'}</p>}
        </div>

        {loading ? (
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">
            {[0, 1, 2].map((n) => <div key={n} className="aspect-[4/5] animate-pulse rounded-2xl bg-gray-200" />)}
          </div>
        ) : loadError ? (
          <div className="mt-12 text-center">
            <p className="text-gray-600">The shop couldn't load: {loadError}</p>
            <button onClick={fetchProducts} className="mt-4 rounded-lg bg-emerald-600 px-5 py-2 font-bold text-white hover:bg-emerald-700">Try again</button>
          </div>
        ) : shown.length === 0 ? (
          <p className="mt-12 text-center text-gray-500">Nothing matches that yet. Try another word or category.</p>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {shown.map((p) => {
              const liked = wishlist.includes(p.id);
              return (
                <article key={p.id} className="group relative flex flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition hover:shadow-xl">
                  <button onClick={() => setSelected(p)} className="relative aspect-[4/5] overflow-hidden bg-gray-100" aria-label={`View ${p.name}`}>
                    <img src={p.image} alt={p.name} loading="lazy" className={`h-full w-full object-cover transition duration-300 group-hover:scale-105 ${p.inStock ? '' : 'opacity-60 grayscale'}`} />
                    {!p.inStock ? (
                      <span className="absolute left-3 top-3 rounded-md bg-gray-800 px-2.5 py-1 text-xs font-bold text-white">Sold out</span>
                    ) : p.originalPrice ? (
                      <span className="absolute left-3 top-3 rounded-md bg-amber-500 px-2.5 py-1 text-xs font-bold text-white shadow">Sale</span>
                    ) : null}
                  </button>
                  <button
                    onClick={() => setWishlist((w) => (liked ? w.filter((x) => x !== p.id) : [...w, p.id]))}
                    aria-pressed={liked}
                    aria-label={liked ? `Remove ${p.name} from saved items` : `Save ${p.name}`}
                    className={`absolute right-3 top-3 rounded-full p-2.5 transition ${liked ? 'bg-red-50' : 'bg-white/80 hover:bg-white'}`}
                  >
                    {liked ? '❤️' : '🤍'}
                  </button>

                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <span className="text-xs font-bold text-emerald-600">{p.category}</span>
                      <h3 className="mt-1 font-bold text-gray-900">
                        <button onClick={() => setSelected(p)} className="text-left hover:text-emerald-700">{p.name}</button>
                      </h3>
                      <p className="mt-1 line-clamp-1 text-sm text-gray-500">{p.description}</p>
                    </div>
                    <div className="mt-4 flex items-center justify-between border-t pt-4">
                      <div>
                        <span className="text-xl font-black text-gray-900">{money(p.priceNGN, currency, store.usdRate)}</span>
                        {p.originalPrice ? <span className="ml-2 text-sm text-gray-400 line-through">{money(p.originalPrice, currency, store.usdRate)}</span> : null}
                      </div>
                      <button onClick={() => setSelected(p)} className="rounded-xl bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-700 transition hover:bg-emerald-600 hover:text-white">
                        View options
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>

      <footer className="mt-20 border-t bg-white py-12">
        <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
          <p className="text-sm font-semibold text-gray-700">Vortex Nigeria: local tailors, modern African fashion.</p>
          {store.whatsapp && (
            <p className="mt-2 text-sm">
              Questions? <a className="font-semibold text-emerald-700 underline" href={`https://wa.me/${store.whatsapp.replace(/\D/g, '')}`} target="_blank" rel="noopener">Chat with us on WhatsApp</a>
            </p>
          )}
          {store.payments.paystack && <p className="mt-2 text-xs text-gray-400">Card payments are handled securely by Paystack.</p>}
        </div>
      </footer>

      <ProductDetailModal product={selected} onClose={() => setSelected(null)} onAddToCart={addToCart} currency={currency} rate={store.usdRate} />
      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        items={cart}
        onUpdateQuantity={updateQuantity}
        currency={currency}
        rate={store.usdRate}
        freeDeliveryOver={store.freeDeliveryOver}
        onProceedToCheckout={() => { setCartOpen(false); setCheckoutOpen(true); }}
      />
      <CheckoutModal
        isOpen={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        items={cart}
        currency={currency}
        store={store}
        onPlaced={(order) => { rememberOrder(order, load<{ phone: string }>('vortex.customer', { phone: '' }).phone); setCart([]); }}
      />
      <ProfileModal isOpen={ordersOpen} onClose={() => setOrdersOpen(false)} saved={orders} onUpdate={updateOrder} />
    </div>
  );
}
