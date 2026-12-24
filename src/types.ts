export type ProductCategory = 'gentleman' | 'woman';

export type ActiveTab = 'all' | 'gentleman' | 'woman';

export type BottleSize = '30ml';

export interface ProductNotes {
  top: string;
  middle: string;
  base: string;
}

export interface Product {
  id: string;
  title: string;
  shortName: string;
  concentration: string;
  size: BottleSize;
  category: ProductCategory;
  craftedFor: string;
  family: string;
  price: number;
  soldOut: boolean;
  image: string;
  boxImage: string;
  moodImage: string;
  moodCaption: string;
  detailCardImage: string;
  summary: string;
  fullDescription: string;
  persona: string;
  notes: ProductNotes;
  batchCode: string;
  madeIn: string;
  shopeeUrl: string;
}

export interface CartItem {
  productId: string;
  size: BottleSize;
  extraPacking: boolean;
  quantity: number;
}

export interface OrderRecordItem {
  title: string;
  size: BottleSize;
  extraPacking: boolean;
  quantity: number;
  unitPrice: number;
}

export interface OrderRecord {
  id: string;
  createdAt: string;
  customerName: string;
  phone: string;
  address: string;
  city: string;
  items: OrderRecordItem[];
  productSubtotal: number;
  packingFee: number;
  subtotal: number;
  totalQty: number;
  status: string;
}

export interface UserProfile {
  uid?: string;
  name: string;
  email: string;
  photoURL?: string;
  provider?: 'google' | 'local';
}

export interface ProductReview {
  id: string;
  productId: string;
  buyerUsername: string;
  anonymous: boolean;
  rating: number;
  reviewText: string;
  productQuality: number;
  sellerService: number;
  deliveryService: number;
  imageUrl?: string;
  videoUrl?: string;
  variantLabel?: string;
  reviewDate: string;
  replyText?: string;
  replyDate?: string;
  sourceUrl: string;
}

export interface ProductReviewStats {
  count: number;
  average: number;
  distribution: Record<1 | 2 | 3 | 4 | 5, number>;
  avgQuality: number;
  avgService: number;
  avgDelivery: number;
}
