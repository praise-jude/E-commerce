import React, { useState } from 'react';
import { Product } from '../types';

interface AiAssistantModalProps {
  isOpen: boolean;
  onClose: () => void;
  products: Product[];
  onSelectProduct: (product: Product) => void;
}

export function AiAssistantModal({ isOpen, onClose, products, onSelectProduct }: AiAssistantModalProps) {
  const [query, setQuery] = useState('');
  const [messages, setMessages] = useState<Array<{ role: 'user' | 'assistant'; text: string }>>([
    { role: 'assistant', text: 'Hello! I am your Vortex AI Stylist. Looking for an Agbada for a wedding, or a casual Ankara outfit? Tell me what you need!' }
  ]);
  const [recommended, setRecommended] = useState<Product[]>([]);

  if (!isOpen) return null;

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    const userText = query;
    const newMessages = [...messages, { role: 'user' as const, text: userText }];
    setMessages(newMessages);
    setQuery('');

    const lower = userText.toLowerCase();
    const matched = products.filter(p => 
      p.category.toLowerCase().includes(lower) || 
      p.name.toLowerCase().includes(lower) ||
      p.description.toLowerCase().includes(lower)
    );

    const results = matched.length > 0 ? matched : products.slice(0, 2);
    setRecommended(results);

    setTimeout(() => {
      setMessages([
        ...newMessages,
        { 
          role: 'assistant', 
          text: `Based on your request for "${userText}", I found these top Nigerian styles tailored just for you:` 
        }
      ]);
    }, 500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div className="flex h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl">
        <div className="flex items-center justify-between bg-emerald-900 px-6 py-4 text-white">
          <div className="flex items-center space-x-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500 text-lg font-bold">🤖</span>
            <div>
              <h2 className="font-bold text-lg">Vortex AI Style Assistant</h2>
              <p className="text-xs text-emerald-200">Powered by Vortex Intelligence</p>
            </div>
          </div>
          <button onClick={onClose} className="rounded-full bg-emerald-800 p-2 text-emerald-200 hover:bg-emerald-700">✕</button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gray-50">
          {messages.map((m, idx) => (
            <div key={idx} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm ${
                m.role === 'user' ? 'bg-emerald-600 text-white' : 'bg-white text-gray-800 shadow-sm border border-gray-100'
              }`}>
                {m.text}
              </div>
            </div>
          ))}

          {recommended.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
              {recommended.map(product => (
                <div key={product.id} onClick={() => { onSelectProduct(product); onClose(); }} className="cursor-pointer bg-white p-3 rounded-xl border border-gray-200 shadow-sm hover:border-emerald-600 transition flex items-center space-x-3">
                  <img src={product.image} alt={product.name} className="h-16 w-16 object-cover rounded-lg" />
                  <div>
                    <h4 className="font-bold text-xs text-gray-900 line-clamp-1">{product.name}</h4>
                    <p className="text-emerald-700 font-extrabold text-xs mt-1">₦{product.price.toLocaleString()}</p>
                    <span className="text-[10px] text-emerald-600 underline mt-1 block">View item →</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <form onSubmit={handleSend} className="border-t bg-white p-4 flex items-center space-x-3">
          <input
            type="text"
            placeholder="Ask AI for outfit suggestions (e.g. wedding Agbada, casual Ankara)..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="flex-1 rounded-xl border border-gray-300 px-4 py-3 text-sm focus:border-emerald-600 focus:outline-none"
          />
          <button type="submit" className="rounded-xl bg-amber-500 px-6 py-3 font-bold text-white shadow hover:bg-amber-600 transition">
            Ask AI
          </button>
        </form>
      </div>
    </div>
  );
}