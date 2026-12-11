export type ProductCategory =
  | 'Fashion'
  | 'Electronics'
  | 'Mobiles'
  | 'Beauty'
  | 'Home'
  | 'Appliances'
  | 'Furniture';

export type CategoryFilter = 'All' | ProductCategory | 'Saved';

export type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'rating-desc';

export interface ProductVariant {
  id: string;
  name: string;
  swatchHex: string;
  priceDelta: number;
  inStock: boolean;
}

export interface ProductSpec {
  label: string;
  value: string;
}

export type ArchitecturalDiagramType = 'desk-tray' | 'wall-sconce' | 'material-kit';

export interface Product {
  id: string;
  sku: string;
  name: string;
  brand: string;
  category: ProductCategory;
  materialSummary: string;
  origin: string;
  price: number;
  originalPrice: number;
  rating: number;
  reviewCount: number;
  description: string;
  availabilityNote?: string;
  imageUrl?: string;
  diagramType?: ArchitecturalDiagramType;
  variants: ProductVariant[];
  specs: ProductSpec[];
  featuredOrder: number;
}

export interface CartItem {
  productId: string;
  variantId: string;
  quantity: number;
}

export interface ShippingDetails {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
  country: string;
}

export type PaymentMethod = 'card' | 'cod';

export type DeliveryMethod = 'standard' | 'express';

export interface OrderRecord {
  orderNumber: string;
  createdAt: string;
  status: 'Confirmed — Preparing Shipment' | 'Dispatched';
  items: Array<{
    productId: string;
    name: string;
    variantName: string;
    sku: string;
    unitPrice: number;
    quantity: number;
    imageUrl?: string;
    diagramType?: ArchitecturalDiagramType;
  }>;
  shipping: ShippingDetails;
  deliveryMethod: DeliveryMethod;
  paymentMethod: PaymentMethod;
  promoCode?: string;
  subtotal: number;
  discount: number;
  shippingCost: number;
  total: number;
  estimatedDelivery: string;
}
