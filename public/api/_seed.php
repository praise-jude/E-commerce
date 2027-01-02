<?php
if (realpath((string) ($_SERVER['SCRIPT_FILENAME'] ?? '')) === __FILE__) { http_response_code(404); exit; }
// The first products, put in the database the first time the shop runs. After that the admin manages them.
return [
  ['id' => 'ngr-1', 'name' => 'Royal Navy Blue Agbada Set', 'price' => 45000, 'was' => 55000, 'category' => 'Agbada',
   'image' => 'https://images.unsplash.com/photo-1617137984095-74e4e5e3613f?auto=format&fit=crop&q=80&w=800',
   'description' => 'Exquisite 3-piece traditional Agbada crafted with premium damask fabric, featuring detailed golden embroidery.',
   'sizes' => ['M', 'L', 'XL', 'XXL'], 'colors' => ['Navy Blue', 'White', 'Gold'], 'rating' => 4.9, 'reviews' => 38],
  ['id' => 'ngr-2', 'name' => 'Modern Ankara Print Two-Piece', 'price' => 22500, 'was' => 28000, 'category' => 'Ankara',
   'image' => 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&q=80&w=800',
   'description' => 'Vibrant contemporary Ankara print shirt and matching trousers designed for casual outings and Owambe parties.',
   'sizes' => ['S', 'M', 'L', 'XL'], 'colors' => ['Multicolor Red', 'Blue Geometric'], 'rating' => 4.7, 'reviews' => 24],
  ['id' => 'ngr-3', 'name' => 'Lagos Streetwear Oversized Hoodie', 'price' => 18000, 'was' => null, 'category' => 'Streetwear',
   'image' => 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&q=80&w=800',
   'description' => 'Heavyweight cotton fleece hoodie with minimalist embroidery. Perfect for the Lagos evening breeze.',
   'sizes' => ['S', 'M', 'L', 'XL'], 'colors' => ['Black', 'Olive Green', 'Charcoal'], 'rating' => 4.8, 'reviews' => 52],
  ['id' => 'ngr-4', 'name' => 'Executive Senator Kaftan Style', 'price' => 32000, 'was' => 38000, 'category' => 'Kaftan',
   'image' => 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&q=80&w=800',
   'description' => 'Clean-cut long sleeve Senator wear made with breathable Italian wool blend fabric.',
   'sizes' => ['M', 'L', 'XL', 'XXL'], 'colors' => ['Pure White', 'Slate Grey', 'Deep Black'], 'rating' => 4.9, 'reviews' => 45],
  ['id' => 'ngr-5', 'name' => 'Ankara Maxi Wrap Dress', 'price' => 25000, 'was' => null, 'category' => 'Ankara',
   'image' => 'https://images.unsplash.com/photo-1596783077751-2487e4152702?auto=format&fit=crop&q=80&w=800',
   'description' => 'Stunning floor-length wrap dress featuring bold African wax prints tailored to fit all body shapes elegantly.',
   'sizes' => ['S', 'M', 'L'], 'colors' => ['Yellow Sunburst', 'Emerald Green'], 'rating' => 4.6, 'reviews' => 19],
  ['id' => 'ngr-6', 'name' => 'Urban Cargo Pants & Tee', 'price' => 20000, 'was' => 24000, 'category' => 'Streetwear',
   'image' => 'https://images.unsplash.com/photo-1516257984-b1b4d707412e?auto=format&fit=crop&q=80&w=800',
   'description' => 'Multi-pocket utility cargo trousers paired with a comfortable premium cotton graphic t-shirt.',
   'sizes' => ['M', 'L', 'XL'], 'colors' => ['Khaki', 'Black', 'Camouflage'], 'rating' => 4.5, 'reviews' => 31],
];
