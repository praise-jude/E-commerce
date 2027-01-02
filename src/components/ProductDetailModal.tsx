import React, { useState } from 'react';
import { X, ShoppingBag, Heart, ShieldCheck } from 'lucide-react';
import { Product, Currency } from '../types';

interface ProductDetailModalProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
  onAddToCart: (product: Product, size: string, color: string, quantity: number) => void;
  currency?: Currency;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  isOpen,
  onClose,
  onAddToCart,
  currency = 'NGN',
}) => {
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [selectedColor, setSelectedColor] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(1);

  if (!isOpen || !product) return null;

  const handleAdd = () => {
    onAddToCart(product, selectedSize || product.sizes[0] || 'Standard', selectedColor || product.colors[0] || 'Standard', quantity);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
        <div className="fixed inset-0 transition-opacity bg-black bg-opacity-50" onClick={onClose} />
        <div className="inline-block align-bottom bg-white rounded-2xl text-left overflow-hidden shadow-2xl transform transition-all sm:my-8 sm:align-middle sm:max-w-2xl sm:w-full">
          <div className="absolute right-4 top-4 z-10">
            <button onClick={onClose} className="rounded-full bg-white/80 p-2 text-gray-600 hover:bg-white shadow">
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2">
            <div className="aspect-[4/5] bg-gray-100">
              <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
            </div>

            <div className="p-6 flex flex-col justify-between">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">
                  {product.category}
                </span>
                <h3 className="mt-1 text-xl font-black text-gray-900">{product.name}</h3>
                <div className="mt-2 text-2xl font-black text-emerald-700">
                  {currency === 'NGN'
                    ? `₦${((product.priceNGN || product.price) * quantity).toLocaleString()}`
                    : `$${((product.priceUSD || product.price) * quantity).toFixed(2)}`}
                </div>
                <p className="mt-3 text-sm text-gray-600">{product.description}</p>

                {product.sizes && product.sizes.length > 0 && (
                  <div className="mt-4">
                    <label className="block text-xs font-bold text-gray-700 uppercase mb-2">Select Size</label>
                    <div className="flex flex-wrap gap-2">
                      {product.sizes.map((size) => (
                        <button
                          key={size}
                          onClick={() => setSelectedSize(size)}
                          className={`px-3 py-1.5 text-xs font-bold rounded-lg border ${
                            (selectedSize || product.sizes[0]) === size
                              ? 'border-emerald-600 bg-emerald-50 text-emerald-700'
                              : 'border-gray-200 text-gray-700 hover:border-gray-300'
                          }`}
                        >
                          {size}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-6 space-y-4 pt-4 border-t border-gray-100">
                <div className="flex items-center space-x-3">
                  <div className="flex items-center border border-gray-300 rounded-lg">
                    <button
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="px-3 py-2 text-gray-600 hover:bg-gray-100"
                    >
                      -
                    </button>
                    <span className="px-4 py-2 font-bold text-gray-900">{quantity}</span>
                    <button
                      onClick={() => setQuantity(quantity + 1)}
                      className="px-3 py-2 text-gray-600 hover:bg-gray-100"
                    >
                      +
                    </button>
                  </div>
                  <button
                    onClick={handleAdd}
                    className="flex-1 flex items-center justify-center space-x-2 rounded-lg bg-emerald-600 px-6 py-3 font-bold text-white shadow-lg hover:bg-emerald-700 transition"
                  >
                    <ShoppingBag className="w-5 h-5" />
                    <span>Add to Cart</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};