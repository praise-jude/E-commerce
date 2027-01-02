export interface Product {
  id: string;
  name: string;
  price: number;
  priceNGN: number;
  priceUSD: number;
  originalPrice?: number;
  image: string;
  category: string;
  description: string;
  sizes: string[];
  colors: string[];
  inStock: boolean;
  rating?: number;
  reviewsCount?: number;
}

export interface CartItem {
  product: Product;
  quantity: number;
  selectedSize: string;
  selectedColor: string;
}

export interface ShippingAddress {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  country: string;
}

export interface Order {
  id: string;
  items: CartItem[];
  totalNGN: number;
  totalUSD: number;
  total?: number;
  currency?: Currency;
  gateway?: 'paystack' | 'flutterwave';
  paymentMethod?: 'paystack' | 'flutterwave' | 'cod';
  status: 'success' | 'Pending' | 'Processing' | 'Delivered';
  date: string;
  createdAt?: string;
  shipping?: ShippingAddress;
  customerName?: string;
  phone?: string;
  address?: string;
  city?: string;
}

export type Currency = 'NGN' | 'USD';

export interface UserProfile {
  name: string;
  email: string;
  phone: string;
  addresses: string[];
}