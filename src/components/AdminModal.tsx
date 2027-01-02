import React, { useState } from 'react';
import { Product } from '../types';

interface AdminModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddProduct: (product: Product) => void;
  products: Product[];
  onDeleteProduct: (id: string) => void;
}

export const AdminModal: React.FC<AdminModalProps> = ({
  isOpen,
  onClose,
  onAddProduct,
  products,
  onDeleteProduct,
}) => {
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState('Ankara');
  const [image, setImage] = useState('');
  const [description, setDescription] = useState('');
  const [sizes, setSizes] = useState('M, L, XL');
  const [colors, setColors] = useState('Black, Navy');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !price || !image) {
      alert('Please fill in all required fields.');
      return;
    }

    const priceNum = Number(price);
    const newProduct: Product = {
      id: 'prod-' + Date.now(),
      name,
      price: priceNum,
      priceNGN: priceNum,
      priceUSD: Math.round(priceNum / 1500 * 100) / 100,
      image,
      category,
      description: description || 'High quality Nigerian fashion item.',
      sizes: sizes.split(',').map((s) => s.trim()),
      colors: colors.split(',').map((c) => c.trim()),
      inStock: true,
      rating: 5.0,
      reviewsCount: 1,
    };

    onAddProduct(newProduct);
    setName('');
    setPrice('');
    setImage('');
    setDescription('');
    alert('Product added successfully to your store!');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
        <div className="flex items-center justify-between border-b pb-4">
          <h2 className="text-xl font-bold text-gray-900">Store Admin Dashboard</h2>
          <button
            onClick={onClose}
            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <h3 className="font-semibold text-emerald-700">Add New Clothing Item</h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-gray-700">Product Name *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Royal Agbada"
                className="mt-1 w-full rounded-lg border border-gray-300 p-2.5 focus:border-emerald-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Price (₦) *</label>
              <input
                type="number"
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="25000"
                className="mt-1 w-full rounded-lg border border-gray-300 p-2.5 focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-gray-700">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="mt-1 w-full rounded-lg border border-gray-300 p-2.5 focus:border-emerald-500 focus:outline-none"
              >
                <option value="Ankara">Ankara</option>
                <option value="Agbada">Agbada</option>
                <option value="Kaftan">Kaftan</option>
                <option value="Streetwear">Streetwear</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Image URL *</label>
              <input
                type="url"
                required
                value={image}
                onChange={(e) => setImage(e.target.value)}
                placeholder="https://images.unsplash.com/..."
                className="mt-1 w-full rounded-lg border border-gray-300 p-2.5 focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-gray-700">Sizes (comma separated)</label>
              <input
                type="text"
                value={sizes}
                onChange={(e) => setSizes(e.target.value)}
                className="mt-1 w-full rounded-lg border border-gray-300 p-2.5 focus:border-emerald-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Colors (comma separated)</label>
              <input
                type="text"
                value={colors}
                onChange={(e) => setColors(e.target.value)}
                className="mt-1 w-full rounded-lg border border-gray-300 p-2.5 focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Description</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Product details..."
              className="mt-1 w-full rounded-lg border border-gray-300 p-2.5 focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-xl bg-emerald-600 py-3 font-semibold text-white shadow-lg transition hover:bg-emerald-700"
          >
            Publish Product
          </button>
        </form>

        <div className="mt-8 border-t pt-6">
          <h3 className="font-semibold text-gray-900">Existing Store Products ({products.length})</h3>
          <div className="mt-4 max-h-48 space-y-2 overflow-y-auto">
            {products.map((p) => (
              <div key={p.id} className="flex items-center justify-between rounded-lg border p-3">
                <div className="flex items-center space-x-3">
                  <img src={p.image} alt={p.name} className="h-12 w-12 rounded object-cover" />
                  <div>
                    <h4 className="font-medium text-gray-800">{p.name}</h4>
                    <p className="text-sm text-emerald-600 font-semibold">₦{p.priceNGN.toLocaleString()}</p>
                  </div>
                </div>
                <button
                  onClick={() => onDeleteProduct(p.id)}
                  className="rounded bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-100"
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};