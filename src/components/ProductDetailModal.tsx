import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Heart,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingCart,
  Star,
  Truck,
  X,
  Zap,
} from 'lucide-react';
import { Product } from '../types/store';
import { FREE_SHIPPING_THRESHOLD } from '../data/products';
import { ProductMedia } from './ProductMedia';

interface ProductDetailModalProps {
  product: Product | null;
  isSaved: boolean;
  onClose: () => void;
  onToggleWishlist: (productId: string) => void;
  onAddToBag: (productId: string, variantId: string, quantity: number) => void;
  onBuyNow: (productId: string, variantId: string, quantity: number) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  isSaved,
  onClose,
  onToggleWishlist,
  onAddToBag,
  onBuyNow,
}) => {
  const [selectedVariantId, setSelectedVariantId] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(1);
  const [activeTab, setActiveTab] = useState<'specs' | 'shipping'>('specs');

  useEffect(() => {
    if (product) {
      const firstInStock = product.variants.find((v) => v.inStock) ?? product.variants[0];
      setSelectedVariantId(firstInStock.id);
      setQuantity(1);
      setActiveTab('specs');
    }
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  const selectedVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0];
  const unitPrice = product.price + selectedVariant.priceDelta;
  const originalUnitPrice = product.originalPrice + selectedVariant.priceDelta;
  const discountPct = Math.round(((originalUnitPrice - unitPrice) / originalUnitPrice) * 100);
  const lineTotal = unitPrice * quantity;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-6 bg-black/55 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-5xl h-full sm:h-auto sm:max-h-[90vh] bg-white sm:rounded-lg border border-black/[0.1] overflow-y-auto shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product details"
          className="sticky top-4 float-right mr-4 mt-4 z-10 w-9 h-9 rounded-md bg-[#F1F3F6] border border-black/[0.08] flex items-center justify-center text-[#212121] hover:bg-[#E4E7EC] transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 p-6 sm:p-9 clear-both">
          {/* Left Sticky Gallery */}
          <div className="lg:col-span-5 lg:sticky lg:top-8 self-start">
            <div className="aspect-[4/3] w-full rounded-md overflow-hidden bg-[#F1F3F6] border border-black/[0.06]">
              <ProductMedia
                imageUrl={product.imageUrl}
                diagramType={product.diagramType}
                alt={product.name}
                sku={product.sku}
              />
            </div>

            <div className="mt-3 flex items-center justify-between text-xs text-[#61646B] px-1">
              <span className="font-mono">{product.sku}</span>
              <span>{product.origin}</span>
            </div>

            {/* Dual Flipkart Action Buttons on Desktop Gallery Bottom */}
            <div className="mt-5 grid grid-cols-2 gap-3">
              <button
                type="button"
                disabled={!selectedVariant.inStock}
                onClick={() => {
                  onAddToBag(product.id, selectedVariant.id, quantity);
                  onClose();
                }}
                className="h-11 px-4 inline-flex items-center justify-center gap-2 text-xs sm:text-sm font-bold bg-[#FF9F00] text-[#141517] rounded-sm hover:bg-[#F39700] disabled:bg-[#E0E2E6] disabled:text-[#757880] disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                <ShoppingCart className="w-4 h-4" aria-hidden="true" />
                <span>Add to Cart</span>
              </button>

              <button
                type="button"
                disabled={!selectedVariant.inStock}
                onClick={() => {
                  onBuyNow(product.id, selectedVariant.id, quantity);
                  onClose();
                }}
                className="h-11 px-4 inline-flex items-center justify-center gap-2 text-xs sm:text-sm font-bold bg-[#FB641B] text-white rounded-sm hover:bg-[#EA580C] disabled:bg-[#E0E2E6] disabled:text-[#757880] disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                <Zap className="w-4 h-4" aria-hidden="true" />
                <span>Buy Now · ${lineTotal.toFixed(0)}</span>
              </button>
            </div>
          </div>

          {/* Right Contiguous Purchase Details */}
          <div className="lg:col-span-7 flex flex-col">
            <div className="text-xs font-medium uppercase tracking-wider text-[#2874F0] mb-1.5">
              {product.category}
              <span aria-hidden="true"> · </span>
              {product.brand}
            </div>

            <h2
              id="pdp-title"
              className="font-display text-2xl sm:text-3xl font-bold text-[#212121] tracking-tight mb-2.5"
            >
              {product.name}
            </h2>

            {/* Rating + Availability */}
            <div className="flex flex-wrap items-center gap-4 text-xs pb-4 mb-4 border-b border-black/[0.08]">
              <div className="inline-flex items-center gap-1.5 font-semibold text-[#388E3C]">
                <span className="tabular-nums">{product.rating.toFixed(1)}</span>
                <Star className="w-3.5 h-3.5 fill-[#388E3C] text-[#388E3C]" aria-hidden="true" />
                <span className="text-[#61646B] font-normal tabular-nums">
                  {product.reviewCount.toLocaleString()} Ratings
                </span>
              </div>

              <span aria-hidden="true" className="text-black/20">|</span>

              <div className="inline-flex items-center gap-1.5 font-medium">
                {selectedVariant.inStock ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-[#388E3C]" aria-hidden="true" />
                    <span className="text-[#388E3C]">In Stock · Ready to dispatch</span>
                  </>
                ) : (
                  <>
                    <AlertCircle className="w-4 h-4 text-[#B91C1C]" aria-hidden="true" />
                    <span className="text-[#B91C1C]">Temporarily Sold Out</span>
                  </>
                )}
              </div>
            </div>

            {/* Pricing Block */}
            <div className="flex items-baseline gap-3 mb-5">
              <span className="font-mono text-3xl font-bold text-[#212121] tabular-nums">
                ${unitPrice.toFixed(0)}
              </span>
              <span className="font-mono text-base text-[#878787] line-through tabular-nums">
                ${originalUnitPrice.toFixed(0)}
              </span>
              {discountPct > 0 && (
                <span className="text-sm font-bold text-[#388E3C] tabular-nums">
                  {discountPct}% off
                </span>
              )}
            </div>

            <p className="text-sm sm:text-[15px] leading-relaxed text-[#424448] mb-6">
              {product.description}
            </p>

            {/* Variant Selector */}
            <div className="mb-6">
              <div className="flex items-center justify-between text-xs mb-2.5">
                <span className="font-semibold text-[#212121]">Variant &amp; Finish</span>
                <span className="text-[#61646B]">{selectedVariant.name}</span>
              </div>
              <div className="flex flex-wrap gap-2.5">
                {product.variants.map((variant) => {
                  const active = variant.id === selectedVariant.id;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => setSelectedVariantId(variant.id)}
                      className={`inline-flex items-center gap-2 px-3 py-2 text-xs font-medium rounded-sm border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#F0F5FF] border-[#2874F0] text-[#212121]'
                          : 'bg-[#F1F3F6] border-transparent text-[#424448] hover:border-black/15'
                      } ${!variant.inStock ? 'opacity-65' : ''}`}
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-black/20 shrink-0"
                        style={{ backgroundColor: variant.swatchHex }}
                      />
                      <span>{variant.name}</span>
                      {variant.priceDelta !== 0 && (
                        <span className="font-mono text-[11px] text-[#61646B]">
                          ({variant.priceDelta > 0 ? `+$${variant.priceDelta}` : `-$${Math.abs(variant.priceDelta)}`})
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quantity + Wishlist */}
            <div className="flex items-center gap-3 mb-6">
              <div className="inline-flex items-center justify-between border border-black/[0.14] bg-white rounded-sm h-10 px-2 w-32 shrink-0">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="p-1.5 text-[#424448] hover:text-[#212121] cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="font-mono text-sm font-semibold tabular-nums text-[#212121]">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                  aria-label="Increase quantity"
                  className="p-1.5 text-[#424448] hover:text-[#212121] cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => onToggleWishlist(product.id)}
                aria-label={isSaved ? 'Remove from wishlist' : 'Save to wishlist'}
                className="h-10 px-4 inline-flex items-center justify-center gap-2 text-xs font-semibold bg-[#F1F3F6] border border-black/[0.08] rounded-sm text-[#212121] hover:bg-[#E6E9EF] transition-colors shrink-0 cursor-pointer"
              >
                <Heart className={`w-4 h-4 ${isSaved ? 'fill-[#FB641B] text-[#FB641B]' : ''}`} />
                <span>{isSaved ? 'Saved' : 'Wishlist'}</span>
              </button>
            </div>

            {/* Specs & Delivery Tabs */}
            <div className="border-t border-black/[0.08] pt-5">
              <div className="flex items-center gap-6 border-b border-black/[0.08] mb-4">
                <button
                  type="button"
                  onClick={() => setActiveTab('specs')}
                  className={`pb-2.5 text-xs font-semibold uppercase tracking-wider border-b-2 transition-colors cursor-pointer ${
                    activeTab === 'specs'
                      ? 'border-[#2874F0] text-[#2874F0]'
                      : 'border-transparent text-[#61646B] hover:text-[#212121]'
                  }`}
                >
                  Specifications
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('shipping')}
                  className={`pb-2.5 text-xs font-semibold uppercase tracking-wider border-b-2 transition-colors cursor-pointer ${
                    activeTab === 'shipping'
                      ? 'border-[#2874F0] text-[#2874F0]'
                      : 'border-transparent text-[#61646B] hover:text-[#212121]'
                  }`}
                >
                  Delivery &amp; Warranty
                </button>
              </div>

              {activeTab === 'specs' ? (
                <dl className="divide-y divide-black/[0.06] text-sm">
                  {product.specs.map((spec) => (
                    <div key={spec.label} className="py-2.5 flex items-baseline justify-between gap-4">
                      <dt className="text-[#61646B] shrink-0">{spec.label}</dt>
                      <dd className="text-[#212121] text-right font-mono text-xs">{spec.value}</dd>
                    </div>
                  ))}
                </dl>
              ) : (
                <div className="space-y-3 text-sm text-[#424448]">
                  <div className="flex items-start gap-3">
                    <Truck className="w-4 h-4 text-[#2874F0] mt-0.5 shrink-0" />
                    <p>
                      Free insured shipping on orders over ${FREE_SHIPPING_THRESHOLD}. Cash on Delivery &amp; No-Cost EMI available at checkout.
                    </p>
                  </div>
                  <div className="flex items-start gap-3">
                    <ShieldCheck className="w-4 h-4 text-[#388E3C] mt-0.5 shrink-0" />
                    <p>
                      100% authentic product covered by official manufacturer warranty and 30-day replacement guarantee.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
