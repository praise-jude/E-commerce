export interface Product {
  id: string;
  name: string;
  price: number;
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

export interface Order {
  id: string;
  items: CartItem[];
  total: number;
  customerName: string;
  phone: string;
  address: string;
  city: string;
  paymentMethod: 'paystack' | 'flutterwave' | 'cod';
  status: 'Pending' | 'Processing' | 'Delivered';
  createdAt: string;
}

export type Currency = 'NGN' | 'USD';

export interface UserProfile {
  name: string;
  email: string;
  phone: string;
  addresses: string[];
}