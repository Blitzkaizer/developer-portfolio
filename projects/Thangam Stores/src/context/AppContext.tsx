import React, { createContext, useContext, useState, useEffect } from 'react';
import cricketStadium from '../assets/cricket_stadium.jpg';
import bmwImage from '../assets/BMW.jpg';

// Product type definition with priceTrend metrics
export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  originalPrice: number;
  rating: number;
  reviewsCount: number;
  image: string;
  description: string;
  weight: string;
  tags: string[];
  priceTrend?: {
    direction: 'up' | 'down' | 'stable';
    percentage: number;
  };
}

// Cart Item definition
export interface CartItem {
  product: Product;
  quantity: number;
}

// User Profile definition
export interface UserProfile {
  name: string;
  phone: string;
  address: string;
  pincode: string;
}

// Chat Message definition
export interface ChatMessage {
  id: string;
  sender: 'user' | 'bot';
  text: string;
  products?: Product[];
}

// Pantry Item definition
export interface PantryItem {
  id: string;
  name: string;
  level: number; // 0 to 100
  productId: string;
  category: string;
  unit: string;
}

// Merchandising Theme definition
export interface MerchandisingTheme {
  id: 'fit_journey' | 'late_night' | 'brunch_feast';
  title: string;
  videoUrl: string; // Simulated video placeholder
  posterUrl: string; // High-quality backdrop image
  tagline: string;
  description: string;
  primaryProductIds: string[];
}

// Context state signature
interface AppContextType {
  products: Product[];
  categories: string[];
  cart: CartItem[];
  cartCount: number;
  cartTotal: number;
  user: UserProfile | null;
  currentScreen: 'auth' | 'home' | 'pdp' | 'cart' | 'pantry';
  selectedProductId: string | null;
  activeTheme: MerchandisingTheme;
  chatMessages: ChatMessage[];
  isChatLoading: boolean;
  isChatOpen: boolean;
  pincodeChecked: boolean;
  pincodeError: string | null;
  deliveryMinutes: number;
  thangamApiKey: string | null;
  isSubscribed: boolean;
  wheelDiscount: number;
  selectedCategory: string | null;
  pantryItems: PantryItem[];
  
  // Actions
  login: (name: string, phone: string) => void;
  logout: () => void;
  setScreen: (screen: 'auth' | 'home' | 'pdp' | 'cart' | 'pantry') => void;
  setSelectedProductId: (id: string | null) => void;
  addToCart: (productId: string) => void;
  removeFromCart: (productId: string) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  switchTheme: (themeId: 'fit_journey' | 'late_night' | 'brunch_feast') => void;
  toggleChat: (open?: boolean) => void;
  sendChatMessage: (text: string) => void;
  verifyPincode: (pincode: string) => boolean;
  setThangamApiKey: (key: string | null) => void;
  setIsSubscribed: (sub: boolean) => void;
  setWheelDiscount: (discount: number) => void;
  setSelectedCategory: (category: string | null) => void;
  updateAddress: (address: string, pincode?: string) => void;
  refillPantryItem: (productId: string) => void;
  refillAllLow: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

// 16 Categories (Paan, Vegetables, Meat, and Pet Care removed. Milk/Dairy cleaned to Bread, Eggs & Paneer)
const CATEGORIES = [
  'Bread, Eggs & Paneer',
  'Cold Drinks & Juices',
  'Snacks & Munchies',
  'Breakfast & Instant Food',
  'Sweet Tooth',
  'Bakery & Biscuits',
  'Tea & Coffee',
  'Atta, Rice & Dal',
  'Masala, Oil & More',
  'Sauces & Spreads',
  'Organic & Healthy Living',
  'Baby Care',
  'Pharma & Wellness',
  'Cleaning Essentials',
  'Home & Office',
  'Personal Care'
];

// Seed-based dynamic daily price generator to simulate live marketplace adjustments for staples and oils
const getDynamicPrice = (productId: string, basePrice: number) => {
  const now = new Date();
  const day = now.getDate(); // 1-31
  const month = now.getMonth(); // 0-11
  const year = now.getFullYear();

  // Create seed based on date values and product character codes
  let seed = day + month * 31 + (year - 2026) * 365;
  for (let i = 0; i < productId.length; i++) {
    seed += productId.charCodeAt(i);
  }

  // Fluctuate prices deterministically between -15% and +15% based on day
  const percentChange = ((seed % 31) - 15) / 100;
  const price = Math.round(basePrice * (1 + percentChange));
  
  const direction = percentChange < -0.02 ? 'down' : percentChange > 0.02 ? 'up' : 'stable';
  const percentage = Math.abs(Math.round(percentChange * 100));

  return {
    price: price > 5 ? price : 5, // minimum price ₹5
    trend: { direction: direction as 'up' | 'down' | 'stable', percentage }
  };
};

// Rich Premium Product Catalog - Featuring top Indian brands for Provisions
const MOCK_PRODUCTS: Product[] = [
  // 1. Bread, Eggs & Paneer (No milk products except Paneer)
  {
    id: 'egg-1',
    name: 'Henko free-range Organic Brown Eggs',
    category: 'Bread, Eggs & Paneer',
    price: 95,
    originalPrice: 110,
    rating: 4.8,
    reviewsCount: 512,
    image: 'https://www.bbassets.com/media/uploads/p/l/40309545_2-kenko-brown-eggs.jpg',
    description: 'Farm-fresh brown eggs packed with protein and omega-3 nutrients.',
    weight: '6 units',
    tags: ['eggs', 'breakfast', 'protein', 'healthy', 'brunch_feast']
  },
  {
    id: 'bread-1',
    name: 'English Oven Whole Wheat Bread',
    category: 'Bread, Eggs & Paneer',
    price: 50,
    originalPrice: 55,
    rating: 4.7,
    reviewsCount: 840,
    image: 'https://www.bbassets.com/media/uploads/p/l/40111559_9-english-oven-100-whole-wheat.jpg',
    description: 'Freshly baked soft whole wheat brown bread. Perfect toast companion.',
    weight: '400g',
    tags: ['bread', 'breakfast', 'fresh', 'brunch_feast']
  },
  {
    id: 'bread-2',
    name: 'English Oven Gourmet Garlic Bread',
    category: 'Bread, Eggs & Paneer',
    price: 45,
    originalPrice: 50,
    rating: 4.6,
    reviewsCount: 320,
    image: 'https://www.bbassets.com/media/uploads/p/l/40200915_2-english-oven-garlic-bread.jpg',
    description: 'Gourmet garlic bread seasoned with parsley flakes. Warm and serve.',
    weight: '200g',
    tags: ['bread', 'garlic', 'fresh']
  },
  {
    id: 'paneer-1',
    name: 'Milky Mist Premium Fresh Paneer',
    category: 'Bread, Eggs & Paneer',
    price: 90,
    originalPrice: 100,
    rating: 4.9,
    reviewsCount: 940,
    image: 'https://www.bbassets.com/media/uploads/p/l/40003150_5-milky-mist-paneer-premium-fresh.jpg',
    description: 'Fresh, soft, and protein-rich dairy paneer blocks. Ideal for Chennai home curries.',
    weight: '200g',
    tags: ['paneer', 'milk', 'protein', 'fresh', 'brunch_feast']
  },
  {
    id: 'paneer-2',
    name: 'Amul Fresh Paneer Block',
    category: 'Bread, Eggs & Paneer',
    price: 85,
    originalPrice: 95,
    rating: 4.8,
    reviewsCount: 1120,
    image: 'https://www.bbassets.com/media/uploads/p/l/40329265_2-amul-fresh-paneer-block.jpg',
    description: 'Soft paneer made from pure pasteurized milk. Hygienically packed to retain freshness.',
    weight: '200g',
    tags: ['paneer', 'amul', 'protein', 'fresh']
  },
  {
    id: 'butter-amul',
    name: 'Amul Pasteurised Butter',
    category: 'Bread, Eggs & Paneer',
    price: 275,
    originalPrice: 285,
    rating: 4.9,
    reviewsCount: 3820,
    image: 'https://www.bbassets.com/media/uploads/p/l/104864_8-amul-butter.jpg',
    description: 'Deliciously creamy pasteurized butter made from pure milk fat. Ideal for toast, sandwiches, and baking.',
    weight: '500g',
    tags: ['butter', 'amul', 'breakfast', 'dairy', 'brunch_feast']
  },
  {
    id: 'bread-3',
    name: 'Modern Family Special Sandwich Bread',
    category: 'Bread, Eggs & Paneer',
    price: 40,
    originalPrice: 45,
    rating: 4.5,
    reviewsCount: 620,
    image: 'https://www.bbassets.com/media/uploads/p/l/40058807_10-modern-family-special-bread-with-added-vitamins.jpg',
    description: 'Soft white sandwich bread loaf, baked fresh daily by Modern.',
    weight: '450g',
    tags: ['bread', 'breakfast', 'fresh']
  },
  {
    id: 'batter-1',
    name: 'iD Fresh Idly Dosa Batter',
    category: 'Bread, Eggs & Paneer',
    price: 90,
    originalPrice: 100,
    rating: 4.9,
    reviewsCount: 3820,
    image: 'https://www.bbassets.com/media/uploads/p/l/271205_17-id-fresho-idly-dosa-batter.jpg',
    description: 'Naturally fermented home-style batter. Zero soda or preservatives.',
    weight: '1kg',
    tags: ['batter', 'idli', 'dosa', 'breakfast', 'fresh']
  },

  // 2. Cold Drinks & Juices
  {
    id: 'drink-pepsi',
    name: 'Pepsi Cola Soft Drink',
    category: 'Cold Drinks & Juices',
    price: 45,
    originalPrice: 50,
    rating: 4.8,
    reviewsCount: 1420,
    image: 'https://www.bbassets.com/media/uploads/p/l/40094179_9-pepsi-soft-drink.jpg',
    description: 'Refreshing carbonated soft drink to spark matches and chill vibes.',
    weight: '750ml',
    tags: ['pepsi', 'drink', 'beverage', 'cold', 'late_night']
  },
  {
    id: 'drink-coke',
    name: 'Coca-Cola Original Taste',
    category: 'Cold Drinks & Juices',
    price: 45,
    originalPrice: 50,
    rating: 4.8,
    reviewsCount: 1890,
    image: 'https://www.bbassets.com/media/uploads/p/l/251037_14-coca-cola-soft-drink-original-taste.jpg',
    description: 'Iconic, refreshing cola flavor. Enjoy chilled with snacks.',
    weight: '750ml',
    tags: ['coke', 'cola', 'drink', 'beverage', 'cold', 'late_night']
  },
  {
    id: 'drink-real-mango',
    name: 'Real Fruit Power Mango Juice',
    category: 'Cold Drinks & Juices',
    price: 110,
    originalPrice: 125,
    rating: 4.9,
    reviewsCount: 940,
    image: 'https://www.bbassets.com/media/uploads/p/l/40190765_3-real-fruit-power-juice-mango.jpg',
    description: 'Rich, thick, and delicious mango nectar made from select Alphonso pulps.',
    weight: '1L',
    tags: ['juice', 'mango', 'drink', 'beverage', 'cold']
  },
  {
    id: 'drink-paperboat',
    name: 'Paper Boat Aamras Mango Fruit Drink',
    category: 'Cold Drinks & Juices',
    price: 35,
    originalPrice: 40,
    rating: 4.9,
    reviewsCount: 780,
    image: 'https://www.bbassets.com/media/uploads/p/l/412400_8-paper-boat-aamras-mango-fruit-juice.jpg',
    description: 'Delicious mango drink filled with nostalgic childhood memory triggers.',
    weight: '250ml',
    tags: ['juice', 'mango', 'paperboat', 'beverage', 'cold']
  },
  {
    id: 'drink-sprite',
    name: 'Sprite Lime Flavored Soft Drink',
    category: 'Cold Drinks & Juices',
    price: 45,
    originalPrice: 50,
    rating: 4.7,
    reviewsCount: 1120,
    image: 'https://www.bbassets.com/media/uploads/p/l/40339820_1-sprite-lemon-lime-flavoured-soft-drink.jpg',
    description: 'Crisp, clean, lime-flavored carbonated beverage to quench your thirst.',
    weight: '750ml',
    tags: ['sprite', 'drink', 'beverage', 'cold', 'late_night']
  },
  {
    id: 'drink-redbull',
    name: 'Red Bull Energy Drink',
    category: 'Cold Drinks & Juices',
    price: 125,
    originalPrice: 125,
    rating: 4.8,
    reviewsCount: 960,
    image: 'https://www.bbassets.com/media/uploads/p/l/100012278_14-red-bull-energy-drink.jpg',
    description: 'Vitalizes body and mind. High caffeine energy boost for active days.',
    weight: '250ml',
    tags: ['redbull', 'drink', 'beverage', 'energy', 'late_night']
  },
  {
    id: 'drink-thumsup',
    name: 'Thums Up Charged Cola',
    category: 'Cold Drinks & Juices',
    price: 45,
    originalPrice: 50,
    rating: 4.8,
    reviewsCount: 1210,
    image: 'https://www.bbassets.com/media/uploads/p/l/40272433_1-thums-up-charged-soft-drink-berry-bolt-2x-caffeine.jpg',
    description: 'Strong, refreshing Indian cola with an intense fizz and kick.',
    weight: '750ml',
    tags: ['thumsup', 'cola', 'drink', 'beverage', 'cold']
  },

  // 3. Snacks & Munchies
  {
    id: 'snack-lays',
    name: 'Lay\'s Magic Masala Potato Chips',
    category: 'Snacks & Munchies',
    price: 30,
    originalPrice: 30,
    rating: 4.8,
    reviewsCount: 3200,
    image: 'https://www.bbassets.com/media/uploads/p/l/1208145_5-lays-potato-chips-indias-magic-masala.jpg',
    description: 'Crunchy potato chips infused with hot Indian spices and magic masala.',
    weight: '90g',
    tags: ['lays', 'chips', 'snacks', 'munchies', 'late_night']
  },
  {
    id: 'snack-kurkure',
    name: 'Kurkure Masala Munch',
    category: 'Snacks & Munchies',
    price: 30,
    originalPrice: 30,
    rating: 4.7,
    reviewsCount: 2840,
    image: 'https://www.bbassets.com/media/uploads/p/l/1205616_6-kurkure-namkeen-masala-munch.jpg',
    description: 'Tedhe-medhe corn puffs packed with spice kicks. Ultimate movie snack.',
    weight: '90g',
    tags: ['kurkure', 'snacks', 'munchies', 'spicy', 'late_night']
  },
  {
    id: 'snack-makhana',
    name: 'Happilo Roasted Pink Salt Makhana',
    category: 'Snacks & Munchies',
    price: 120,
    originalPrice: 150,
    rating: 4.8,
    reviewsCount: 980,
    image: 'https://www.bbassets.com/media/uploads/p/l/40362555_2-happilo-himalayan-pink-salt-pepper-makhana.jpg',
    description: 'Crispy roasted foxnuts flavored with Himalayan pink salt. Clean, healthy snack.',
    weight: '80g',
    tags: ['makhana', 'snacks', 'healthy', 'diet', 'fit_journey']
  },
  {
    id: 'snack-bhujia',
    name: 'Haldiram\'s Bhujia Sev',
    category: 'Snacks & Munchies',
    price: 100,
    originalPrice: 110,
    rating: 4.9,
    reviewsCount: 2210,
    image: 'https://www.bbassets.com/media/uploads/p/l/401772_4-haldirams-bhujia-sev.jpg',
    description: 'Classic crunchy tepary bean and gram flour noodle snacks seasoned with mint and spices.',
    weight: '350g',
    tags: ['snacks', 'haldirams', 'munchies', 'namkeen']
  },
  {
    id: 'snack-bingo',
    name: 'Bingo! Mad Angles Tomato Madness',
    category: 'Snacks & Munchies',
    price: 30,
    originalPrice: 30,
    rating: 4.7,
    reviewsCount: 840,
    image: 'https://www.bbassets.com/media/uploads/p/l/238342_23-bingo-mad-angles-tomato-madness.jpg',
    description: 'Triangular crunchy corn snacks filled with sweet and juicy tomato punches.',
    weight: '80g',
    tags: ['snacks', 'bingo', 'chips', 'munchies', 'late_night']
  },
  {
    id: 'snack-popcorn',
    name: 'Act II Golden Sizzle Popcorn',
    category: 'Snacks & Munchies',
    price: 55,
    originalPrice: 60,
    rating: 4.8,
    reviewsCount: 980,
    image: 'https://www.bbassets.com/media/uploads/p/l/40118443_10-act-ii-instant-popcorn-value-pack-golden-sizzle.jpg',
    description: 'Instant hot microwave popcorn with salted butter flavors.',
    weight: '150g',
    tags: ['popcorn', 'snacks', 'munchies', 'late_night']
  },
  {
    id: 'snack-pringles',
    name: 'Pringles Sour Cream & Onion',
    category: 'Snacks & Munchies',
    price: 115,
    originalPrice: 125,
    rating: 4.8,
    reviewsCount: 1640,
    image: 'https://www.bbassets.com/media/uploads/p/l/1204007_10-pringles-potato-crisps-sour-cream-and-onion.jpg',
    description: 'Crisp potato chips in a signature stackable tube. Perfectly seasoned cream & onion.',
    weight: '110g',
    tags: ['pringles', 'chips', 'snacks', 'munchies']
  },
  {
    id: 'snack-aloobhujia',
    name: 'Haldiram\'s Aloo Bhujia',
    category: 'Snacks & Munchies',
    price: 45,
    originalPrice: 50,
    rating: 4.9,
    reviewsCount: 1950,
    image: 'https://www.bbassets.com/media/uploads/p/l/263128_3-haldirams-namkeen-aloo-bhujia.jpg',
    description: 'Crispy mint-spiced potato strings. Chennai\'s beloved teatime savory.',
    weight: '150g',
    tags: ['snacks', 'haldirams', 'bhujia', 'munchies', 'namkeen']
  },
  {
    id: 'snack-littlehearts',
    name: 'Britannia Little Hearts Biscuits',
    category: 'Snacks & Munchies',
    price: 25,
    originalPrice: 25,
    rating: 4.8,
    reviewsCount: 1840,
    image: 'https://www.bbassets.com/media/uploads/p/l/40174323-2_20-britannia-little-hearts-biscuits.jpg',
    description: 'Little heart-shaped sweet-and-salty glazed biscuits. Nostalgic tea companion.',
    weight: '75g',
    tags: ['snacks', 'britannia', 'biscuits', 'sweet']
  },

  // 4. Breakfast & Instant Food
  {
    id: 'bfast-maggi',
    name: 'Maggi 2-Minute Masala Noodles',
    category: 'Breakfast & Instant Food',
    price: 168,
    originalPrice: 180,
    rating: 4.9,
    reviewsCount: 4200,
    image: 'https://www.bbassets.com/media/uploads/p/l/40125873_18-maggi-2-minute-noodles-masala.jpg',
    description: 'Indian household favorite instant noodles with authentic signature masala tastemaker.',
    weight: '12 Pack (840g)',
    tags: ['maggi', 'ramen', 'instant', 'noodles', 'late_night']
  },
  {
    id: 'bfast-kelloggs-flakes',
    name: 'Kellogg\'s Corn Flakes Original',
    category: 'Breakfast & Instant Food',
    price: 185,
    originalPrice: 200,
    rating: 4.7,
    reviewsCount: 1540,
    image: 'https://www.bbassets.com/media/uploads/p/l/40235172_4-kellogs-corn-flakes.jpg',
    description: 'Golden crunchy corn flakes fortified with iron and essential vitamins.',
    weight: '475g',
    tags: ['kelloggs', 'breakfast', 'cereal', 'healthy']
  },
  {
    id: 'bfast-oats',
    name: 'Saffola Masala Oats Classic Masala',
    category: 'Breakfast & Instant Food',
    price: 175,
    originalPrice: 195,
    rating: 4.8,
    reviewsCount: 1120,
    image: 'https://www.bbassets.com/media/uploads/p/l/40128454_17-saffola-masala-oats-classic-masala.jpg',
    description: 'Delicious oats seasoned with aromatic Indian spices. High fiber diet meal.',
    weight: '500g',
    tags: ['oats', 'saffola', 'breakfast', 'healthy', 'fit_journey']
  },
  {
    id: 'bfast-mtr-idli',
    name: 'MTR Rava Idli Mix',
    category: 'Breakfast & Instant Food',
    price: 125,
    originalPrice: 140,
    rating: 4.9,
    reviewsCount: 1420,
    image: 'https://www.bbassets.com/media/uploads/p/l/265966_6-mtr-breakfast-mix-rava-idli.jpg',
    description: 'Ready-to-make semolina idli mix. Serve hot with coconut chutneys.',
    weight: '500g',
    tags: ['idli', 'mtr', 'breakfast', 'instant', 'brunch_feast']
  },
  {
    id: 'bfast-mtr-dosa',
    name: 'MTR Rava Dosa Mix',
    category: 'Breakfast & Instant Food',
    price: 125,
    originalPrice: 140,
    rating: 4.8,
    reviewsCount: 950,
    image: 'https://www.bbassets.com/media/uploads/p/l/265953_6-mtr-breakfast-mix-rava-dosa.jpg',
    description: 'Delicious rava dosa ready mix. Makes crisp and golden dosas instantly.',
    weight: '500g',
    tags: ['dosa', 'mtr', 'breakfast', 'instant']
  },

  // 5. Sweet Tooth
  {
    id: 'sweet-silk',
    name: 'Cadbury Silk Fruit & Nut Chocolate',
    category: 'Sweet Tooth',
    price: 175,
    originalPrice: 185,
    rating: 4.9,
    reviewsCount: 2420,
    image: 'https://www.bbassets.com/media/uploads/p/l/1214951_14-cadbury-dairy-milk-silk-fruit-nut-chocolate-bar.jpg',
    description: 'Creamy, smooth chocolate with delicious fruit and nut combinations.',
    weight: '150g',
    tags: ['chocolate', 'sweet', 'cadbury', 'late_night']
  },
  {
    id: 'sweet-jamun',
    name: 'MTR Instant Gulab Jamun Mix',
    category: 'Sweet Tooth',
    price: 130,
    originalPrice: 150,
    rating: 4.8,
    reviewsCount: 1105,
    image: 'https://www.bbassets.com/media/uploads/p/l/265964_12-mtr-gulab-jamun-mix-2-x-175g-b1g1-pack.jpg',
    description: 'Ready-to-make soft gulab jamun mix. Celebrates every festival with sweetness.',
    weight: '500g',
    tags: ['sweet', 'mtr', 'traditional', 'brunch_feast']
  },
  {
    id: 'sweet-chocopie',
    name: 'Lotte Choco Pie',
    category: 'Sweet Tooth',
    price: 90,
    originalPrice: 99,
    rating: 4.8,
    reviewsCount: 1840,
    image: 'https://www.bbassets.com/media/uploads/p/l/40343752_2-lotte-choco-pie-big.jpg',
    description: 'Rich chocolate coated marshmallow biscuits. Favorite tea companion.',
    weight: '6 Pack',
    tags: ['sweet', 'chocopie', 'chocolate']
  },
  {
    id: 'sweet-kitkat',
    name: 'Nestle KitKat Share Bag',
    category: 'Sweet Tooth',
    price: 95,
    originalPrice: 100,
    rating: 4.9,
    reviewsCount: 2210,
    image: 'https://www.bbassets.com/media/uploads/p/l/40122231_25-nestle-kitkat-share-bag-2-fingers-pack.jpg',
    description: 'Crispy wafer fingers covered with delicious chocolate. Have a break today.',
    weight: '120g',
    tags: ['kitkat', 'chocolate', 'sweet', 'nestle', 'late_night']
  },
  {
    id: 'sweet-ferrero',
    name: 'Ferrero Rocher Premium Chocolates',
    category: 'Sweet Tooth',
    price: 380,
    originalPrice: 420,
    rating: 4.9,
    reviewsCount: 840,
    image: 'https://www.bbassets.com/media/uploads/p/l/118214_29-ferrero-rocher-chocolate.jpg',
    description: 'Crispy whole hazelnut chocolates wrapped in golden foil. Premium gifts.',
    weight: '8 Units',
    tags: ['chocolate', 'sweet', 'ferrero', 'gift']
  },

  // 6. Bakery & Biscuits
  {
    id: 'bisc-goodday',
    name: 'Britannia Good Day Cashew Cookies',
    category: 'Bakery & Biscuits',
    price: 40,
    originalPrice: 45,
    rating: 4.8,
    reviewsCount: 1890,
    image: 'https://www.bbassets.com/media/uploads/p/l/270729_22-britannia-good-day-cashew-cookies.jpg',
    description: 'Delicious cookies loaded with crunchy cashews and sweet butter highlights.',
    weight: '200g',
    tags: ['biscuits', 'cookies', 'britannia', 'sweet', 'brunch_feast']
  },
  {
    id: 'bisc-oreo',
    name: 'Oreo Chocolate Creme Biscuits',
    category: 'Bakery & Biscuits',
    price: 35,
    originalPrice: 40,
    rating: 4.7,
    reviewsCount: 1540,
    image: 'https://www.bbassets.com/media/uploads/p/l/1214687_22-cadbury-oreo-choco-creme-family-pack-biscuit-300g-pack-of-2.jpg',
    description: 'Rich chocolate cookies stuffed with delicious white vanilla creme fillings.',
    weight: '120g',
    tags: ['biscuits', 'oreo', 'chocolate', 'sweet']
  },
  {
    id: 'bisc-fantasy',
    name: 'Sunfeast Dark Fantasy Choco Fills',
    category: 'Bakery & Biscuits',
    price: 120,
    originalPrice: 140,
    rating: 4.9,
    reviewsCount: 1890,
    image: 'https://www.bbassets.com/media/uploads/p/l/40263750_4-sunfeast-dark-fantasy-dark-fantasy-choco-fills-chocolate-creme-filled-center-crunchy-cookies.jpg',
    description: 'Cookies loaded with molten premium chocolate centers. Ultimate dessert bite.',
    weight: '300g',
    tags: ['biscuits', 'cookies', 'sunfeast', 'sweet', 'brunch_feast']
  },
  {
    id: 'bisc-parleg',
    name: 'Parle-G Gold Biscuits',
    category: 'Bakery & Biscuits',
    price: 110,
    originalPrice: 120,
    rating: 4.9,
    reviewsCount: 9500,
    image: 'https://www.bbassets.com/media/uploads/p/l/102102_4-parle-gluco-biscuits-parle-g.jpg',
    description: 'Standard high-grade wheat biscuits. The absolute milk-dip national champion.',
    weight: '1kg Pack',
    tags: ['biscuits', 'parle', 'sweet']
  },
  {
    id: 'bisc-marieg',
    name: 'Britannia Marie Gold Biscuits',
    category: 'Bakery & Biscuits',
    price: 35,
    originalPrice: 40,
    rating: 4.8,
    reviewsCount: 3100,
    image: 'https://www.bbassets.com/media/uploads/p/l/40197801_8-britannia-marie-gold-biscuits.jpg',
    description: 'Crisp, light, low calorie wheat biscuits. Perfect teatime snack companion.',
    weight: '250g',
    tags: ['biscuits', 'britannia', 'marie']
  },
  {
    id: 'bisc-bourbon',
    name: 'Britannia Bourbon Chocolate Biscuits',
    category: 'Bakery & Biscuits',
    price: 45,
    originalPrice: 50,
    rating: 4.8,
    reviewsCount: 1940,
    image: 'https://www.bbassets.com/media/uploads/p/l/280474_25-britannia-bourbon-chocolate-cream-biscuits.jpg',
    description: 'Sugar sprinkled chocolate biscuit sandwich with rich chocolate cream filling.',
    weight: '150g',
    tags: ['biscuits', 'britannia', 'bourbon', 'chocolate']
  },

  // 7. Tea & Coffee
  {
    id: 'beverage-nescafe',
    name: 'Nescafe Classic Instant Coffee',
    category: 'Tea & Coffee',
    price: 320,
    originalPrice: 350,
    rating: 4.9,
    reviewsCount: 2840,
    image: 'https://www.bbassets.com/media/uploads/p/l/40160594_11-nescafe-classic-coffee.jpg',
    description: 'Rich, aromatic coffee beans roasted to perfection. Wake up premium.',
    weight: '100g Jar',
    tags: ['coffee', 'nescafe', 'beverage', 'breakfast', 'brunch_feast']
  },
  {
    id: 'beverage-redlabel',
    name: 'Brooke Bond Red Label Tea',
    category: 'Tea & Coffee',
    price: 220,
    originalPrice: 240,
    rating: 4.8,
    reviewsCount: 1980,
    image: 'https://www.bbassets.com/media/uploads/p/l/40316152_1-red-label-tea.jpg',
    description: 'Traditional blend of premium leaves. Offers healthy immunity elements.',
    weight: '500g',
    tags: ['tea', 'redlabel', 'beverage', 'breakfast', 'fit_journey']
  },
  {
    id: 'beverage-tajmahal',
    name: 'Taj Mahal Tea Premium Dust',
    category: 'Tea & Coffee',
    price: 340,
    originalPrice: 380,
    rating: 4.9,
    reviewsCount: 1420,
    image: 'https://www.bbassets.com/media/uploads/p/l/40350054_1-taj-mahal-deccan-rose-flavoured-tea.jpg',
    description: 'Premium rich dust tea with royal aromatics. Feel the magic notes.',
    weight: '500g',
    tags: ['tea', 'tajmahal', 'beverage', 'breakfast']
  },
  {
    id: 'beverage-bru',
    name: 'Bru Instant Coffee',
    category: 'Tea & Coffee',
    price: 210,
    originalPrice: 240,
    rating: 4.8,
    reviewsCount: 1890,
    image: 'https://www.bbassets.com/media/uploads/p/l/266531_22-bru-instant-coffee.jpg',
    description: 'Authentic instant chicory coffee blend, providing the classic South Indian coffee taste.',
    weight: '100g Pouch',
    tags: ['coffee', 'bru', 'beverage', 'breakfast', 'brunch_feast']
  },
  {
    id: 'beverage-tatatea',
    name: 'Tata Tea Premium Blend',
    category: 'Tea & Coffee',
    price: 180,
    originalPrice: 200,
    rating: 4.7,
    reviewsCount: 1540,
    image: 'https://www.bbassets.com/media/uploads/p/l/263606_3-tata-tea-premium-tea.jpg',
    description: 'Chai blend with a strong flavor profile, sourced from top Assam gardens.',
    weight: '500g',
    tags: ['tea', 'tatatea', 'beverage']
  },
  {
    id: 'beverage-sunrise',
    name: 'Nescafe Sunrise Instant Coffee',
    category: 'Tea & Coffee',
    price: 185,
    originalPrice: 195,
    rating: 4.8,
    reviewsCount: 950,
    image: 'https://www.bbassets.com/media/uploads/p/l/40177386_14-nescafe-sunrise-instant-coffee.jpg',
    description: 'Slow-roasted coffee beans blended with chicory. Chennai\'s beloved morning ritual.',
    weight: '100g Pack',
    tags: ['coffee', 'sunrise', 'nescafe', 'beverage']
  },

  // 8. Atta, Rice & Dal (Dynamic Koyambedu Index)
  {
    id: 'staple-indiagate',
    name: 'India Gate Super Basmati Rice',
    category: 'Atta, Rice & Dal',
    price: 195,
    originalPrice: 220,
    rating: 4.9,
    reviewsCount: 3105,
    image: 'https://www.bbassets.com/media/uploads/p/l/190594_8-india-gate-basmati-rice-super.jpg',
    description: 'Aged long-grain basmati rice. Fluffy and highly aromatic when cooked.',
    weight: '1kg',
    tags: ['rice', 'basmati', 'indiagate', 'staples', 'cook']
  },
  {
    id: 'staple-aashirvaad',
    name: 'Aashirvaad Superior MP Atta',
    category: 'Atta, Rice & Dal',
    price: 290,
    originalPrice: 320,
    rating: 4.9,
    reviewsCount: 4120,
    image: 'https://www.bbassets.com/media/uploads/p/l/126906_10-aashirvaad-atta-whole-wheat.jpg',
    description: '100% pure stone-ground chakki wheat flour. Retains natural wheat fibers.',
    weight: '5kg',
    tags: ['atta', 'aashirvaad', 'wheat', 'staples', 'cook']
  },
  {
    id: 'staple-toordal',
    name: 'Tata Sampann Unpolished Toor Dal',
    category: 'Atta, Rice & Dal',
    price: 175,
    originalPrice: 195,
    rating: 4.8,
    reviewsCount: 1540,
    image: 'https://www.bbassets.com/media/uploads/p/l/40000291_14-tata-sampann-unpolished-toor-dalarhar-dal.jpg',
    description: 'Rich source of protein. Sourced naturally and vacuum packed without polishing chemicals.',
    weight: '1kg',
    tags: ['dal', 'toordal', 'tata', 'staples', 'cook']
  },
  {
    id: 'staple-fortune-rice',
    name: 'Fortune Premium Biryani Basmati Rice',
    category: 'Atta, Rice & Dal',
    price: 140,
    originalPrice: 160,
    rating: 4.8,
    reviewsCount: 940,
    image: 'https://www.bbassets.com/media/uploads/p/l/70000480_8-fortune-biryani-special-basmati-rice-extra-long-grain-basmati-rice.jpg',
    description: 'Extra-long grain basmati rice, perfect for home-cooked Chennai biryanis.',
    weight: '1kg',
    tags: ['rice', 'basmati', 'fortune', 'staples', 'cook']
  },
  {
    id: 'staple-kabuli',
    name: 'Tata Sampann Kabuli Chana',
    category: 'Atta, Rice & Dal',
    price: 95,
    originalPrice: 110,
    rating: 4.8,
    reviewsCount: 840,
    image: 'https://www.bbassets.com/media/uploads/p/l/30004672_10-tata-sampann-unpolished-kabuli-chana.jpg',
    description: 'Premium grade chick peas rich in proteins. Ideal for Chennai chole masalas.',
    weight: '500g',
    tags: ['chana', 'kabuli', 'tata', 'staples', 'cook']
  },
  {
    id: 'staple-moong',
    name: 'Tata Sampann Yellow Moong Dal',
    category: 'Atta, Rice & Dal',
    price: 90,
    originalPrice: 105,
    rating: 4.7,
    reviewsCount: 780,
    image: 'https://www.bbassets.com/media/uploads/p/l/30002287_11-tata-sampann-unpolished-moong-dal.jpg',
    description: 'Unpolished yellow moong dal. Highly nutritious and easy to digest.',
    weight: '500g',
    tags: ['dal', 'moong', 'tata', 'staples', 'cook']
  },
  {
    id: 'staple-fortuneatta',
    name: 'Fortune Chakki Fresh Atta',
    category: 'Atta, Rice & Dal',
    price: 260,
    originalPrice: 290,
    rating: 4.7,
    reviewsCount: 910,
    image: 'https://www.bbassets.com/media/uploads/p/l/900458784_2-fortune-premium-sharbati-atta.jpg',
    description: 'Pure whole wheat flour milled cleanly to make fluffy home-style rotis.',
    weight: '5kg',
    tags: ['atta', 'fortune', 'wheat', 'staples']
  },
  {
    id: 'staple-butterflyponni',
    name: 'Butterfly Premium Ponni Rice',
    category: 'Atta, Rice & Dal',
    price: 320,
    originalPrice: 350,
    rating: 4.9,
    reviewsCount: 1450,
    image: 'https://www.bbassets.com/media/uploads/p/l/60000029_16-bb-royal-ponni-boiled-rice.jpg',
    description: 'Classic South Indian boiled Ponni rice. Lightweight, soft, and delicious for meals.',
    weight: '5kg',
    tags: ['rice', 'ponni', 'butterfly', 'staples', 'cook']
  },
  {
    id: 'staple-sonamasoori',
    name: 'India Gate Sona Masoori Rice',
    category: 'Atta, Rice & Dal',
    price: 340,
    originalPrice: 375,
    rating: 4.8,
    reviewsCount: 1210,
    image: 'https://www.bbassets.com/media/uploads/p/l/40314141_2-india-gate-sona-masoori-rice.jpg',
    description: 'Premium raw rice, aged to perfection. Perfect daily staple for healthy diets.',
    weight: '5kg',
    tags: ['rice', 'sonamasoori', 'indiagate', 'staples']
  },
  {
    id: 'staple-uraddal',
    name: 'Tata Sampann Unpolished Urad Dal',
    category: 'Atta, Rice & Dal',
    price: 145,
    originalPrice: 160,
    rating: 4.8,
    reviewsCount: 850,
    image: 'https://www.bbassets.com/media/uploads/p/l/40017976_7-tata-sampann-unpolished-urad-dal-whole.jpg',
    description: 'Split black gram dal. Rich in protein and essential fibers. Essential for Chennai batters.',
    weight: '1kg',
    tags: ['dal', 'urad', 'tata', 'staples', 'cook']
  },

  // 9. Masala, Oil & More (Dynamic Koyambedu Index, Ghee/Butter Excluded)
  {
    id: 'masala-fortune',
    name: 'Fortune Kachi Ghani Mustard Oil',
    category: 'Masala, Oil & More',
    price: 175,
    originalPrice: 195,
    rating: 4.8,
    reviewsCount: 1120,
    image: 'https://www.bbassets.com/media/uploads/p/l/276756_14-fortune-fortune-premium-kachi-ghani-pure-mustard-oil.jpg',
    description: 'Pure cold-pressed mustard oil with a strong aroma. Enhances local spice tastes.',
    weight: '1L',
    tags: ['oil', 'mustard', 'fortune', 'cook']
  },
  {
    id: 'ghee-amul',
    name: 'Amul Pure Cow Ghee',
    category: 'Masala, Oil & More',
    price: 690,
    originalPrice: 720,
    rating: 4.8,
    reviewsCount: 1450,
    image: 'https://www.bbassets.com/media/uploads/p/l/40166278_2-amul-high-aroma-cow-ghee.jpg',
    description: 'Rich, aromatic, and pure cow ghee made from milk fat. Enhances flavor and aroma of home-cooked meals.',
    weight: '1L',
    tags: ['ghee', 'amul', 'oil', 'staples', 'cook']
  },
  {
    id: 'masala-tatasalt',
    name: 'Tata Iodized Cooking Salt',
    category: 'Masala, Oil & More',
    price: 28,
    originalPrice: 30,
    rating: 4.9,
    reviewsCount: 6540,
    image: 'https://www.bbassets.com/media/uploads/p/l/241600_9-tata-salt-iodized.jpg',
    description: 'Purity guaranteed iodized salt. Essential mineral regulator for every day.',
    weight: '1kg',
    tags: ['salt', 'tata', 'staples', 'cook']
  },
  {
    id: 'masala-everest-garam',
    name: 'Everest Garam Masala Powder',
    category: 'Masala, Oil & More',
    price: 85,
    originalPrice: 95,
    rating: 4.7,
    reviewsCount: 840,
    image: 'https://www.bbassets.com/media/uploads/p/l/268012_2-everest-garam-masala.jpg',
    description: 'Curated blend of 13 spices. Delivers rich warmth and colors to local gravies.',
    weight: '100g',
    tags: ['masala', 'everest', 'spices', 'cook']
  },
  {
    id: 'masala-goldwinner',
    name: 'Gold Winner Refined Sunflower Oil',
    category: 'Masala, Oil & More',
    price: 160,
    originalPrice: 180,
    rating: 4.9,
    reviewsCount: 3200,
    image: 'https://www.bbassets.com/media/uploads/p/l/274139_11-gold-winner-refined-sunflower-oil.jpg',
    description: 'Standard refined sunflower oil with vitamins A and D. Sells fresh daily.',
    weight: '1L',
    tags: ['oil', 'goldwinner', 'sunflower', 'cook']
  },
  {
    id: 'masala-catch-haldi',
    name: 'Catch Turmeric Powder (Haldi)',
    category: 'Masala, Oil & More',
    price: 55,
    originalPrice: 60,
    rating: 4.8,
    reviewsCount: 1420,
    image: 'https://www.bbassets.com/media/uploads/p/l/30006777_6-catch-turmeric-powder.jpg',
    description: 'Turmeric powder grounded to perfection. Imparts natural coloring and immunity.',
    weight: '200g',
    tags: ['turmeric', 'haldi', 'catch', 'spices']
  },
  {
    id: 'masala-mdh-chili',
    name: 'MDH Deggi Mirch Chili Powder',
    category: 'Masala, Oil & More',
    price: 75,
    originalPrice: 85,
    rating: 4.9,
    reviewsCount: 1890,
    image: 'https://www.bbassets.com/media/uploads/p/l/260799_3-mdh-powder-deggi-mirch.jpg',
    description: 'Authentic Indian spice blend that lends glowing red hot colors to local curries.',
    weight: '100g',
    tags: ['masala', 'mdh', 'spices', 'chili']
  },
  {
    id: 'masala-saffolaoil',
    name: 'Saffola Gold Pro Healthy Blend Oil',
    category: 'Masala, Oil & More',
    price: 180,
    originalPrice: 200,
    rating: 4.8,
    reviewsCount: 1540,
    image: 'https://www.bbassets.com/media/uploads/p/l/40070789_6-saffola-gold-refined-cooking-oil-blended-rice-bran-sunflower-oil-helps-keeps-heart-healthy.jpg',
    description: 'Blend of rice bran and sunflower oil. Formulated to keep cholesterol check.',
    weight: '1L',
    tags: ['oil', 'saffola', 'healthy']
  },
  {
    id: 'masala-idhayam',
    name: 'Idhayam Gingelly Sesame Oil',
    category: 'Masala, Oil & More',
    price: 240,
    originalPrice: 270,
    rating: 4.9,
    reviewsCount: 2890,
    image: 'https://www.bbassets.com/media/uploads/p/l/40224783_1-idhayam-gingellysesame-oil-rich-in-antioxidants.jpg',
    description: 'Heritage sesame/gingelly oil. Chennai\'s absolute favorite for traditional cooking and flavor.',
    weight: '1L',
    tags: ['oil', 'sesame', 'idhayam', 'cook']
  },
  {
    id: 'masala-mrgold',
    name: 'Mr. Gold Groundnut Oil',
    category: 'Masala, Oil & More',
    price: 190,
    originalPrice: 210,
    rating: 4.8,
    reviewsCount: 1100,
    image: 'https://www.bbassets.com/media/uploads/p/l/40013920_6-mr-gold-groundnut-oil.jpg',
    description: 'Premium cold-pressed groundnut oil. Brings rich aroma and authentic texture to home food.',
    weight: '1L',
    tags: ['oil', 'groundnut', 'mrgold', 'cook']
  },
  {
    id: 'masala-aachisambar',
    name: 'Aachi Sambar Powder',
    category: 'Masala, Oil & More',
    price: 50,
    originalPrice: 55,
    rating: 4.9,
    reviewsCount: 2150,
    image: 'https://www.bbassets.com/media/uploads/p/l/100286100_2-aachi-powder-sambar.jpg',
    description: 'South Indian style spice blend for cooking authentic homestyle Mylapore sambars.',
    weight: '100g',
    tags: ['masala', 'aachi', 'sambar', 'spices']
  },
  {
    id: 'masala-sakthimulagai',
    name: 'Sakthi Kulambu Milagai Powder',
    category: 'Masala, Oil & More',
    price: 45,
    originalPrice: 50,
    rating: 4.8,
    reviewsCount: 1940,
    image: 'https://www.bbassets.com/media/uploads/p/l/40248541_1-sakthi-mixed-masala.jpg',
    description: 'All-in-one spicy curry powder. Delivers rich heat and traditional thickness.',
    weight: '100g',
    tags: ['masala', 'sakthi', 'chili', 'spices']
  },

  // 10. Sauces & Spreads
  {
    id: 'spread-kissan-ketchup',
    name: 'Kissan Fresh Tomato Ketchup',
    category: 'Sauces & Spreads',
    price: 140,
    originalPrice: 160,
    rating: 4.8,
    reviewsCount: 1890,
    image: 'https://www.bbassets.com/media/uploads/p/l/40226027_8-kissan-fresh-tomato-ketchup-tasty-yummy-healthy.jpg',
    description: 'Sweet and tangy tomato sauce made from 100% real juicy vine tomatoes.',
    weight: '950g',
    tags: ['sauce', 'ketchup', 'kissan']
  },
  {
    id: 'spread-nutella',
    name: 'Nutella Cocoa Hazelnut Spread',
    category: 'Sauces & Spreads',
    price: 330,
    originalPrice: 360,
    rating: 4.9,
    reviewsCount: 2210,
    image: 'https://www.bbassets.com/media/uploads/p/l/40102776_10-nutella-hazelnut-spread-with-cocoa.jpg',
    description: 'Iconic cocoa-hazelnut spread. Tastes wonderful on freshly toasted sourdough.',
    weight: '350g',
    tags: ['nutella', 'spread', 'chocolate', 'sweet', 'breakfast', 'brunch_feast']
  },
  {
    id: 'spread-mayo',
    name: 'Dr. Oetker FunFoods Eggless Mayonnaise',
    category: 'Sauces & Spreads',
    price: 90,
    originalPrice: 99,
    rating: 4.8,
    reviewsCount: 1100,
    image: 'https://www.bbassets.com/media/uploads/p/l/40057036_11-dr-oetker-funfoods-veg-mayonnaise-original.jpg',
    description: 'Thick, creamy, and smooth eggless mayonnaise spread. Makes sandwiches delicious.',
    weight: '250g',
    tags: ['mayo', 'spread', 'funfoods']
  },
  {
    id: 'spread-veeba',
    name: 'Veeba Sweet Onion Sauce',
    category: 'Sauces & Spreads',
    price: 135,
    originalPrice: 150,
    rating: 4.7,
    reviewsCount: 920,
    image: 'https://www.bbassets.com/media/uploads/p/l/40049009_8-veeba-sweet-onion-sauce.jpg',
    description: 'Sweet onion dressing that adds sweet, savory Subway-style flavors to home salads.',
    weight: '340g',
    tags: ['sauce', 'veeba', 'spread']
  },
  {
    id: 'spread-chings',
    name: 'Ching\'s Secret Schezwan Chutney',
    category: 'Sauces & Spreads',
    price: 85,
    originalPrice: 95,
    rating: 4.9,
    reviewsCount: 2420,
    image: 'https://www.bbassets.com/media/uploads/p/l/40220055_1-chings-secret-just-soak-veg-hakka-noodles.jpg',
    description: 'Hot and fiery schezwan pepper dip sauce. Ultimate companion for momos.',
    weight: '250g',
    tags: ['chutney', 'chings', 'sauce', 'spicy']
  },
  {
    id: 'spread-veebamayo',
    name: 'Veeba Burger Mayonnaise',
    category: 'Sauces & Spreads',
    price: 89,
    originalPrice: 99,
    rating: 4.7,
    reviewsCount: 650,
    image: 'https://www.bbassets.com/media/uploads/p/l/40109855_7-veeba-burger-mayonnaise.jpg',
    description: 'Zesty mayonnaise infused with dynamic spices. Perfect burger companion.',
    weight: '250g',
    tags: ['mayo', 'veeba', 'spread']
  },

  // 11. Organic & Healthy Living
  {
    id: 'healthy-honey',
    name: 'Dabur 100% Pure Squeezy Honey',
    category: 'Organic & Healthy Living',
    price: 210,
    originalPrice: 240,
    rating: 4.8,
    reviewsCount: 1540,
    image: 'https://www.bbassets.com/media/uploads/p/l/40245524_2-dabur-honey-squeezy-100-pure-rich-in-nutrients-no-sugar-boosts-immunity.jpg',
    description: 'Naturally sourced pure honey. Safe sugar alternative for fitness routines.',
    weight: '400g',
    tags: ['honey', 'dabur', 'healthy', 'organic', 'fit_journey']
  },
  {
    id: 'healthy-quinoa',
    name: 'India Gate Organic Quinoa Seeds',
    category: 'Organic & Healthy Living',
    price: 180,
    originalPrice: 220,
    rating: 4.7,
    reviewsCount: 540,
    image: 'https://www.bbassets.com/media/uploads/p/l/40109157_4-india-gate-quinoa.jpg',
    description: 'Gluten-free organic quinoa seeds. Sourced directly from local high-altitude farms.',
    weight: '500g',
    tags: ['quinoa', 'healthy', 'diet', 'organic', 'fit_journey']
  },
  {
    id: 'healthy-chia',
    name: 'Tata Sampann Organic Chia Seeds',
    category: 'Organic & Healthy Living',
    price: 160,
    originalPrice: 195,
    rating: 4.8,
    reviewsCount: 840,
    image: 'https://www.bbassets.com/media/uploads/p/l/40312410_6-tata-sampann-100-pure-premium-chia-seeds.jpg',
    description: 'Fiber-rich organic chia seeds, supercharged with omega-3 fatty nutrients.',
    weight: '150g',
    tags: ['chia', 'healthy', 'organic', 'fit_journey']
  },
  {
    id: 'healthy-muesli',
    name: 'Saffola Fittify Berry Muesli',
    category: 'Organic & Healthy Living',
    price: 280,
    originalPrice: 320,
    rating: 4.7,
    reviewsCount: 510,
    image: 'https://www.bbassets.com/media/uploads/p/l/900457414_3-saffola-muesli-berry-crunch-breakfast-cereal.jpg',
    description: 'Crispy whole grains mixed with premium almonds and cranberries. Light breakfast meal.',
    weight: '400g',
    tags: ['muesli', 'breakfast', 'healthy', 'fit_journey']
  },
  {
    id: 'healthy-yoga',
    name: 'Yoga Bar Multigrain Energy Bar',
    category: 'Organic & Healthy Living',
    price: 120,
    originalPrice: 150,
    rating: 4.8,
    reviewsCount: 820,
    image: 'https://www.bbassets.com/media/uploads/p/l/40016745_5-yoga-bar-multigrain-energy-bar-chocolate-chunk-nut.jpg',
    description: 'Wholesome energy bar packed with oats, nuts, and berries. Instant protein boost.',
    weight: '6 Pack',
    tags: ['yogabar', 'energy', 'healthy', 'fit_journey']
  },
  {
    id: 'healthy-oats',
    name: 'Kiwi Kisan Window Organic Rolled Oats',
    category: 'Organic & Healthy Living',
    price: 165,
    originalPrice: 195,
    rating: 4.8,
    reviewsCount: 340,
    image: 'https://www.bbassets.com/media/uploads/p/l/40191410_1-kiwi-kisan-window-rolled-oats.jpg',
    description: '100% Organic rolled oats, high in fiber and protein. Perfect for healthy breakfast parfaits and weight loss.',
    weight: '1 kg',
    tags: ['oats', 'breakfast', 'diet', 'healthy', 'fit_journey']
  },
  {
    id: 'healthy-almonds',
    name: 'Kiwi Kisan Window Slow Organic Almonds',
    category: 'Organic & Healthy Living',
    price: 360,
    originalPrice: 420,
    rating: 4.9,
    reviewsCount: 520,
    image: 'https://www.bbassets.com/media/uploads/p/l/40191414_1-kiwi-kisan-window-slow-organic-almonds.jpg',
    description: 'Premium organic almonds, slowly sun-dried. Rich in vitamin E, protein, and healthy fats.',
    weight: '200g',
    tags: ['almonds', 'nuts', 'snack', 'healthy', 'fit_journey']
  },
  {
    id: 'healthy-flax',
    name: 'Kiwi Kisan Window Slow Organic Flax Seeds',
    category: 'Organic & Healthy Living',
    price: 110,
    originalPrice: 135,
    rating: 4.7,
    reviewsCount: 280,
    image: 'https://www.bbassets.com/media/uploads/p/l/40191430_1-kiwi-kisan-window-slow-organic-flax-seeds.jpg',
    description: 'Raw organic flax seeds, rich in plant-based Omega-3 fatty acids, fiber, and lignans.',
    weight: '250g',
    tags: ['flaxseeds', 'seeds', 'healthy', 'diet', 'fit_journey']
  },
  {
    id: 'healthy-makhana',
    name: 'Kiwi Kisan Window Roasted Piri Piri Makhana',
    category: 'Organic & Healthy Living',
    price: 140,
    originalPrice: 165,
    rating: 4.8,
    reviewsCount: 410,
    image: 'https://www.bbassets.com/media/uploads/p/l/40191397_1-kiwi-kisan-window-roasted-makhana-mexican-piri-piri.jpg',
    description: 'Slow-roasted crispy makhana (foxnuts) seasoned with spicy Mexican Piri Piri. Healthy low-calorie snack.',
    weight: '80g',
    tags: ['makhana', 'snack', 'healthy', 'fit_journey']
  },
  {
    id: 'healthy-greentea',
    name: 'Lipton Honey Lemon Green Tea Bags',
    category: 'Organic & Healthy Living',
    price: 150,
    originalPrice: 175,
    rating: 4.7,
    reviewsCount: 890,
    image: 'https://www.bbassets.com/media/uploads/p/l/40024622_15-lipton-honey-lemon-green-tea-bags.jpg',
    description: 'Refreshing honey and lemon flavored green tea bags. Zero calories when consumed without milk or sugar.',
    weight: '25 Bags',
    tags: ['greentea', 'tea', 'healthy', 'beverage', 'fit_journey']
  },
  {
    id: 'sub-gold-membership',
    name: 'Thangam Gold Club Monthly Subscription',
    category: 'Organic & Healthy Living',
    price: 15,
    originalPrice: 99,
    rating: 5.0,
    reviewsCount: 12450,
    image: 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?w=200&auto=format&fit=crop&q=80',
    description: 'Thangam VIP Club Membership: Unlimited free delivery on orders above ₹99, members-only discount pricing, and 3x spins on the Golden Wheel every 6 hours!',
    weight: '1 Month',
    tags: ['subscription', 'gold', 'membership']
  },

  // 12. Baby Care
  {
    id: 'baby-johnsons-wipes',
    name: "Johnson's Baby Skincare Wipes",
    category: 'Baby Care',
    price: 220,
    originalPrice: 250,
    rating: 4.8,
    reviewsCount: 940,
    image: 'https://www.bbassets.com/media/uploads/p/l/262270_22-johnsons-baby-skin-care-wipes.jpg',
    description: 'Hypoallergenic soft water wipes to soothe baby skins with zero alcohol additions.',
    weight: '72 wipes',
    tags: ['baby', 'wipes', 'johnsons', 'organic']
  },
  {
    id: 'baby-pampers',
    name: 'Pampers Active Baby Pants (M)',
    category: 'Baby Care',
    price: 549,
    originalPrice: 599,
    rating: 4.9,
    reviewsCount: 1420,
    image: 'https://www.bbassets.com/media/uploads/p/l/1227707_4-pampers-premium-care-diaper-pants-m-7-12-kg-cotton-like-softness-lotion-with-aloe-vera.jpg',
    description: 'Standard dry protection baby pants with stretchable soft waistbands.',
    weight: '32 Units',
    tags: ['diapers', 'pampers', 'baby']
  },
  {
    id: 'baby-huggies',
    name: 'Huggies Wonder Pants Diapers (M)',
    category: 'Baby Care',
    price: 499,
    originalPrice: 549,
    rating: 4.8,
    reviewsCount: 980,
    image: 'https://www.bbassets.com/media/uploads/p/l/40350626_1-huggies-natural-soft-diapers-m-7-12-kg.jpg',
    description: 'Bubble-bed dry pants that keep babies comfortable and dry for 12 hours.',
    weight: '30 Units',
    tags: ['baby', 'diapers', 'huggies']
  },
  {
    id: 'baby-powder',
    name: 'Johnson\'s Baby Powder',
    category: 'Baby Care',
    price: 180,
    originalPrice: 195,
    rating: 4.8,
    reviewsCount: 1420,
    image: 'https://www.bbassets.com/media/uploads/p/l/261013_11-johnsons-baby-baby-powder.jpg',
    description: 'Hypoallergenic soft talcum powder. Absorbs excess skin moistures safely.',
    weight: '200g',
    tags: ['baby', 'powder', 'johnsons']
  },
  {
    id: 'baby-shampoo',
    name: 'Himalaya Gentle Baby Shampoo',
    category: 'Baby Care',
    price: 160,
    originalPrice: 180,
    rating: 4.8,
    reviewsCount: 710,
    image: 'https://www.bbassets.com/media/uploads/p/l/40018874_5-himalaya-baby-baby-shampoo-gentle.jpg',
    description: 'No-tears formulation baby shampoo enriched with hibiscus and chickpea extracts.',
    weight: '200ml',
    tags: ['baby', 'shampoo', 'himalaya']
  },

  // 13. Pharma & Wellness
  {
    id: 'pharma-vicks',
    name: 'Vicks Vaporub Cold Relief Balm',
    category: 'Pharma & Wellness',
    price: 165,
    originalPrice: 180,
    rating: 4.8,
    reviewsCount: 1890,
    image: 'https://www.bbassets.com/media/uploads/p/l/405672_3-vicks-vaporub.jpg',
    description: 'Provides relief from cough, cold, and muscle stiffness within minutes.',
    weight: '50g',
    tags: ['balm', 'vicks', 'pharma', 'wellness']
  },
  {
    id: 'pharma-dettol-liquid',
    name: 'Dettol Disinfectant Liquid',
    category: 'Pharma & Wellness',
    price: 215,
    originalPrice: 230,
    rating: 4.9,
    reviewsCount: 4200,
    image: 'https://www.bbassets.com/media/uploads/p/l/1200005952_3-dettol-antiseptic-disinfectant-liquid.jpg',
    description: 'Antiseptic liquid for first-aid, sanitization, and laundry uses.',
    weight: '500ml',
    tags: ['dettol', 'antiseptic', 'pharma', 'firstaid', 'wellness']
  },
  {
    id: 'pharma-volini',
    name: 'Volini Fast Pain Relief Spray',
    category: 'Pharma & Wellness',
    price: 145,
    originalPrice: 160,
    rating: 4.8,
    reviewsCount: 1100,
    image: 'https://www.bbassets.com/media/uploads/p/l/40290850_1-volini-pain-relief-spray-long-lasting.jpg',
    description: 'Micro-spray formula to penetrate joints and reduce back and muscle pains fast.',
    weight: '40g',
    tags: ['spray', 'volini', 'pharma', 'wellness']
  },
  {
    id: 'pharma-eno',
    name: 'Eno Fruit Salt Instant Antacid',
    category: 'Pharma & Wellness',
    price: 50,
    originalPrice: 55,
    rating: 4.9,
    reviewsCount: 3100,
    image: 'https://www.bbassets.com/media/uploads/p/l/20005353_2-eno-fruit-salt-regular.jpg',
    description: 'Fizzy instant antacid powder that relieves gas and acidity in 6 seconds.',
    weight: '6 Sachets',
    tags: ['eno', 'antacid', 'pharma']
  },
  {
    id: 'pharma-moov',
    name: 'Moov Pain Relief Cream',
    category: 'Pharma & Wellness',
    price: 125,
    originalPrice: 135,
    rating: 4.8,
    reviewsCount: 1420,
    image: 'https://www.bbassets.com/media/uploads/p/l/281176_8-moov-pain-relief-cream.jpg',
    description: 'Highly effective ointment to relieve muscle strain, backache and joint pains.',
    weight: '30g',
    tags: ['moov', 'ointment', 'pharma']
  },
  {
    id: 'pharma-amrutanjan',
    name: 'Amrutanjan Strong Pain Balm',
    category: 'Pharma & Wellness',
    price: 45,
    originalPrice: 48,
    rating: 4.9,
    reviewsCount: 3890,
    image: 'https://www.bbassets.com/media/uploads/p/l/258369_2-amrutanjan-strong-pain-balm.jpg',
    description: 'Chennai\'s historic pain relief balm. Made with pure wintergreen oil & menthol for fast relief.',
    weight: '10g',
    tags: ['balm', 'amrutanjan', 'chennai', 'pharma', 'wellness']
  },
  {
    id: 'pharma-zandubalm',
    name: 'Zandu Pain Balm',
    category: 'Pharma & Wellness',
    price: 40,
    originalPrice: 45,
    rating: 4.8,
    reviewsCount: 2200,
    image: 'https://www.bbassets.com/media/uploads/p/l/274874_3-zandu-balm-ayurvedic-solution-for-quick-pain-relief-headache-sprain.jpg',
    description: 'Classic quick action headache and cold reliever ointment.',
    weight: '10g',
    tags: ['balm', 'zandu', 'pharma', 'wellness']
  },

  // 14. Cleaning Essentials
  {
    id: 'clean-surf',
    name: 'Surf Excel Easy Wash Detergent',
    category: 'Cleaning Essentials',
    price: 150,
    originalPrice: 165,
    rating: 4.9,
    reviewsCount: 3102,
    image: 'https://www.bbassets.com/media/uploads/p/l/40348858_5-surf-excel-matic-express-clean-care-liquid-detergent.jpg',
    description: 'Removes tough mud and food stains quickly inside regular washing machine cycles.',
    weight: '1kg',
    tags: ['surfexcel', 'detergent', 'clean']
  },
  {
    id: 'clean-vim-liquid',
    name: 'Vim Lemon Dishwash Liquid Gel',
    category: 'Cleaning Essentials',
    price: 120,
    originalPrice: 130,
    rating: 4.8,
    reviewsCount: 2420,
    image: 'https://www.bbassets.com/media/uploads/p/l/900459772_5-vim-dishwash-liquid-gel.jpg',
    description: 'Powerful degreaser gel infused with citric lemon scents. Keeps hands soft.',
    weight: '500ml',
    tags: ['vim', 'dishwash', 'clean']
  },
  {
    id: 'clean-harpic',
    name: 'Harpic Disinfectant Toilet Cleaner',
    category: 'Cleaning Essentials',
    price: 210,
    originalPrice: 240,
    rating: 4.9,
    reviewsCount: 4120,
    image: 'https://www.bbassets.com/media/uploads/p/l/1207190_16-harpic-original-disinfectant-toilet-cleaner-liquid.jpg',
    description: 'Kills 99.9% germs. Powerful scale remover for bright, shiny bathrooms.',
    weight: '1L',
    tags: ['harpic', 'cleaner', 'clean']
  },
  {
    id: 'clean-lizol',
    name: 'Lizol Disinfectant Floor Cleaner Citrus',
    category: 'Cleaning Essentials',
    price: 230,
    originalPrice: 260,
    rating: 4.8,
    reviewsCount: 2210,
    image: 'https://www.bbassets.com/media/uploads/p/l/40129070_10-lizol-disinfectant-surface-floor-cleaner-liquid-citrus-kills-999-germs.jpg',
    description: 'Disinfects all marble tiles with premium citric fresh notes.',
    weight: '975ml',
    tags: ['lizol', 'cleaner', 'clean']
  },
  {
    id: 'clean-colin',
    name: 'Colin Glass and Surface Cleaner',
    category: 'Cleaning Essentials',
    price: 105,
    originalPrice: 115,
    rating: 4.8,
    reviewsCount: 1540,
    image: 'https://www.bbassets.com/media/uploads/p/l/263819_20-colin-glass-cleaner-liquid-spray-bottle-cleans-mirror-car-home-appliances.jpg',
    description: 'Standard glass cleaning spray that shines window panels without streaks.',
    weight: '500ml',
    tags: ['colin', 'cleaner', 'clean']
  },
  {
    id: 'clean-comfort',
    name: 'Comfort After Wash Fabric Conditioner',
    category: 'Cleaning Essentials',
    price: 60,
    originalPrice: 65,
    rating: 4.8,
    reviewsCount: 1210,
    image: 'https://www.bbassets.com/media/uploads/p/l/266952_17-comfort-after-wash-morning-fresh-fabric-conditioner.jpg',
    description: 'Gives clothes a fresh long lasting fragrance and makes them soft and smooth.',
    weight: '220ml',
    tags: ['comfort', 'conditioner', 'clean']
  },
  {
    id: 'clean-rinbar',
    name: 'Rin Detergent Soap Bar',
    category: 'Cleaning Essentials',
    price: 20,
    originalPrice: 22,
    rating: 4.8,
    reviewsCount: 3200,
    image: 'https://www.bbassets.com/media/uploads/p/l/40002071_22-rin-rin-detergent-bar.jpg',
    description: 'Gives dynamic brightness to cuffs and collars. Sourced fresh weekly.',
    weight: '250g',
    tags: ['rin', 'detergent', 'soap', 'clean']
  },
  {
    id: 'clean-ariel',
    name: 'Ariel Matic Front Load Liquid Detergent',
    category: 'Cleaning Essentials',
    price: 220,
    originalPrice: 245,
    rating: 4.9,
    reviewsCount: 1850,
    image: 'https://www.bbassets.com/media/uploads/p/l/40189424_1-ariel-matic-liquid-detergent.jpg',
    description: 'Premium liquid detergent formulated for tough machine stains.',
    weight: '1L',
    tags: ['ariel', 'detergent', 'clean']
  },

  // 15. Home & Office
  {
    id: 'office-classmate',
    name: 'Classmate Softcover Notebook (Rule)',
    category: 'Home & Office',
    price: 180,
    originalPrice: 195,
    rating: 4.8,
    reviewsCount: 940,
    image: 'https://www.bbassets.com/media/uploads/p/l/40234577_2-classmate-5-subject-spiral-notebook-single-line-250-pages-for-school-office-use.jpg',
    description: 'Eco-friendly soft cover writing notebooks. Smooth pages with margins.',
    weight: 'Pack of 3',
    tags: ['notebook', 'classmate', 'office']
  },
  {
    id: 'office-duracell',
    name: 'Duracell Chhota Power AA Batteries',
    category: 'Home & Office',
    price: 160,
    originalPrice: 180,
    rating: 4.9,
    reviewsCount: 1450,
    image: 'https://www.bbassets.com/media/uploads/p/l/40222979_3-duracell-chhota-power-aa-battery-15-v-alkaline.jpg',
    description: 'Alkaline AA batteries optimized for clocks, remotes, and kids toys.',
    weight: '4 Units',
    tags: ['duracell', 'batteries', 'office']
  },
  {
    id: 'office-pen',
    name: 'Parker Vector Matte Black Fountain Pen',
    category: 'Home & Office',
    price: 399,
    originalPrice: 450,
    rating: 4.9,
    reviewsCount: 310,
    image: 'https://www.bbassets.com/media/uploads/p/l/40286327_5-parker-fountain-pen-refillable-black-vector-matte-fine-with-gold-nib.jpg',
    description: 'Premium fine stainless steel nib pen. Elegant companion for writers.',
    weight: '1 Unit',
    tags: ['pen', 'parker', 'office']
  },
  {
    id: 'office-classmate-pens',
    name: 'Classmate Octane Gel Pens (Blue)',
    category: 'Home & Office',
    price: 50,
    originalPrice: 50,
    rating: 4.8,
    reviewsCount: 940,
    image: 'https://www.bbassets.com/media/uploads/p/l/40225209_3-classmate-octane-ball-pen-blue.jpg',
    description: 'Smooth, fast flowing water-resistant gel ink. Ideal for school tests.',
    weight: '5 Pack',
    tags: ['pens', 'classmate', 'office']
  },
  {
    id: 'office-duracell-aaa',
    name: 'Duracell Ultra Alkaline AAA Batteries',
    category: 'Home & Office',
    price: 180,
    originalPrice: 200,
    rating: 4.9,
    reviewsCount: 650,
    image: 'https://www.bbassets.com/media/uploads/p/l/273620_19-duracell-ultra-alkaline-battery-aaa.jpg',
    description: 'Ultra power AAA alkaline cells for remotes and electronics.',
    weight: '4 Units',
    tags: ['duracell', 'batteries', 'aaa']
  },
  {
    id: 'office-bmw-toy',
    name: 'BMW M8 Coupe Miniature Toy Car',
    category: 'Home & Office',
    price: 699,
    originalPrice: 799,
    rating: 4.9,
    reviewsCount: 124,
    image: bmwImage,
    description: 'Scale replica model of the BMW M8 Coupe with pull-back motor action and openable doors. Made with durable zinc alloy.',
    weight: '1 Unit',
    tags: ['bmw', 'toy', 'car', 'miniature', 'office', 'home']
  },

  // 16. Personal Care (Soap & Paste)
  {
    id: 'pers-colgate',
    name: 'Colgate Strong Teeth Toothpaste',
    category: 'Personal Care',
    price: 115,
    originalPrice: 125,
    rating: 4.8,
    reviewsCount: 3200,
    image: 'https://m.media-amazon.com/images/S/aplus-media-library-service-media/b9ebc531-da7c-4d0d-b772-eb9b29c6773b.__CR0,5,970,291_PT0_SX600_V1___.jpg',
    description: 'Fortified with calcium to make teeth strong and breathe refreshing.',
    weight: '200g',
    tags: ['toothpaste', 'colgate', 'personal']
  },
  {
    id: 'pers-lux',
    name: 'Lux Strawberry Cream Soap',
    category: 'Personal Care',
    price: 38,
    originalPrice: 42,
    rating: 4.7,
    reviewsCount: 1540,
    image: 'https://www.bbassets.com/media/uploads/p/l/40293874_1-lux-exfoliating-soap-bar-lavender-vitamin-c-for-soft-smooth-skin.jpg',
    description: 'Lux cream bar with sweet strawberry accents to leave skin soft and fragrant.',
    weight: '100g',
    tags: ['soap', 'lux', 'personal']
  },
  {
    id: 'pers-chandrika',
    name: 'Chandrika Ayurvedic Herbal Soap',
    category: 'Personal Care',
    price: 25,
    originalPrice: 30,
    rating: 4.9,
    reviewsCount: 2210,
    image: 'https://www.bbassets.com/media/uploads/p/l/40345793_1-chandrika-ayurvedic-soap.jpg',
    description: 'Classic ayurvedic soap packed with coconut oil and wild ginger highlights.',
    weight: '75g',
    tags: ['soap', 'chandrika', 'ayurvedic', 'personal']
  },
  {
    id: 'pers-himalaya-wash',
    name: 'Himalaya Purifying Neem Face Wash',
    category: 'Personal Care',
    price: 190,
    originalPrice: 220,
    rating: 4.8,
    reviewsCount: 2840,
    image: 'https://www.bbassets.com/media/uploads/p/l/40013477_8-himalaya-natural-glow-kesar-face-wash.jpg',
    description: 'Herbal purifying face cleanser infused with neem extracts. Controls acne.',
    weight: '150ml',
    tags: ['facewash', 'himalaya', 'neem', 'personal', 'fit_journey']
  },
  {
    id: 'pers-dettol-wash',
    name: 'Dettol Liquid Handwash Sensitive',
    category: 'Personal Care',
    price: 99,
    originalPrice: 110,
    rating: 4.9,
    reviewsCount: 4120,
    image: 'https://www.bbassets.com/media/uploads/p/l/40160740_22-dettol-liquid-handwash-skincare-everyday-protection-ph-balanced-moisturising.jpg',
    description: 'Antiseptic germ shield handwash enriched with moisturizers.',
    weight: '200ml Refill',
    tags: ['handwash', 'dettol', 'personal']
  },
  {
    id: 'pers-pears',
    name: 'Pears Pure & Gentle Soap Bar',
    category: 'Personal Care',
    price: 175,
    originalPrice: 195,
    rating: 4.8,
    reviewsCount: 1840,
    image: 'https://www.bbassets.com/media/uploads/p/l/40181143_5-pears-pure-gentle-bathing-bar.jpg',
    description: 'Glycerin soap bar that keeps skin hydrated and transparently pure.',
    weight: '3x125g Pack',
    tags: ['soap', 'pears', 'personal']
  },
  {
    id: 'pers-shampoo',
    name: 'Head & Shoulders Anti-Dandruff Shampoo',
    category: 'Personal Care',
    price: 290,
    originalPrice: 320,
    rating: 4.8,
    reviewsCount: 2210,
    image: 'https://www.bbassets.com/media/uploads/p/l/20004728_8-head-shoulders-anti-dandruff-shampoo-silky-black.jpg',
    description: 'Menthol fresh anti-dandruff hair cleanser. Keeps scalp clean.',
    weight: '340ml',
    tags: ['shampoo', 'headandshoulders', 'personal']
  },
  {
    id: 'pers-parachute',
    name: 'Parachute 100% Pure Coconut Hair Oil',
    category: 'Personal Care',
    price: 220,
    originalPrice: 240,
    rating: 4.9,
    reviewsCount: 3840,
    image: 'https://www.bbassets.com/media/uploads/p/l/40132874_5-parachute-pure-coconut-oil.jpg',
    description: 'Pure edible grade coconut oil. Nurtures hair roots naturally.',
    weight: '500ml',
    tags: ['hairoil', 'parachute', 'coconut', 'personal']
  },
  {
    id: 'pers-sensodyne',
    name: 'Sensodyne Fresh Mint Toothpaste',
    category: 'Personal Care',
    price: 180,
    originalPrice: 195,
    rating: 4.9,
    reviewsCount: 1540,
    image: 'https://www.bbassets.com/media/uploads/p/l/282880_9-sensodyne-rapid-relief-sensitive-toothpaste.jpg',
    description: 'Clinically proven sensitivity protection toothpaste with fresh mint notes.',
    weight: '150g',
    tags: ['toothpaste', 'sensodyne', 'personal']
  },
  {
    id: 'pers-dettolsoap',
    name: 'Dettol Antiseptic Soap Bar',
    category: 'Personal Care',
    price: 45,
    originalPrice: 50,
    rating: 4.8,
    reviewsCount: 2400,
    image: 'https://www.bbassets.com/media/uploads/p/l/40338209_4-dettol-original-soap.jpg',
    description: 'Standard antibacterial soap that gives 99.9% germ protection.',
    weight: '125g',
    tags: ['soap', 'dettol', 'personal']
  },
  {
    id: 'pers-mysoresandal',
    name: 'Mysore Sandal Soap',
    category: 'Personal Care',
    price: 80,
    originalPrice: 85,
    rating: 4.9,
    reviewsCount: 1540,
    image: 'https://www.bbassets.com/media/uploads/p/l/100003949_1-mysore-sandal-bathing-soap.jpg',
    description: 'Historic South Indian soap made with pure sandalwood oil. Rich wood fragrance.',
    weight: '150g',
    tags: ['soap', 'mysoresandal', 'sandalwood', 'personal']
  },
  {
    id: 'pers-dove',
    name: 'Dove Cream Beauty Bar',
    category: 'Personal Care',
    price: 65,
    originalPrice: 70,
    rating: 4.8,
    reviewsCount: 2840,
    image: 'https://www.bbassets.com/media/uploads/p/l/40293868_1-dove-fresh-moisture-beauty-bathing-bar-cucumber-green-tea-scent-refreshed-skin.jpg',
    description: 'Mild cleansers and 1/4 moisturizing cream to leave skin soft and glowing.',
    weight: '100g',
    tags: ['soap', 'dove', 'cream', 'personal']
  },
  {
    id: 'pers-clinicplus',
    name: 'Clinic Plus Strong & Long Shampoo',
    category: 'Personal Care',
    price: 160,
    originalPrice: 175,
    rating: 4.7,
    reviewsCount: 1940,
    image: 'https://www.bbassets.com/media/uploads/p/l/100081530_10-clinic-plus-strong-long-health-shampoo.jpg',
    description: 'Enriched with milk protein formula to make hair thick and healthy.',
    weight: '340ml',
    tags: ['shampoo', 'clinicplus', 'hair', 'personal']
  },
  {
    id: 'snack-lays-10',
    name: "Lay's India's Magic Masala Chips (₹10)",
    category: 'Snacks & Munchies',
    price: 10,
    originalPrice: 10,
    rating: 4.8,
    reviewsCount: 1540,
    image: 'https://www.bbassets.com/media/uploads/p/l/1208145_5-lays-potato-chips-indias-magic-masala.jpg',
    description: 'Crispy and wavy potato chips with India\'s magic masala spice. Pocket-friendly ₹10 pack.',
    weight: '20g',
    tags: ['snacks', 'lays', 'chips', 'munchies', '10rs']
  },
  {
    id: 'sweet-dairymilk-10',
    name: 'Cadbury Dairy Milk Chocolate (₹10)',
    category: 'Sweet Tooth',
    price: 10,
    originalPrice: 10,
    rating: 4.9,
    reviewsCount: 2420,
    image: '/assets/dairymilk-10.png',
    description: 'Classic smooth and creamy milk chocolate bar from Cadbury. Sweet delight for just ₹10.',
    weight: '12g',
    tags: ['chocolate', 'sweet', 'cadbury', '10rs']
  },
  {
    id: 'snack-kurkure-10',
    name: 'Kurkure Masala Munch (₹10)',
    category: 'Snacks & Munchies',
    price: 10,
    originalPrice: 10,
    rating: 4.7,
    reviewsCount: 940,
    image: 'https://www.bbassets.com/media/uploads/p/l/1205616_6-kurkure-namkeen-masala-munch.jpg',
    description: 'Crunchy puff corn snack with spicy masala blend. Chennai\'s favorite ₹10 teatime crunch.',
    weight: '20g',
    tags: ['snacks', 'kurkure', 'munchies', '10rs']
  },
  {
    id: 'bisc-bourbon-10',
    name: 'Britannia Bourbon Chocolate Cream Biscuits (₹10)',
    category: 'Bakery & Biscuits',
    price: 10,
    originalPrice: 10,
    rating: 4.8,
    reviewsCount: 1200,
    image: 'https://www.bbassets.com/media/uploads/p/l/280474_25-britannia-bourbon-chocolate-cream-biscuits.jpg',
    description: 'Classic chocolate cream biscuits sprinkled with sugar crystals. Pocket pack for ₹10.',
    weight: '50g',
    tags: ['snacks', 'britannia', 'biscuits', 'sweet', '10rs']
  },
  {
    id: 'sweet-kitkat-10',
    name: 'Nestle KitKat 2-Finger Bar (₹10)',
    category: 'Sweet Tooth',
    price: 10,
    originalPrice: 10,
    rating: 4.9,
    reviewsCount: 1840,
    image: 'https://www.bbassets.com/media/uploads/p/l/40122231_25-nestle-kitkat-share-bag-2-fingers-pack.jpg',
    description: 'Crispy wafer fingers covered with smooth milk chocolate. Have a break, have a ₹10 KitKat.',
    weight: '12.8g',
    tags: ['chocolate', 'sweet', 'nestle', 'kitkat', '10rs']
  },
  {
    id: 'drink-pepsi-10',
    name: 'Pepsi Cola Soft Drink (₹10)',
    category: 'Cold Drinks & Juices',
    price: 10,
    originalPrice: 10,
    rating: 4.6,
    reviewsCount: 650,
    image: 'https://www.bbassets.com/media/uploads/p/l/40094179_9-pepsi-soft-drink.jpg',
    description: 'Mini refreshment cup of Pepsi cola. Quench your thirst for only ₹10.',
    weight: '150ml',
    tags: ['pepsi', 'drink', 'soda', '10rs']
  }
];

// Pre-defined merchandising themes (Feature A)
const THEMES: MerchandisingTheme[] = [
  {
    id: 'fit_journey',
    title: "Ramesh's 30-Day Fitness Transformation: Ditch the Oil!",
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-running-in-the-forest-42203-large.mp4',
    posterUrl: 'https://images.unsplash.com/photo-1476480862126-209bfaa8edc8?w=600&auto=format&fit=crop&q=80',
    tagline: 'FEEL LIGHTER & STRONGER',
    description: 'Swap deep fried snacks for raw oats, green tea, raw seeds, and clean organic provisions. Curated by Chennai\'s top nutritionists.',
    primaryProductIds: ['healthy-oats', 'healthy-almonds', 'healthy-flax', 'healthy-makhana', 'healthy-greentea', 'healthy-chia', 'healthy-honey', 'healthy-quinoa']
  },
  {
    id: 'late_night',
    title: 'Hosting the IPL Final? Quick Munchies Sorted!',
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-friends-toasting-with-beers-at-a-home-party-40019-large.mp4',
    posterUrl: cricketStadium,
    tagline: 'MATCH NIGHT FAVOURITES',
    description: 'Cheer for Chennai Super Kings with quick-bite potato chips, Pepsi/Coke beverages, sweet tooth chocolates, and Maggi cup noodles!',
    primaryProductIds: ['snack-lays', 'snack-kurkure', 'drink-pepsi', 'drink-coke', 'bfast-maggi', 'sweet-silk']
  },
  {
    id: 'brunch_feast',
    title: 'Puffy Pancakes & Fresh Sourdough: Sunday Morning Vibes',
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-serving-freshly-brewed-coffee-40118-large.mp4',
    posterUrl: 'https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?w=600&auto=format&fit=crop&q=80',
    tagline: 'GOURMET SUNDAY MORNING',
    description: 'Wake up to freshly toasted wheat bread, Milky Mist Paneer, free range eggs, delicious Nutella chocolate spreads, Good Day cookies, and organic Filter Coffee.',
    primaryProductIds: ['bread-1', 'egg-1', 'paneer-1', 'beverage-nescafe', 'spread-nutella', 'bisc-goodday']
  }
];

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [user, setUser] = useState<UserProfile | null>(() => {
    const saved = localStorage.getItem('thangam_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [currentScreen, setCurrentScreen] = useState<'auth' | 'home' | 'pdp' | 'cart' | 'pantry'>(() => {
    const saved = localStorage.getItem('thangam_user');
    return saved ? 'home' : 'auth';
  });

  useEffect(() => {
    // Demo purposes: Reset Mystery Wheel spins on app load/refresh
    localStorage.removeItem('ipl_wheel_spins_left');
    localStorage.removeItem('ipl_wheel_last_refresh');
    localStorage.removeItem('ipl_wheel_week_start');
    localStorage.removeItem('thangam_api_key');
  }, []);

  const [pantryItems, setPantryItems] = useState<PantryItem[]>([
    { id: 'p-oil', name: 'Fortune Kachi Ghani Mustard Oil 1L', level: 12, productId: 'masala-fortune', category: 'Masala, Oil & More', unit: '1L' },
    { id: 'p-rice', name: 'India Gate Super Basmati Rice 1kg', level: 25, productId: 'staple-indiagate', category: 'Atta, Rice & Dal', unit: '1kg' },
    { id: 'p-atta', name: 'Aashirvaad Superior MP Atta 5kg', level: 82, productId: 'staple-aashirvaad', category: 'Atta, Rice & Dal', unit: '5kg' },
    { id: 'p-coffee', name: 'Nescafe Classic Instant Coffee 100g', level: 18, productId: 'beverage-nescafe', category: 'Tea & Coffee', unit: '100g' },
    { id: 'p-oats', name: 'Saffola Masala Oats Classic Masala 500g', level: 35, productId: 'bfast-oats', category: 'Breakfast & Instant Food', unit: '500g' },
    { id: 'p-biscuit', name: 'Britannia Bourbon Chocolate Cream Biscuits (₹10)', level: 8, productId: 'bisc-bourbon-10', category: 'Bakery & Biscuits', unit: '120g' }
  ]);

  const refillPantryItem = (productId: string) => {
    setPantryItems(prev => prev.map(item => 
      item.productId === productId ? { ...item, level: 100 } : item
    ));
    addToCart(productId);
  };

  const refillAllLow = () => {
    pantryItems.forEach(item => {
      if (item.level <= 30) {
        addToCart(item.productId);
      }
    });
    setPantryItems(prev => prev.map(item => 
      item.level <= 30 ? { ...item, level: 100 } : item
    ));
  };
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [themeId, setThemeId] = useState<'fit_journey' | 'late_night' | 'brunch_feast'>('fit_journey');
  const [isChatOpen, setIsChatOpen] = useState<boolean>(false);
  const [pincodeChecked, setPincodeChecked] = useState<boolean>(false);
  const [pincodeError, setPincodeError] = useState<string | null>(null);
  const [deliveryMinutes, setDeliveryMinutes] = useState<number>(15);

  const [isSubscribed, setIsSubscribedState] = useState<boolean>(() => {
    return localStorage.getItem('thangam_subscribed') === 'true';
  });

  const setIsSubscribed = (sub: boolean) => {
    setIsSubscribedState(sub);
    localStorage.setItem('thangam_subscribed', sub ? 'true' : 'false');
  };

  const [wheelDiscount, setWheelDiscount] = useState<number>(0);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const [thangamApiKey, setThangamApiKeyState] = useState<string | null>(() => {
    const saved = localStorage.getItem('thangam_api_key');
    if (saved === 'none') return null;
    if (saved) return saved;
    return import.meta.env.VITE_THANGAM_API_KEY || null;
  });

  const setThangamApiKey = (key: string | null) => {
    setThangamApiKeyState(key);
    if (key) {
      localStorage.setItem('thangam_api_key', key);
    } else {
      localStorage.setItem('thangam_api_key', 'none');
    }
  };

  // Apply Koyambedu market dynamic daily prices on load for Atta, Rice, Oils and Staples
  const [products] = useState<Product[]>(() => {
    return MOCK_PRODUCTS.map(p => {
      if (p.category === 'Atta, Rice & Dal' || p.category === 'Masala, Oil & More') {
        const dynamic = getDynamicPrice(p.id, p.price);
        const scale = dynamic.price / p.price;
        const originalPrice = Math.round(p.originalPrice * scale);
        
        return {
          ...p,
          price: dynamic.price,
          originalPrice: originalPrice > dynamic.price ? originalPrice : dynamic.price + 5,
          priceTrend: dynamic.trend
        };
      }
      return p;
    });
  });

  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'bot',
      text: 'Vanakkam! I am your Thangam Stores Assistant. How can I help you today? You can say things like "I want to build muscle", "What do you have for a late night party?", or "Show me healthy options!"'
    }
  ]);
  const [isChatLoading, setIsChatLoading] = useState<boolean>(false);

  const activeTheme = THEMES.find(t => t.id === themeId) || THEMES[0];

  // Helper selectors
  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);
  const cartTotal = cart.reduce((total, item) => total + (item.product.price * item.quantity), 0);

  // Sync user with storage
  const login = (name: string, phone: string) => {
    const newUser = {
      name,
      phone,
      address: '14, Luz Church Road, Mylapore, Chennai',
      pincode: '600004'
    };
    setUser(newUser);
    localStorage.setItem('thangam_user', JSON.stringify(newUser));
    setCurrentScreen('home');
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('thangam_user');
    setCart([]);
    setCurrentScreen('auth');
    
    // Demo purposes: Reset spins on logout
    localStorage.removeItem('ipl_wheel_spins_left');
    localStorage.removeItem('ipl_wheel_last_refresh');
    localStorage.removeItem('ipl_wheel_week_start');
  };

  const updateAddress = (address: string, pincode?: string) => {
    if (user) {
      const updatedUser = {
        ...user,
        address,
        pincode: pincode || user.pincode
      };
      setUser(updatedUser);
      localStorage.setItem('thangam_user', JSON.stringify(updatedUser));
    } else {
      const guestUser = {
        name: 'Guest User',
        phone: '',
        address,
        pincode: pincode || '600004'
      };
      setUser(guestUser);
      localStorage.setItem('thangam_user', JSON.stringify(guestUser));
    }
  };

  const setScreen = (screen: 'auth' | 'home' | 'pdp' | 'cart' | 'pantry') => {
    setCurrentScreen(screen);
  };

  const addToCart = (productId: string) => {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    setCart(prev => {
      const existing = prev.find(item => item.product.id === productId);
      if (existing) {
        return prev.map(item =>
          item.product.id === productId
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  };

  const removeFromCart = (productId: string) => {
    setCart(prev => {
      const existing = prev.find(item => item.product.id === productId);
      if (!existing) return prev;
      if (existing.quantity === 1) {
        return prev.filter(item => item.product.id !== productId);
      }
      return prev.map(item =>
        item.product.id === productId
          ? { ...item, quantity: item.quantity - 1 }
          : item
      );
    });
  };

  const updateCartQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      setCart(prev => prev.filter(item => item.product.id !== productId));
      return;
    }
    setCart(prev =>
      prev.map(item =>
        item.product.id === productId
          ? { ...item, quantity }
          : item
      )
    );
  };

  const clearCart = () => {
    setCart([]);
  };

  const switchTheme = (id: 'fit_journey' | 'late_night' | 'brunch_feast') => {
    setThemeId(id);
  };

  const toggleChat = (open?: boolean) => {
    setIsChatOpen(prev => (open !== undefined ? open : !prev));
  };

  // Chatbot NLP Logic
  const getOfflineChatbotResponse = (query: string): { text: string; productIds: string[] } => {
    const q = query.toLowerCase();
    
    if (q.includes('coffee') || q.includes('tea') || q.includes('bru') || q.includes('nescafe')) {
      return {
        text: "Vanakkam! I am currently running in offline backup mode due to high API traffic, but we have premium tea and coffee in stock. Here are some of our popular beverages:",
        productIds: ['coffee-bru-100', 'tea-redlabel-500', 'coffee-nescafe-classic']
      };
    }
    if (q.includes('idli') || q.includes('dosa') || q.includes('batter') || q.includes('breakfast')) {
      return {
        text: "Vanakkam! I am currently running in offline backup mode due to high API traffic, but we have fresh iD Idly Dosa Batter and breakfast items in stock. Here are some favorites:",
        productIds: ['batter-1', 'eggs-brown-6', 'bread-wibs']
      };
    }
    if (q.includes('milk') || q.includes('egg') || q.includes('paneer') || q.includes('bread') || q.includes('butter')) {
      return {
        text: "Vanakkam! I am currently running in offline backup mode due to high API traffic, but we have fresh dairy, bread, and eggs delivered daily to Mylapore. Here are some recommendations:",
        productIds: ['bread-wibs', 'eggs-brown-6', 'paneer-milky-200', 'butter-amul-100']
      };
    }
    if (q.includes('rice') || q.includes('staple') || q.includes('atta') || q.includes('ghee') || q.includes('oil') || q.includes('dal') || q.includes('mustard')) {
      return {
        text: "Vanakkam! I am currently running in offline backup mode due to high API traffic, but we are fully stocked on grains, pulses, and oils in Mylapore. Here are some staples:",
        productIds: ['ghee-amul', 'atta-fortune-5', 'rice-basmati-5', 'oil-fortune-mustard']
      };
    }
    if (q.includes('snack') || q.includes('chocolate') || q.includes('biscuit') || q.includes('chips') || q.includes('munch') || q.includes('dairymilk') || q.includes('kurkure')) {
      return {
        text: "Vanakkam! I am currently running in offline backup mode due to high API traffic, but we have a great selection of snacks and sweet treats. Check these out:",
        productIds: ['sweet-dairymilk-10', 'chips-lays-magic', 'namkeen-kurkure-masala', 'bisc-bourbon-10']
      };
    }
    
    return {
      text: "Vanakkam! I am currently running in offline backup mode due to high API traffic. How can I help you find grocery items? Here are some of our best-selling essentials:",
      productIds: ['eggs-brown-6', 'paneer-milky-200', 'coffee-bru-100', 'namkeen-kurkure-masala']
    };
  };

  const sendChatMessage = (text: string) => {
    if (!text.trim()) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text
    };

    setChatMessages(prev => [...prev, userMsg]);

    if (!thangamApiKey) {
      setIsChatLoading(true);
      setTimeout(() => {
        const botMsg: ChatMessage = {
          id: `bot-offline-${Date.now()}`,
          sender: 'bot',
          text: 'Vanakkam! I am currently offline because no Thangam API Key is configured yet. Please click the Settings Cog icon ⚙️ in the chatbot header to enter your API key, or add VITE_THANGAM_API_KEY to your .env file.'
        };
        setChatMessages(prev => [...prev, botMsg]);
        setIsChatLoading(false);
      }, 500);
      return;
    }

    // Call Thangam API
    const fetchBotResponse = async () => {
      setIsChatLoading(true);
      // 1. Prepare history for context (role 'user' or 'model')
      const history = chatMessages
        .filter(msg => msg.id !== 'welcome')
        .map(msg => ({
          role: msg.sender === 'user' ? 'user' : 'model',
          parts: [{ text: msg.text }]
        }));

      // Add the current user message to history
      history.push({
        role: 'user',
        parts: [{ text }]
      });

      // Keep only last 10 messages for performance
      const contextHistory = history.slice(-10);

      // 2. Prepare store catalog metadata for system instruction
      const catalogData = products.map(p => ({
        id: p.id,
        name: p.name,
        category: p.category,
        price: p.price
      }));

      const systemInstruction = 
        `You are 'Uncle AI', the friendly proprietor of Thangam Stores, a neighborhood quick-commerce grocery app located in Mylapore, Chennai. ` +
        `You speak in a warm, welcoming, and helpful South Indian style, using friendly Chennai local references like 'Mylapore', 'Kapaleeshwarar Temple', 'filter coffee', 'sir/madam', and terms of endearment or standard friendly expressions. ` +
        `Do NOT use slang words like 'Aiyo', 'Aiyyo', or end sentences with 'Pa'. ` +
        `Help the user find grocery and provision items. You must reply strictly in JSON format matching this schema:
{
  "type": "object",
  "properties": {
    "text": { "type": "string", "description": "Your friendly conversational chat response in character (under 3 sentences). Must NOT contain slang words like 'Aiyo', 'Aiyyo', or end sentences with 'Pa'." },
    "productIds": { "type": "array", "items": { "type": "string" }, "description": "Array of recommended product IDs from the catalog relevant to the query." }
  },
  "required": ["text", "productIds"]
}

Available product catalog at Thangam Stores:
${JSON.stringify(catalogData)}

Only recommend product IDs that are EXACTLY present in this list. If no products are relevant, return an empty array [].`;

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 4000); // 4 seconds timeout

      try {
        const apiURL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash:generateContent?key=${thangamApiKey}`;
        const response = await fetch(apiURL, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            contents: contextHistory,
            systemInstruction: {
              parts: [{ text: systemInstruction }]
            },
            generationConfig: {
              responseMimeType: "application/json"
            }
          }),
          signal: controller.signal
        });
        clearTimeout(timeoutId);

        if (!response.ok) {
          const errData = await response.json().catch(() => ({}));
          throw new Error(errData?.error?.message || `API returned status ${response.status}`);
        }

        const data = await response.json();
        const jsonText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (!jsonText) {
          throw new Error("No text response received from Thangam API.");
        }

        // Parse structured JSON response
        const parsed = JSON.parse(jsonText);
        const botText = parsed.text || "Here are some items from Thangam Stores:";
        const recommendedIds = parsed.productIds || [];

        // Map product IDs back to full products
        const recommendedProducts = products.filter(p => recommendedIds.includes(p.id));

        const botMsg: ChatMessage = {
          id: `bot-${Date.now()}`,
          sender: 'bot',
          text: botText,
          products: recommendedProducts.length > 0 ? recommendedProducts : undefined
        };

        setChatMessages(prev => [...prev, botMsg]);
        setIsChatLoading(false);
      } catch (err: any) {
        clearTimeout(timeoutId);
        console.error("Thangam API Error:", err);
        
        // Graceful offline fallback chatbot response
        const fallback = getOfflineChatbotResponse(text);
        const recommendedProducts = products.filter(p => fallback.productIds.includes(p.id));
        
        const botMsg: ChatMessage = {
          id: `bot-fallback-${Date.now()}`,
          sender: 'bot',
          text: fallback.text,
          products: recommendedProducts.length > 0 ? recommendedProducts : undefined
        };
        
        setChatMessages(prev => [...prev, botMsg]);
        setIsChatLoading(false);
      }
    };

    fetchBotResponse();
  };

  const verifyPincode = (pincode: string): boolean => {
    // Validate Chennai pincodes (start with 600)
    if (!/^\d{6}$/.test(pincode)) {
      setPincodeChecked(true);
      setPincodeError("Please enter a valid 6-digit pincode.");
      return false;
    }

    if (pincode.startsWith('600')) {
      setPincodeChecked(true);
      setPincodeError(null);
      // Give a dynamic delivery time depending on distance (e.g. 600004 Mylapore is 10 min, others 15-20 min)
      const lastDigit = parseInt(pincode.charAt(5));
      if (lastDigit === 4 || lastDigit === 1) {
        setDeliveryMinutes(10);
      } else if (lastDigit % 2 === 0) {
        setDeliveryMinutes(15);
      } else {
        setDeliveryMinutes(22);
      }
      return true;
    } else {
      setPincodeChecked(true);
      setPincodeError("Sorry, we currently deliver only within Chennai limits.");
      return false;
    }
  };

  return (
    <AppContext.Provider
      value={{
        products,
        categories: CATEGORIES,
        cart,
        cartCount,
        cartTotal,
        user,
        currentScreen,
        selectedProductId,
        activeTheme,
        chatMessages,
        isChatLoading,
        isChatOpen,
        pincodeChecked,
        pincodeError,
        deliveryMinutes,
        thangamApiKey,
        isSubscribed,
        pantryItems,
        
        login,
        logout,
        setScreen,
        setSelectedProductId,
        addToCart,
        removeFromCart,
        updateCartQuantity,
        clearCart,
        switchTheme,
        toggleChat,
        sendChatMessage,
        verifyPincode,
        setThangamApiKey,
        setIsSubscribed,
        wheelDiscount,
        setWheelDiscount,
        selectedCategory,
        setSelectedCategory,
        updateAddress,
        refillPantryItem,
        refillAllLow
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
