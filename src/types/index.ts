export interface Product {
  id: string;
  name: string;
  size: string;
  category: 'serum' | 'moisturizer' | 'sunscreen' | 'bundle';
  concern: string;
  skinType: string;
  activeIngredients: string;
  price: number;
  originalPrice?: number;
  discountPercent?: number;
  bpomNo: string;
  rating: number;
  reviewsCount: number;
  image: string;
  altText: string;
  badge?: string;
  secondaryBadge?: string;
  clinicalRationale?: string;
  amOrPm?: 'am' | 'pm' | 'both';
  isFlashSale?: boolean;
  stockLeft?: number;
  stockPercentage?: number;
  stockStatusText?: string;
  description: string;
  keyBenefits: string[];
  slug?: string;
  stock?: number;
  galleryImages?: string[];
  sizes?: { label: string; volume: string; priceMultiplier?: number }[];
  usageInstructions?: {
    steps: string[];
    timing: string;
    tips: string;
    frequency?: string;
  };
  productInfo?: {
    activeIngredientsDetails: { name: string; percentage?: string; role: string; benefit: string }[];
    texture: string;
    phLevel: string;
    suitableFor: string;
  };
  ingredientsList?: string;
  claims?: { icon: string; title: string; description: string }[];
}

export interface BundleProduct {
  id: string;
  name: string;
  subtitle: string;
  description: string;
  steps: string[];
  price: number;
  originalPrice: number;
  saveAmount: number;
  image: string;
  badgeColor: string;
  includedProductIds: string[];
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface ReviewItem {
  id: string;
  name: string;
  location: string;
  rating: number;
  durationBadge: string;
  comment: string;
  avatar: string;
  verified: boolean;
}

export interface QuizState {
  baseSkinType: string;
  postWashCondition: string;
  concerns: string[];
  lifestyleFactors: string[];
  sunscreenUsage: string;
  routineComplexity: string;
  texturePref: string;
  isPregnantOrNursing: boolean;
  targetGoal: string;
  clientName: string;
  clientContact: string;
}

export interface OrderItem {
  productId: string;
  name: string;
  size: string;
  price: number;
  quantity: number;
  image: string;
}

export interface Order {
  id: string;
  date: string;
  time: string;
  customerName: string;
  location: string;
  phone: string;
  itemsSummary: string;
  itemCount: number;
  items: OrderItem[];
  total: number;
  paymentMethod: string;
  paymentStatus: 'Lunas' | 'Menunggu' | 'Gagal';
  orderStatus: 'Menunggu Pembayaran' | 'Perlu Dikirim' | 'Sedang Dikirim' | 'Selesai' | 'Dibatalkan';
  courier: string;
  serviceType: string;
  trackingNo?: string;
  shippingAddress: string;
  courierNotes?: string;
  thumbnail: string;
}

export type ActiveScreen = 'home' | 'catalog' | 'product-detail' | 'quiz' | 'quiz-result' | 'checkout' | 'admin-login' | 'admin';
