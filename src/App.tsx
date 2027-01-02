import React, { useState } from 'react';
import { PRODUCTS } from './data/products';
import { Product, CartItem, Order, UserProfile, Currency } from './types';
import { ProductDetailModal } from './components/ProductDetailModal';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { ProfileModal } from './components/ProfileModal';
import { AdminModal } from './components/AdminModal';

export function App() {
  const [products, setProducts] = useState<Product[]>(PRODUCTS);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [currency, setCurrency] = useState<Currency>('NGN');
  
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [userProfile, setUserProfile] = useState<UserProfile>({
    name: 'Oluwaseun Adebayo',
    email: 'oluwaseun@example.com',
    phone: '+234 803 123 4567',
    addresses: ['15 Admiralty Way, Lekki Phase 1, Lagos'],
  });

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);

  const categories = ['All', 'Ankara', 'Agbada', 'Kaftan', 'Streetwear'];

  const filteredProducts = products.filter((p) => {
    const matchesCategory = selectedCategory === 'All' || p.category === selectedCategory;
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          p.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleAddToCart = (product: Product, size: string, color: string, qty: number = 1) => {
    setCart((prev) => {
      const existingIndex = prev.findIndex(
        (item) => item.product.id === product.id && item.selectedSize === size && item.selectedColor === color
      );
      if (existingIndex > -1) {
        const updated = [...prev];
        updated[existingIndex].quantity += qty;
        return updated;
      }
      return [...prev, { product, quantity: qty, selectedSize: size, selectedColor: color }];
    });
    setIsCartOpen(true);
  };

  const handleUpdateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      setCart((prev) => prev.filter((item) => item.product.id !== productId));
    } else {
      setCart((prev) => {
        return prev.map((item) => 
          item.product.id === productId ? { ...item, quantity } : item
        );
      });
    }
  };

  const handleRemoveItem = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const handleToggleWishlist = (productId: string) => {
    setWishlist((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  };

  const handleAddProduct = (newProduct: Product) => {
    setProducts((prev) => [newProduct, ...prev]);
  };

  const handleDeleteProduct = (id: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
  };

  const handleCheckoutComplete = (orderData: {
    customerName: string;
    phone: string;
    address: string;
    city: string;
    paymentMethod: 'paystack' | 'flutterwave' | 'cod';
  }) => {
    const totalNGN = cart.reduce((sum, item) => sum + item.product.priceNGN * item.quantity, 0);
    const totalUSD = cart.reduce((sum, item) => sum + item.product.priceUSD * item.quantity, 0);
    const newOrder: Order = {
      id: 'NGX-' + Math.floor(100000 + Math.random() * 900000),
      items: [...cart],
      totalNGN,
      totalUSD,
      total: totalNGN,
      currency,
      gateway: orderData.paymentMethod === 'cod' ? 'paystack' : orderData.paymentMethod,
      status: 'Processing',
      date: new Date().toLocaleDateString('en-NG', { day: 'numeric', month: 'short', year: 'numeric' }),
      createdAt: new Date().toLocaleDateString('en-NG', { day: 'numeric', month: 'short', year: 'numeric' }),
      ...orderData,
    };

    setOrders((prev) => [newOrder, ...prev]);
    setCart([]);
    setIsCheckoutOpen(false);
    alert(`Order ${newOrder.id} placed successfully! Thank you for shopping with us.`);
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800">
      {/* Top Announcement Bar */}
      <div className="bg-emerald-800 py-2 text-center text-xs font-medium text-white sm:text-sm">
        🇳🇬 Free Nationwide Delivery on Orders over ₦50,000 | Pay with Paystack & Flutterwave
      </div>

      {/* Navigation Header */}
      <header className="sticky top-0 z-40 bg-white shadow-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center space-x-3">
            <span className="text-2xl font-black tracking-tight text-emerald-700">VORTEX</span>
            <span className="rounded bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-800">NIGERIA</span>
          </div>

          <div className="hidden flex-1 max-w-md mx-8 lg:block">
            <input
              type="text"
              placeholder="Search Ankara, Agbada, Kaftan..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-full border border-gray-300 bg-gray-50 px-4 py-2 text-sm focus:border-emerald-600 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex items-center space-x-4">
            <button
              onClick={() => setCurrency(currency === 'NGN' ? 'USD' : 'NGN')}
              className="rounded-lg bg-gray-100 px-3 py-2 text-xs font-bold text-gray-700 hover:bg-gray-200"
            >
              {currency === 'NGN' ? '🇳🇬 NGN (₦)' : '🇺🇸 USD ($)'}
            </button>
            <button
              onClick={() => setIsAdminOpen(true)}
              className="hidden rounded-lg bg-gray-100 px-3 py-2 text-xs font-bold text-gray-700 hover:bg-gray-200 sm:block"
            >
              ⚙️ Admin Panel
            </button>
            <button
              onClick={() => setIsProfileOpen(true)}
              className="rounded-full bg-gray-100 p-2 text-gray-700 hover:bg-gray-200"
              title="My Account"
            >
              👤
            </button>
            <button
              onClick={() => setIsCartOpen(true)}
              className="relative rounded-full bg-emerald-600 p-2.5 text-white shadow-md hover:bg-emerald-700"
              title="Shopping Cart"
            >
              🛍️
              {cart.length > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-amber-500 text-xs font-bold text-white">
                  {cart.reduce((sum, item) => sum + item.quantity, 0)}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Hero Banner */}
      <section className="relative bg-emerald-900 text-white">
        <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#10b981_1px,transparent_1px)] [background-size:16px_16px]"></div>
        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="max-w-2xl">
            <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
              Authentic Nigerian Fashion & Style
            </h1>
            <p className="mt-4 text-lg text-emerald-100">
              Discover premium quality Ankara prints, executive Agbada, and modern streetwear designed and crafted in Lagos, Nigeria.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <a
                href="#shop"
                className="rounded-xl bg-amber-500 px-8 py-3.5 font-bold text-white shadow-lg transition hover:bg-amber-600"
              >
                Shop Collection
              </a>
              <button
                onClick={() => setIsAdminOpen(true)}
                className="rounded-xl border border-emerald-400 bg-emerald-800/50 px-8 py-3.5 font-bold text-white backdrop-blur transition hover:bg-emerald-700"
              >
                Add New Product (Admin)
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Main Shop Container */}
      <main id="shop" className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {/* Category Filter Pills */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b pb-6">
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-full px-5 py-2 text-sm font-semibold transition ${
                  selectedCategory === cat
                    ? 'bg-emerald-700 text-white shadow'
                    : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-100'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
          <div className="text-sm text-gray-500">
            Showing <span className="font-semibold text-gray-800">{filteredProducts.length}</span> items
          </div>
        </div>

        {/* Product Grid */}
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredProducts.map((product) => {
            const isWishlisted = wishlist.includes(product.id);
            return (
              <div
                key={product.id}
                className="group relative flex flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition hover:shadow-xl"
              >
                <div
                  onClick={() => setSelectedProduct(product)}
                  className="relative aspect-[4/5] cursor-pointer overflow-hidden bg-gray-100"
                >
                  <img
                    src={product.image}
                    alt={product.name}
                    className="h-full w-full object-cover object-center transition duration-300 group-hover:scale-105"
                  />
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleToggleWishlist(product.id);
                    }}
                    className={`absolute right-3 top-3 rounded-full p-2.5 transition ${
                      isWishlisted ? 'bg-red-50 text-red-500' : 'bg-white/80 text-gray-600 hover:bg-white'
                    }`}
                  >
                    {isWishlisted ? '❤️' : '🤍'}
                  </button>
                  {product.originalPrice && (
                    <span className="absolute left-3 top-3 rounded-md bg-amber-500 px-2.5 py-1 text-xs font-bold text-white shadow">
                      Sale
                    </span>
                  )}
                </div>

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">
                      {product.category}
                    </span>
                    <h3
                      onClick={() => setSelectedProduct(product)}
                      className="mt-1 cursor-pointer font-bold text-gray-900 hover:text-emerald-700"
                    >
                      {product.name}
                    </h3>
                    <p className="mt-1 text-sm text-gray-500 line-clamp-1">{product.description}</p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t pt-4">
                    <div>
                      <span className="text-xl font-black text-gray-900">
                        {currency === 'NGN' ? `₦${product.priceNGN.toLocaleString()}` : `$${product.priceUSD.toFixed(2)}`}
                      </span>
                      {product.originalPrice && (
                        <span className="ml-2 text-sm text-gray-400 line-through">
                          {currency === 'NGN'
                            ? `₦${(product.originalPrice).toLocaleString()}`
                            : `$${(product.originalPrice / 1500).toFixed(2)}`}
                        </span>
                      )}
                    </div>
                    <button
                      onClick={() => setSelectedProduct(product)}
                      className="rounded-xl bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-700 hover:bg-emerald-600 hover:text-white transition"
                    >
                      View Options
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-20 border-t bg-white py-12">
        <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
          <p className="text-sm font-semibold text-gray-700">
            Vortex Nigeria — Proudly empowering local tailors and modern African fashion.
          </p>
          <p className="mt-2 text-xs text-gray-400">
            Secure payments powered by Paystack & Flutterwave.
          </p>
        </div>
      </footer>

      {/* Modals & Drawers */}
      <ProductDetailModal
        product={selectedProduct}
        isOpen={!!selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={handleAddToCart}
        currency={currency}
      />

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cart}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        currency={currency}
        onProceedToCheckout={() => {
          setIsCartOpen(false);
          setIsCheckoutOpen(true);
        }}
      />

      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        items={cart}
        currency={currency}
        onCompleteOrder={handleCheckoutComplete}
      />

      <ProfileModal
        isOpen={isProfileOpen}
        onClose={() => setIsProfileOpen(false)}
        userProfile={userProfile}
        orders={orders}
        currency={currency}
      />

      <AdminModal
        isOpen={isAdminOpen}
        onClose={() => setIsAdminOpen(false)}
        onAddProduct={handleAddProduct}
        products={products}
        onDeleteProduct={handleDeleteProduct}
      />
    </div>
  );
}