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
  syncedToSheet?: boolean;
  status: string;
}

export interface SheetRowOrder {
  orderId: string;
  timestamp: string;
  customerName: string;
  phone: string;
  address: string;
  city: string;
  productSummary: string;
  extraPacking: string;
  totalQty: string;
  productSubtotal: string;
  packingFee: string;
  totalAmount: string;
  status: string;
}

export interface LinkedSpreadsheet {
  spreadsheetId: string;
  spreadsheetUrl: string;
  title: string;
  sheetName: string;
}

export interface UserProfile {
  name: string;
  email: string;
}
