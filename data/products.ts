export interface Product {
  id: number;
  name: string;
  brand: string;
  price: number;
  originalPrice?: number;
  rating: number;
  reviews: number;
  image: string;
  category: string;
  description: string;
  sizes: number[];
  colors: { name: string; hex: string }[];
  badge?: string;
  isNew?: boolean;
  isTrending?: boolean;
  isBestSeller?: boolean;
  isLimitedEdition?: boolean;
}

export const products: Product[] = [
  {
    id: 1,
    name: "AeroVolt Runner X",
    brand: "SoleVault",
    price: 189.99,
    originalPrice: 229.99,
    rating: 4.9,
    reviews: 2847,
    image: "/images/sneaker-1.png",
    category: "Running",
    description: "Experience weightless running with our revolutionary AeroVolt cushioning system. Engineered for elite performance with breathable mesh upper and responsive energy return.",
    sizes: [7, 7.5, 8, 8.5, 9, 9.5, 10, 10.5, 11, 12],
    colors: [
      { name: "Arctic White", hex: "#f0f4ff" },
      { name: "Ocean Blue", hex: "#3b82f6" },
      { name: "Storm Gray", hex: "#64748b" },
    ],
    badge: "Best Seller",
    isBestSeller: true,
    isNew: true,
  },
  {
    id: 2,
    name: "Shadow Dunk Elite",
    brand: "SoleVault",
    price: 219.99,
    rating: 4.8,
    reviews: 1923,
    image: "/images/sneaker-2.png",
    category: "Basketball",
    description: "Dominate the court with superior ankle support and explosive cushioning. Premium leather construction meets cutting-edge performance technology.",
    sizes: [8, 8.5, 9, 9.5, 10, 10.5, 11, 11.5, 12, 13],
    colors: [
      { name: "Midnight Black", hex: "#1e293b" },
      { name: "Electric Blue", hex: "#2563eb" },
      { name: "Pure White", hex: "#ffffff" },
    ],
    badge: "Trending",
    isTrending: true,
  },
  {
    id: 3,
    name: "Drift Loafer Pro",
    brand: "SoleVault",
    price: 159.99,
    originalPrice: 199.99,
    rating: 4.7,
    reviews: 3421,
    image: "/images/sneaker-3.png",
    category: "Casual",
    description: "Seamless style meets all-day comfort. Premium suede and mesh construction with memory foam insole for the modern urbanite.",
    sizes: [7, 7.5, 8, 8.5, 9, 9.5, 10, 10.5, 11],
    colors: [
      { name: "Navy Blue", hex: "#1e3a8a" },
      { name: "Slate Gray", hex: "#475569" },
      { name: "Bone White", hex: "#f1f5f9" },
    ],
    isBestSeller: true,
  },
  {
    id: 4,
    name: "Phantom Glide Max",
    brand: "SoleVault",
    price: 199.99,
    rating: 4.9,
    reviews: 4156,
    image: "/images/sneaker-4.png",
    category: "Running",
    description: "Ultra-lightweight design with cloud-like cushioning. ZeroGravity foam technology provides unmatched energy return mile after mile.",
    sizes: [7, 8, 8.5, 9, 9.5, 10, 10.5, 11, 12],
    colors: [
      { name: "Cloud White", hex: "#ffffff" },
      { name: "Silver Mist", hex: "#cbd5e1" },
      { name: "Ice Blue", hex: "#bfdbfe" },
    ],
    badge: "Best Seller",
    isBestSeller: true,
    isTrending: true,
  },
  {
    id: 5,
    name: "Velocity Train X",
    brand: "SoleVault",
    price: 174.99,
    rating: 4.6,
    reviews: 1567,
    image: "/images/sneaker-5.png",
    category: "Training",
    description: "Versatile training shoe built for every workout. Reinforced heel counter and flexible forefoot adapt to any movement pattern.",
    sizes: [7.5, 8, 8.5, 9, 9.5, 10, 10.5, 11, 11.5],
    colors: [
      { name: "Sky Blue", hex: "#7dd3fc" },
      { name: "Pure White", hex: "#ffffff" },
      { name: "Deep Blue", hex: "#1d4ed8" },
    ],
    isNew: true,
  },
  {
    id: 6,
    name: "Apex Rogue Limited",
    brand: "SoleVault",
    price: 349.99,
    rating: 5.0,
    reviews: 892,
    image: "/images/sneaker-6.png",
    category: "Limited Edition",
    description: "Ultra-exclusive limited release. Hand-crafted premium materials with holographic accents. Only 500 pairs worldwide.",
    sizes: [8, 9, 9.5, 10, 10.5, 11],
    colors: [
      { name: "Crimson Shadow", hex: "#dc2626" },
      { name: "Void Black", hex: "#0f172a" },
    ],
    badge: "Limited Edition",
    isLimitedEdition: true,
    isTrending: true,
  },
  {
    id: 7,
    name: "Terrain Force GTX",
    brand: "SoleVault",
    price: 209.99,
    originalPrice: 249.99,
    rating: 4.7,
    reviews: 2134,
    image: "/images/sneaker-7.png",
    category: "Training",
    description: "All-terrain performance shoe with waterproof membrane. Aggressive outsole pattern provides grip on any surface.",
    sizes: [8, 8.5, 9, 9.5, 10, 10.5, 11, 12, 13],
    colors: [
      { name: "Storm Gray", hex: "#64748b" },
      { name: "Teal Rush", hex: "#14b8a6" },
      { name: "Charcoal", hex: "#334155" },
    ],
    isNew: true,
    isBestSeller: true,
  },
  {
    id: 8,
    name: "Retro Wave Classic",
    brand: "SoleVault",
    price: 149.99,
    rating: 4.8,
    reviews: 5678,
    image: "/images/sneaker-8.png",
    category: "Sneakers",
    description: "Timeless design reimagined for today. Vintage-inspired silhouette with modern comfort technology and premium materials.",
    sizes: [6.5, 7, 7.5, 8, 8.5, 9, 9.5, 10, 10.5, 11, 12],
    colors: [
      { name: "Pastel Blue", hex: "#93c5fd" },
      { name: "Cream White", hex: "#fefce8" },
      { name: "Dusty Rose", hex: "#fda4af" },
    ],
    badge: "Best Seller",
    isBestSeller: true,
  },
];

export const categories = [
  { name: "All", icon: "🏷️", count: products.length },
  { name: "Running", icon: "🏃", count: products.filter(p => p.category === "Running").length },
  { name: "Sneakers", icon: "👟", count: products.filter(p => p.category === "Sneakers").length },
  { name: "Basketball", icon: "🏀", count: products.filter(p => p.category === "Basketball").length },
  { name: "Casual", icon: "✨", count: products.filter(p => p.category === "Casual").length },
  { name: "Training", icon: "💪", count: products.filter(p => p.category === "Training").length },
  { name: "Limited Edition", icon: "🔥", count: products.filter(p => p.category === "Limited Edition").length },
];

export const testimonials = [
  {
    id: 1,
    name: "Alex Morgan",
    avatar: "AM",
    role: "Professional Athlete",
    rating: 5,
    text: "The AeroVolt Runners changed my training completely. The cushioning is unreal — it feels like running on clouds. Best investment I've made.",
  },
  {
    id: 2,
    name: "Sarah Chen",
    avatar: "SC",
    role: "Fitness Influencer",
    rating: 5,
    text: "I've tried every brand out there, and SoleVault consistently delivers the best blend of style and performance. My audience loves them too!",
  },
  {
    id: 3,
    name: "Marcus Williams",
    avatar: "MW",
    role: "Sneaker Collector",
    rating: 5,
    text: "The Limited Edition Apex Rogue is a masterpiece. The craftsmanship, the materials, the attention to detail — absolutely premium in every way.",
  },
  {
    id: 4,
    name: "Emily Rodriguez",
    avatar: "ER",
    role: "Marathon Runner",
    rating: 5,
    text: "Finished my first sub-3:30 marathon in the Phantom Glide Max. The energy return is incredible. These shoes genuinely make you faster.",
  },
];
