export type AttributeType = 'text' | 'number' | 'select' | 'boolean' | 'textarea';

export interface CategoryAttribute {
  key: string;
  label: string;
  type: AttributeType;
  required?: boolean;
  options?: string[];
  unit?: string;
}

export type PurchaseMode = 'CART' | 'INQUIRY';
export type ListingType = 'SALE' | 'RENT';
export type Currency = 'ARS' | 'USD';

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  imageUrl?: string | null;
  parentId?: string | null;
  attributes: CategoryAttribute[];
  sortOrder: number;
  isActive: boolean;
  purchaseMode: PurchaseMode;
  allowsRent: boolean;
  children?: Category[];
  _count?: { products: number; children?: number };
  createdAt?: string;
  updatedAt?: string;
}

export interface ProductImage {
  id?: string;
  url: string;
  publicId?: string | null;
  sortOrder?: number;
}

export type ProductStatus = 'DRAFT' | 'ACTIVE' | 'INACTIVE';
export type ProductCondition = 'NEW' | 'USED';

export interface Product {
  id: string;
  categoryId: string;
  title: string;
  slug: string;
  description?: string | null;
  price: string | null; // Decimal serializado como string; null = "a consultar"
  currency: Currency;
  listingType: ListingType;
  compareAtPrice?: string | null;
  condition: ProductCondition;
  stock: number;
  status: ProductStatus;
  isFeatured: boolean;
  location?: string | null;
  attributes: Record<string, unknown>;
  viewCount: number;
  images: ProductImage[];
  category: {
    id: string;
    name: string;
    slug: string;
    purchaseMode: PurchaseMode;
    allowsRent: boolean;
  };
  createdAt: string;
  updatedAt: string;
}

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface SiteConfig {
  siteName: string;
  whatsappNumber: string;
  cloudinary: { cloudName: string; apiKey: string };
}

export interface Consultation {
  id: string;
  productId?: string | null;
  product?: { id: string; title: string; slug: string } | null;
  items?: { productId: string; title?: string; qty: number; price: number }[] | null;
  message?: string | null;
  createdAt: string;
}

export interface AdminStats {
  totals: {
    products: number;
    activeProducts: number;
    draftProducts: number;
    outOfStock: number;
    categories: number;
    consultations: number;
    consultationsLast30d: number;
  };
  productsByCategory: { categoryId: string; category: string; count: number }[];
  topProducts: { id: string; title: string; slug: string; viewCount: number; price: string | null; currency: Currency }[];
  recentConsultations: Consultation[];
}
