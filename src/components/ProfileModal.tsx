import React, { useState } from 'react';
import { X, Package, MapPin, User as UserIcon } from 'lucide-react';
import { Order, Currency, UserProfile } from '../types';

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  orders: Order[];
  currency?: Currency;
  userProfile?: UserProfile;
}

export const ProfileModal: React.FC<ProfileModalProps> = ({
  isOpen,
  onClose,
  orders,
  currency = 'NGN',
  userProfile,
}) => {
  const [activeTab, setActiveTab] = useState<'orders' | 'addresses'>('orders');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
        <div className="fixed inset-0 transition-opacity bg-black bg-opacity-50" onClick={onClose} />
        <div className="inline-block align-bottom bg-white rounded-xl text-left overflow-hidden shadow-2xl transform transition-all sm:my-8 sm:align-middle sm:max-w-xl sm:w-full">
          <div className="flex items-center justify-between px-6 py-4 bg-gray-50 border-b border-gray-200">
            <div className="flex items-center space-x-2">
              <UserIcon className="w-5 h-5 text-emerald-600" />
              <h3 className="text-lg font-medium text-gray-900">My Account</h3>
            </div>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-500">
              <X className="w-6 h-6" />
            </button>
          </div>

          <div className="flex border-b border-gray-200 px-6 bg-gray-50/50">
            <button
              onClick={() => setActiveTab('orders')}
              className={`py-3 px-4 text-sm font-medium border-b-2 flex items-center space-x-2 ${
                activeTab === 'orders' ? 'border-emerald-600 text-emerald-600' : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <Package className="w-4 h-4" />
              <span>Order History ({orders.length})</span>
            </button>
            <button
              onClick={() => setActiveTab('addresses')}
              className={`py-3 px-4 text-sm font-medium border-b-2 flex items-center space-x-2 ${
                activeTab === 'addresses' ? 'border-emerald-600 text-emerald-600' : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <MapPin className="w-4 h-4" />
              <span>Saved Addresses</span>
            </button>
          </div>

          <div className="px-6 py-6 max-h-96 overflow-y-auto">
            {activeTab === 'orders' ? (
              orders.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <Package className="w-12 h-12 mx-auto text-gray-300 mb-2" />
                  <p>No orders placed yet.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {orders.map((order) => (
                    <div key={order.id} className="border border-gray-200 rounded-lg p-4 bg-gray-50">
                      <div className="flex justify-between items-center mb-2">
                        <span className="font-bold text-emerald-600">{order.id}</span>
                        <span className="text-xs bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full font-medium uppercase">
                          {order.status} {order.gateway ? `(${order.gateway})` : ''}
                        </span>
                      </div>
                      <div className="text-xs text-gray-500 mb-2">Ordered on {order.createdAt || order.date || 'Recent'}</div>
                      <div className="divide-y divide-gray-200">
                        {order.items.map((item, idx) => (
                          <div key={idx} className="py-2 flex justify-between text-sm">
                            <span>{item.product.name} (x{item.quantity})</span>
                            <span className="font-medium">
                              {currency === 'NGN'
                                ? `₦${((item.product.priceNGN || item.product.price) * item.quantity).toLocaleString()}`
                                : `$${((item.product.priceUSD || item.product.price) * item.quantity).toFixed(2)}`}
                            </span>
                          </div>
                        ))}
                      </div>
                      <div className="mt-3 pt-2 border-t border-gray-200 flex justify-between font-bold text-sm">
                        <span>Total Paid:</span>
                        <span>
                          {currency === 'NGN'
                            ? `₦${(order.totalNGN ?? order.total ?? 0).toLocaleString()}`
                            : `$${(order.totalUSD ?? order.total ?? 0).toFixed(2)}`}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )
            ) : (
              <div className="space-y-4">
                <div className="border border-emerald-200 bg-emerald-50/50 rounded-lg p-4">
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-bold text-gray-950">{userProfile?.name || 'Oluwaseun Adebayo'} (Default)</span>
                    <span className="text-xs bg-emerald-600 text-white px-2 py-0.5 rounded">Primary</span>
                  </div>
                  <p className="text-sm text-gray-600">{userProfile?.addresses?.[0] || '15 Admiralty Way, Lekki Phase 1'}</p>
                  <p className="text-sm text-gray-600">Lagos, Lagos, Nigeria</p>
                  <p className="text-sm text-gray-500 mt-1">Phone: {userProfile?.phone || '+234 803 123 4567'}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};