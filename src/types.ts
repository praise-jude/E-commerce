export interface Product {
  id: string;
  name: string;
  price: number;
  priceNGN: number;
  priceUSD: number;
  originalPrice?: number | null;
  image: string;
  category: string;
  description: string;
  sizes: string[];
  colors: string[];
  inStock: boolean;
  rating?: number | null;
  reviewsCount?: number | null;
}

export interface CartItem {
  product: Product;
  quantity: number;
  selectedSize: string;
  selectedColor: string;
}

export type Currency = 'NGN' | 'USD';
export type PaymentMethod = 'paystack' | 'transfer' | 'cod';
export type OrderStatus = 'awaiting_payment' | 'paid' | 'processing' | 'shipped' | 'delivered' | 'cancelled';

export interface StoreInfo {
  usdRate: number;
  deliveryFee: number;
  freeDeliveryOver: number;
  whatsapp: string;
  payments: Record<PaymentMethod, boolean>;
}

export interface OrderLine {
  id: string;
  name: string;
  image: string;
  size: string;
  color: string;
  qty: number;
  price: number;
}

export interface Order {
  id: string;
  createdAt: string;
  updatedAt?: string | null;
  status: OrderStatus;
  payment: PaymentMethod;
  items: OrderLine[];
  subtotal: number;
  delivery: number;
  total: number;
  paidAt: string | null;
  name: string;
  city: string;
  // Only in the Admin Control Center:
  email?: string;
  phone?: string;
  address?: string;
  state?: string;
  country?: string;
  note?: string;
  payRef?: string | null;
}

export interface Customer {
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  country: string;
}

export const CATEGORIES = ['Ankara', 'Agbada', 'Kaftan', 'Streetwear'];

export const STATUS_LABEL: Record<OrderStatus, string> = {
  awaiting_payment: 'Awaiting payment',
  paid: 'Paid',
  processing: 'Being prepared',
  shipped: 'On the way',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

export const STATUS_STYLE: Record<OrderStatus, string> = {
  awaiting_payment: 'bg-amber-100 text-amber-800',
  paid: 'bg-sky-100 text-sky-800',
  processing: 'bg-violet-100 text-violet-800',
  shipped: 'bg-blue-100 text-blue-800',
  delivered: 'bg-emerald-100 text-emerald-800',
  cancelled: 'bg-gray-200 text-gray-700',
};

export const PAYMENT_LABEL: Record<PaymentMethod, string> = {
  paystack: 'Card or bank app (Paystack)',
  transfer: 'Bank transfer',
  cod: 'Pay on delivery',
};

export const naira = (n: number) => `₦${Math.round(n).toLocaleString('en-NG')}`;
export const money = (ngn: number, currency: Currency, rate: number) =>
  currency === 'NGN'
    ? naira(ngn)
    : `$${(ngn / Math.max(1, rate)).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
