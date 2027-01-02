import React, { useState } from 'react';
import { X, ShieldCheck, CreditCard } from 'lucide-react';
import { CartItem, Currency, ShippingAddress, Order } from '../types';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  items?: CartItem[];
  cart?: CartItem[];
  currency?: Currency;
  onOrderSuccess?: (order: Order) => void;
  onCompleteOrder?: (orderData: {
    customerName: string;
    phone: string;
    address: string;
    city: string;
    paymentMethod: 'paystack' | 'flutterwave' | 'cod';
  }) => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  isOpen,
  onClose,
  items: propsItems,
  cart,
  currency = 'NGN',
  onOrderSuccess,
  onCompleteOrder,
}) => {
  const items = propsItems || cart || [];
  const [step, setStep] = useState<'shipping' | 'payment'>('shipping');
  const [gateway, setGateway] = useState<'paystack' | 'flutterwave'>('paystack');
  const [loading, setLoading] = useState(false);
  const [shipping, setShipping] = useState<ShippingAddress>({
    fullName: 'Oluwaseun Adebayo',
    email: 'oluwaseun@example.com',
    phone: '+234 803 123 4567',
    address: '15 Admiralty Way, Lekki Phase 1',
    city: 'Lagos',
    state: 'Lagos',
    country: 'Nigeria',
  });

  if (!isOpen) return null;

  const totalNGN = items.reduce((sum, item) => sum + (item.product.priceNGN || item.product.price) * item.quantity, 0);
  const totalUSD = items.reduce((sum, item) => sum + (item.product.priceUSD || item.product.price) * item.quantity, 0);

  const handleSubmitShipping = (e: React.FormEvent) => {
    e.preventDefault();
    setStep('payment');
  };

  const handlePay = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      if (onCompleteOrder) {
        onCompleteOrder({
          customerName: shipping.fullName,
          phone: shipping.phone,
          address: shipping.address,
          city: shipping.city,
          paymentMethod: gateway,
        });
      } else if (onOrderSuccess) {
        const newOrder: Order = {
          id: 'ORD-' + Math.floor(100000 + Math.random() * 900000),
          items: [...items],
          totalNGN,
          totalUSD,
          currency,
          gateway,
          paymentMethod: gateway,
          status: 'Processing',
          date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
          shipping,
        };
        onOrderSuccess(newOrder);
      }
      onClose();
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
        <div className="fixed inset-0 transition-opacity bg-black bg-opacity-50" onClick={onClose} />
        <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
          <div className="flex items-center justify-between px-6 py-4 bg-gray-50 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900 flex items-center space-x-2">
              <ShieldCheck className="w-5 h-5 text-emerald-600" />
              <span>Secure Checkout ({gateway === 'paystack' ? 'Paystack' : 'Flutterwave'})</span>
            </h3>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-500">
              <X className="w-6 h-6" />
            </button>
          </div>

          <div className="px-6 py-4">
            {step === 'shipping' ? (
              <form onSubmit={handleSubmitShipping} className="space-y-4">
                <h4 className="font-medium text-gray-900">Shipping Information</h4>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Full Name</label>
                  <input
                    type="text"
                    required
                    value={shipping.fullName}
                    onChange={(e) => setShipping({ ...shipping, fullName: e.target.value })}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:ring-emerald-500 focus:border-emerald-500 sm:text-sm"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Email</label>
                    <input
                      type="email"
                      required
                      value={shipping.email}
                      onChange={(e) => setShipping({ ...shipping, email: e.target.value })}
                      className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:ring-emerald-500 focus:border-emerald-500 sm:text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Phone</label>
                    <input
                      type="text"
                      required
                      value={shipping.phone}
                      onChange={(e) => setShipping({ ...shipping, phone: e.target.value })}
                      className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:ring-emerald-500 focus:border-emerald-500 sm:text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Street Address</label>
                  <input
                    type="text"
                    required
                    value={shipping.address}
                    onChange={(e) => setShipping({ ...shipping, address: e.target.value })}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:ring-emerald-500 focus:border-emerald-500 sm:text-sm"
                  />
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">City</label>
                    <input
                      type="text"
                      required
                      value={shipping.city}
                      onChange={(e) => setShipping({ ...shipping, city: e.target.value })}
                      className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:ring-emerald-500 focus:border-emerald-500 sm:text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">State</label>
                    <input
                      type="text"
                      required
                      value={shipping.state}
                      onChange={(e) => setShipping({ ...shipping, state: e.target.value })}
                      className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:ring-emerald-500 focus:border-emerald-500 sm:text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Country</label>
                    <input
                      type="text"
                      required
                      value={shipping.country}
                      onChange={(e) => setShipping({ ...shipping, country: e.target.value })}
                      className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:ring-emerald-500 focus:border-emerald-500 sm:text-sm"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="w-full mt-6 py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-emerald-600 hover:bg-emerald-700"
                >
                  Continue to Payment
                </button>
              </form>
            ) : (
              <div className="space-y-6">
                <div>
                  <h4 className="font-medium text-gray-900 mb-3">Choose Payment Gateway</h4>
                  <div className="grid grid-cols-2 gap-4">
                    <button
                      type="button"
                      onClick={() => setGateway('paystack')}
                      className={`p-4 border rounded-lg flex flex-col items-center justify-center space-y-2 ${
                        gateway === 'paystack' ? 'border-emerald-600 bg-emerald-50 text-emerald-700' : 'border-gray-200 text-gray-700'
                      }`}
                    >
                      <CreditCard className="w-6 h-6" />
                      <span className="font-medium">Paystack</span>
                      <span className="text-xs text-gray-500">Cards, USSD, Bank Transfer</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setGateway('flutterwave')}
                      className={`p-4 border rounded-lg flex flex-col items-center justify-center space-y-2 ${
                        gateway === 'flutterwave' ? 'border-emerald-600 bg-emerald-50 text-emerald-700' : 'border-gray-200 text-gray-700'
                      }`}
                    >
                      <CreditCard className="w-6 h-6" />
                      <span className="font-medium">Flutterwave</span>
                      <span className="text-xs text-gray-500">Global & Local Payments</span>
                    </button>
                  </div>
                </div>

                <div className="bg-gray-50 p-4 rounded-md">
                  <div className="flex justify-between text-sm text-gray-600 mb-1">
                    <span>Items Total:</span>
                    <span>{currency === 'NGN' ? `₦${totalNGN.toLocaleString()}` : `$${totalUSD.toFixed(2)}`}</span>
                  </div>
                  <div className="flex justify-between text-base font-bold text-gray-900 pt-2 border-t border-gray-200">
                    <span>Total Amount:</span>
                    <span>{currency === 'NGN' ? `₦${totalNGN.toLocaleString()}` : `$${totalUSD.toFixed(2)}`}</span>
                  </div>
                </div>

                <div className="flex space-x-3">
                  <button
                    type="button"
                    onClick={() => setStep('shipping')}
                    className="w-1/3 py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    disabled={loading}
                    onClick={handlePay}
                    className="w-2/3 py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-emerald-600 hover:bg-emerald-700 flex justify-center items-center space-x-2"
                  >
                    {loading ? (
                      <span>Processing Payment...</span>
                    ) : (
                      <span>Pay {currency === 'NGN' ? `₦${totalNGN.toLocaleString()}` : `$${totalUSD.toFixed(2)}`}</span>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};