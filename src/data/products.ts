import { Product } from '../types';

export const PRODUCTS: Product[] = [
  {
    id: 'ngr-1',
    name: 'Royal Navy Blue Agbada Set',
    price: 45000,
    originalPrice: 55000,
    image: 'https://images.unsplash.com/photo-1617137984095-74e4e5e3613f?auto=format&fit=crop&q=80&w=800',
    category: 'Agbada',
    description: 'Exquisite 3-piece traditional Agbada crafted with premium damask fabric, featuring detailed golden embroidery.',
    sizes: ['M', 'L', 'XL', 'XXL'],
    colors: ['Navy Blue', 'White', 'Gold'],
    inStock: true,
    rating: 4.9,
    reviewsCount: 38
  },
  {
    id: 'ngr-2',
    name: 'Modern Ankara Print Two-Piece',
    price: 22500,
    originalPrice: 28000,
    image: 'https://images.unsplash.com/photo-1589810645677-621b0e704044?auto=format&fit=crop&q=80&w=800',
    category: 'Ankara',
    description: 'Vibrant contemporary Ankara print shirt and matching trousers designed for casual outings and Owambe parties.',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: ['Multicolor Red', 'Blue Geometric'],
    inStock: true,
    rating: 4.7,
    reviewsCount: 24
  },
  {
    id: 'ngr-3',
    name: 'Lagos Streetwear Oversized Hoodie',
    price: 18000,
    image: 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&q=80&w=800',
    category: 'Streetwear',
    description: 'Heavyweight cotton fleece hoodie with minimalist embroidery. Perfect for the Lagos evening breeze.',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: ['Black', 'Olive Green', 'Charcoal'],
    inStock: true,
    rating: 4.8,
    reviewsCount: 52
  },
  {
    id: 'ngr-4',
    name: 'Executive Senator Kaftan Style',
    price: 32000,
    originalPrice: 38000,
    image: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&q=80&w=800',
    category: 'Kaftan',
    description: 'Clean-cut long sleeve Senator wear made with breathable Italian wool blend fabric.',
    sizes: ['M', 'L', 'XL', 'XXL'],
    colors: ['Pure White', 'Slate Grey', 'Deep Black'],
    inStock: true,
    rating: 4.9,
    reviewsCount: 45
  },
  {
    id: 'ngr-5',
    name: 'Ankara Maxi Wrap Dress',
    price: 25000,
    image: 'https://images.unsplash.com/photo-1596783077751-2487e4152702?auto=format&fit=crop&q=80&w=800',
    category: 'Ankara',
    description: 'Stunning floor-length wrap dress featuring bold African wax prints tailored to fit all body shapes elegantly.',
    sizes: ['S', 'M', 'L'],
    colors: ['Yellow Sunburst', 'Emerald Green'],
    inStock: true,
    rating: 4.6,
    reviewsCount: 19
  },
  {
    id: 'ngr-6',
    name: 'Urban Urban Cargo Pants & Tee',
    price: 20000,
    originalPrice: 24000,
    image: 'https://images.unsplash.com/photo-1516257984-b1b4d707412e?auto=format&fit=crop&q=80&w=800',
    category: 'Streetwear',
    description: 'Multi-pocket utility cargo trousers paired with a comfortable premium cotton graphic t-shirt.',
    sizes: ['M', 'L', 'XL'],
    colors: ['Khaki', 'Black', 'Camouflage'],
    inStock: true,
    rating: 4.5,
    reviewsCount: 31
  }
];