import React, { useEffect, useState } from 'react';
import { Check, Minus, Plus, ShoppingBag, Trash2, X, AlertCircle } from 'lucide-react';
import { CartItem, Product } from '../types/store';
import { FREE_SHIPPING_THRESHOLD, STANDARD_SHIPPING_FEE } from '../data/products';
import { ProductMedia } from './ProductMedia';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  products: Product[];
  promoCode: string;
  onApplyPromo: (code: string) => void;
  onUpdateQty: (productId: string, variantId: string, delta: number) => void;
  onRemoveItem: (productId: string, variantId: string) => void;
  onProceedToCheckout: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  cartItems,
  products,
  promoCode,
  onApplyPromo,
  onUpdateQty,
  onRemoveItem,
  onProceedToCheckout,
}) => {
  const [promoInput, setPromoInput] = useState(promoCode);
  const [promoStatus, setPromoStatus] = useState<'idle' | 'applied' | 'invalid'>('idle');

  useEffect(() => {
    setPromoInput(promoCode);
    setPromoStatus(promoCode === 'KANSO10' ? 'applied' : 'idle');
  }, [promoCode]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const detailedItems = cartItems
    .map((item) => {
      const product = products.find((p) => p.id === item.productId);
      if (!product) return null;
      const variant = product.variants.find((v) => v.id === item.variantId) ?? product.variants[0];
      const unitPrice = product.price + variant.priceDelta;
      return {
        ...item,
        product,
        variant,
        unitPrice,
        lineTotal: unitPrice * item.quantity,
      };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  const subtotal = detailedItems.reduce((sum, item) => sum + item.lineTotal, 0);
  const discount = promoCode === 'KANSO10' ? Math.round(subtotal * 0.1) : 0;
  const discountedSubtotal = subtotal - discount;
  const qualifiesFreeShipping = discountedSubtotal >= FREE_SHIPPING_THRESHOLD;
  const shippingCost = detailedItems.length === 0 ? 0 : qualifiesFreeShipping ? 0 : STANDARD_SHIPPING_FEE;
  const total = discountedSubtotal + shippingCost;
  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - discountedSubtotal);
  const progressPct = Math.min(100, Math.round((discountedSubtotal / FREE_SHIPPING_THRESHOLD) * 100));

  const handlePromoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = promoInput.trim().toUpperCase();
    if (!cleaned) {
      onApplyPromo('');
      setPromoStatus('idle');
      return;
    }
    if (cleaned === 'KANSO10') {
      onApplyPromo('KANSO10');
      setPromoStatus('applied');
    } else {
      setPromoStatus('invalid');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="bag-drawer-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md h-full bg-[#F8F8F7] border-l border-black/[0.1] flex flex-col shadow-2xl">
        {/* Drawer Header */}
        <div className="px-6 py-5 border-b border-black/[0.08] flex items-center justify-between">
          <div>
            <h2 id="bag-drawer-title" className="font-display text-xl font-medium text-[#141517]">
              Shopping Bag
            </h2>
            <p className="text-xs text-[#5A5C60] tabular-nums mt-0.5">
              {detailedItems.reduce((acc, item) => acc + item.quantity, 0)} items selected
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close shopping bag"
            className="w-9 h-9 rounded-md flex items-center justify-center text-[#4A4C50] hover:text-[#141517] hover:bg-black/[0.05] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free Shipping Threshold Bar */}
        {detailedItems.length > 0 && (
          <div className="px-6 py-3.5 bg-[#F1F3F6] border-b border-black/[0.06]">
            <p className="text-xs text-[#212121] mb-2">
              {qualifiesFreeShipping ? (
                <span className="font-semibold text-[#388E3C]">
                  Complimentary insured delivery unlocked
                </span>
              ) : (
                <>
                  Add <span className="font-mono font-semibold tabular-nums">${remainingForFreeShipping}</span> more for free insured shipping
                </>
              )}
            </p>
            <div className="w-full h-1.5 bg-black/[0.08] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#2874F0] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        )}

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto px-6 py-6 bg-white">
          {detailedItems.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-12 h-12 rounded-full bg-[#F1F3F6] flex items-center justify-center text-[#2874F0] mb-4">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <p className="font-display text-lg font-bold text-[#212121] mb-1.5">Your cart is empty</p>
              <p className="text-sm text-[#61646B] max-w-[26ch] mb-6">
                Explore Fashion, Electronics, Mobiles, Beauty, Home, Appliances, and Furniture to start.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 text-sm font-semibold bg-[#2874F0] text-white rounded-sm hover:bg-[#1F63D6] transition-colors cursor-pointer"
              >
                Shop Now
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-black/[0.08]">
              {detailedItems.map((item) => (
                <li
                  key={`${item.productId}-${item.variantId}`}
                  className="py-5 first:pt-0 last:pb-0 flex gap-4"
                >
                  <div className="w-24 h-20 rounded-sm overflow-hidden bg-[#F1F3F6] border border-black/[0.06] shrink-0">
                    <ProductMedia
                      imageUrl={item.product.imageUrl}
                      diagramType={item.product.diagramType}
                      alt={item.product.name}
                      sku={item.product.sku}
                    />
                  </div>

                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="text-sm font-semibold text-[#212121] truncate">
                          {item.product.name}
                        </h3>
                        <p className="text-xs text-[#61646B] truncate mt-0.5">
                          {item.variant.name}
                        </p>
                      </div>
                      <span className="font-mono text-sm font-bold text-[#212121] tabular-nums shrink-0">
                        ${item.lineTotal.toFixed(0)}
                      </span>
                    </div>

                    <div className="flex items-center justify-between mt-3">
                      <div className="inline-flex items-center border border-black/[0.14] bg-white rounded-sm h-8">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.productId, item.variantId, -1)}
                          aria-label={`Decrease quantity of ${item.product.name}`}
                          className="px-2.5 h-full text-[#424448] hover:text-[#212121] cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="px-2 font-mono text-xs tabular-nums text-[#212121]">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.productId, item.variantId, 1)}
                          aria-label={`Increase quantity of ${item.product.name}`}
                          className="px-2.5 h-full text-[#424448] hover:text-[#212121] cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.productId, item.variantId)}
                        aria-label={`Remove ${item.product.name}`}
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#61646B] hover:text-[#B91C1C] transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remove</span>
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer Totals + Checkout CTA */}
        {detailedItems.length > 0 && (
          <div className="px-6 py-5 border-t border-black/[0.08] bg-[#F8F9FA]">
            <form onSubmit={handlePromoSubmit} className="mb-4">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={promoInput}
                  onChange={(e) => {
                    setPromoInput(e.target.value);
                    if (promoStatus === 'invalid') setPromoStatus('idle');
                  }}
                  placeholder="Promo code (try KANSO10)"
                  aria-label="Promotional code"
                  className="flex-1 h-9 px-3 text-xs bg-white border border-black/[0.14] rounded-sm text-[#212121] placeholder:text-[#757880]"
                />
                <button
                  type="submit"
                  className="px-3.5 h-9 text-xs font-semibold bg-[#2874F0] text-white rounded-sm hover:bg-[#1F63D6] transition-colors cursor-pointer"
                >
                  Apply
                </button>
              </div>
              {promoStatus === 'applied' && (
                <p className="mt-1.5 inline-flex items-center gap-1 text-xs font-medium text-[#388E3C]">
                  <Check className="w-3.5 h-3.5" />
                  <span>10% discount code KANSO10 applied</span>
                </p>
              )}
              {promoStatus === 'invalid' && (
                <p className="mt-1.5 inline-flex items-center gap-1 text-xs text-[#B91C1C]">
                  <AlertCircle className="w-3.5 h-3.5" />
                  <span>Invalid code. Try KANSO10 for 10% off.</span>
                </p>
              )}
            </form>

            <dl className="space-y-2 text-sm mb-5">
              <div className="flex justify-between text-[#61646B]">
                <dt>Subtotal</dt>
                <dd className="font-mono tabular-nums text-[#212121]">${subtotal.toFixed(0)}</dd>
              </div>
              {discount > 0 && (
                <div className="flex justify-between font-medium text-[#388E3C]">
                  <dt>Discount (KANSO10)</dt>
                  <dd className="font-mono tabular-nums">-${discount.toFixed(0)}</dd>
                </div>
              )}
              <div className="flex justify-between text-[#61646B]">
                <dt>Delivery Charges</dt>
                <dd className="font-mono tabular-nums text-[#388E3C] font-medium">
                  {shippingCost === 0 ? 'Free' : `$${shippingCost.toFixed(0)}`}
                </dd>
              </div>
              <div className="pt-2.5 border-t border-black/[0.08] flex justify-between text-base font-bold text-[#212121]">
                <dt>Total Amount</dt>
                <dd className="font-mono tabular-nums">${total.toFixed(0)}</dd>
              </div>
            </dl>

            <button
              type="button"
              onClick={onProceedToCheckout}
              className="w-full h-11 text-sm font-bold bg-[#FB641B] text-white rounded-sm hover:bg-[#EA580C] transition-colors cursor-pointer uppercase tracking-wide"
            >
              Place Order
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
