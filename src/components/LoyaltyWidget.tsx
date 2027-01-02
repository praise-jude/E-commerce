import React, { useState } from 'react';

interface LoyaltyWidgetProps {
  isOpen: boolean;
  onClose: () => void;
}

export function LoyaltyWidget({ isOpen, onClose }: LoyaltyWidgetProps) {
  const [copied, setCopied] = useState(false);
  const referralLink = 'https://vortex-nigeria.com/ref/OLUWA77';

  if (!isOpen) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(referralLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl">
        <div className="bg-gradient-to-r from-amber-500 to-amber-600 p-6 text-white text-center relative">
          <button onClick={onClose} className="absolute right-4 top-4 rounded-full bg-black/20 p-2 text-white hover:bg-black/40">✕</button>
          <span className="text-4xl">👑</span>
          <h2 className="text-xl font-black mt-2">Vortex Royal Rewards</h2>
          <p className="text-xs text-amber-100 mt-1">Earn points and free delivery in Nigeria</p>
        </div>

        <div className="p-6 space-y-6">
          <div className="bg-emerald-50 rounded-2xl p-4 border border-emerald-100 flex items-center justify-between">
            <div>
              <p className="text-xs text-emerald-800 font-medium">Your Loyalty Balance</p>
              <h3 className="text-2xl font-black text-emerald-900 mt-0.5">750 Points</h3>
              <p className="text-[10px] text-emerald-700 mt-1">Worth ₦7,500 in instant store discounts</p>
            </div>
            <button onClick={() => alert('Points converted to ₦7,500 voucher!')} className="rounded-xl bg-emerald-700 px-4 py-2.5 text-xs font-bold text-white shadow hover:bg-emerald-800">
              Redeem
            </button>
          </div>

          <div>
            <h4 className="font-bold text-sm text-gray-900">Refer Friends, Earn ₦2,000</h4>
            <p className="text-xs text-gray-500 mt-1">Share your unique link with friends in Lagos, Abuja & across Nigeria. You both get ₦2,000 off!</p>
            
            <div className="mt-3 flex items-center space-x-2">
              <input type="text" readOnly value={referralLink} className="flex-1 rounded-xl bg-gray-100 border border-gray-200 px-3 py-2 text-xs text-gray-600 focus:outline-none" />
              <button onClick={handleCopy} className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700 transition">
                {copied ? 'Copied! ✅' : 'Copy'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}