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
