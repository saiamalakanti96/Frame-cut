import React, { useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, CreditCard, PackageCheck, Truck, X } from 'lucide-react';
import {
  CartItem,
  DeliveryMethod,
  OrderRecord,
  PaymentMethod,
  Product,
  ShippingDetails,
} from '../types/store';
import {
  EXPRESS_SHIPPING_FEE,
  FREE_SHIPPING_THRESHOLD,
  STANDARD_SHIPPING_FEE,
} from '../data/products';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  products: Product[];
  promoCode: string;
  onOrderConfirmed: (order: OrderRecord) => void;
}

const INITIAL_SHIPPING: ShippingDetails = {
  fullName: '',
  email: '',
  phone: '',
  address: '',
  city: '',
  postalCode: '',
  country: 'United States',
};

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  isOpen,
  onClose,
  cartItems,
  products,
  promoCode,
  onOrderConfirmed,
}) => {
  const [step, setStep] = useState<'shipping' | 'payment' | 'confirmation'>('shipping');
  const [shipping, setShipping] = useState<ShippingDetails>(INITIAL_SHIPPING);
  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod>('standard');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('card');
  const [cardLast4Input, setCardLast4Input] = useState('4242');
  const [errors, setErrors] = useState<Partial<Record<keyof ShippingDetails, string>>>({});
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);

  useEffect(() => {
    if (isOpen) {
      setStep('shipping');
      setErrors({});
      setConfirmedOrder(null);
    }
  }, [isOpen]);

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
        productId: product.id,
        name: product.name,
        variantName: variant.name,
        sku: product.sku,
        unitPrice,
        quantity: item.quantity,
        imageUrl: product.imageUrl,
        diagramType: product.diagramType,
      };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  const subtotal = detailedItems.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const discount = promoCode === 'KANSO10' ? Math.round(subtotal * 0.1) : 0;
  const discountedSubtotal = subtotal - discount;
  const qualifiesFreeStandard = discountedSubtotal >= FREE_SHIPPING_THRESHOLD;
  const shippingCost =
    deliveryMethod === 'express'
      ? EXPRESS_SHIPPING_FEE
      : qualifiesFreeStandard
        ? 0
        : STANDARD_SHIPPING_FEE;
  const total = discountedSubtotal + shippingCost;

  const validateShipping = () => {
    const nextErrors: Partial<Record<keyof ShippingDetails, string>> = {};
    if (!shipping.fullName.trim()) nextErrors.fullName = 'Recipient name is required';
    if (!shipping.email.includes('@')) nextErrors.email = 'Valid email address is required';
    if (shipping.phone.trim().length < 7) nextErrors.phone = 'Contact phone is required';
    if (!shipping.address.trim()) nextErrors.address = 'Street address is required';
    if (!shipping.city.trim()) nextErrors.city = 'City is required';
    if (!shipping.postalCode.trim()) nextErrors.postalCode = 'Postal code is required';
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleContinueToPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateShipping()) {
      setStep('payment');
    }
  };

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    const orderNum = `KA-${Math.floor(1000 + Math.random() * 8999)}`;
    const estDate = new Date();
    estDate.setDate(estDate.getDate() + (deliveryMethod === 'express' ? 2 : 5));
    const formattedEst = estDate.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });

    const newOrder: OrderRecord = {
      orderNumber: orderNum,
      createdAt: new Date().toISOString(),
      status: 'Confirmed — Preparing Shipment',
      items: detailedItems,
      shipping,
      deliveryMethod,
      paymentMethod,
      promoCode: promoCode || undefined,
      subtotal,
      discount,
      shippingCost,
      total,
      estimatedDelivery: formattedEst,
    };

    setConfirmedOrder(newOrder);
    onOrderConfirmed(newOrder);
    setStep('confirmation');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-6 bg-black/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkout-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-4xl h-full sm:h-auto sm:max-h-[90vh] bg-[#F8F8F7] sm:rounded-xl border border-black/[0.1] overflow-y-auto shadow-2xl">
        {/* Top Bar */}
        <div className="px-6 sm:px-8 py-5 border-b border-black/[0.08] flex items-center justify-between bg-white sticky top-0 z-10">
          <div>
            <h2 id="checkout-title" className="font-display text-xl font-medium text-[#141517]">
              {step === 'confirmation' ? 'Order Confirmation' : 'Studio Checkout'}
            </h2>
            {step !== 'confirmation' && (
              <p className="text-xs text-[#5A5C60] mt-0.5">
                {step === 'shipping' ? 'Step 1 of 2 · Delivery Details' : 'Step 2 of 2 · Courier & Payment'}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close checkout"
            className="w-9 h-9 rounded-md flex items-center justify-center text-[#4A4C50] hover:text-[#141517] hover:bg-black/[0.05] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 sm:p-8">
          {step === 'confirmation' && confirmedOrder ? (
            <div className="max-w-2xl mx-auto py-4">
              <div className="flex items-start gap-4 p-5 rounded-lg bg-[#EAF3EE] border border-[#245A45]/20 mb-8">
                <CheckCircle2 className="w-6 h-6 text-[#245A45] shrink-0 mt-0.5" />
                <div>
                  <p className="font-mono text-sm font-medium text-[#141517]">
                    Order #{confirmedOrder.orderNumber} {confirmedOrder.status}
                  </p>
                  <p className="text-sm text-[#3A3C40] mt-1">
                    Receipt dispatched to <span className="font-medium">{confirmedOrder.shipping.email}</span>. Estimated arrival by{' '}
                    <span className="font-medium">{confirmedOrder.estimatedDelivery}</span>.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pb-6 mb-6 border-b border-black/[0.08] text-sm">
                <div>
                  <p className="text-xs uppercase tracking-wider text-[#5A5C60] mb-2">Ship To</p>
                  <p className="font-medium text-[#141517]">{confirmedOrder.shipping.fullName}</p>
                  <p className="text-[#4A4C50]">{confirmedOrder.shipping.address}</p>
                  <p className="text-[#4A4C50]">
                    {confirmedOrder.shipping.city}, {confirmedOrder.shipping.postalCode}
                  </p>
                  <p className="text-[#4A4C50]">{confirmedOrder.shipping.country}</p>
                  <p className="text-[#4A4C50] font-mono text-xs mt-1">{confirmedOrder.shipping.phone}</p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wider text-[#5A5C60] mb-2">Terms &amp; Dispatch</p>
                  <p className="text-[#141517]">
                    {confirmedOrder.deliveryMethod === 'express'
                      ? 'Express Air Courier (2 Business Days)'
                      : 'Standard Insured Ground (4–5 Business Days)'}
                  </p>
                  <p className="text-[#4A4C50] mt-1">
                    {confirmedOrder.paymentMethod === 'cod'
                      ? 'Cash on Delivery · Verified Recipient'
                      : `Card ending in ${cardLast4Input.slice(-4) || '4242'}`}
                  </p>
                </div>
              </div>

              <h3 className="text-xs uppercase tracking-wider text-[#5A5C60] mb-3">Itemized Summary</h3>
              <ul className="divide-y divide-black/[0.06] mb-6 text-sm">
                {confirmedOrder.items.map((item) => (
                  <li key={`${item.sku}-${item.variantName}`} className="py-3 flex justify-between gap-4">
                    <div>
                      <p className="font-medium text-[#141517]">
                        {item.name} × {item.quantity}
                      </p>
                      <p className="text-xs text-[#5A5C60]">
                        {item.variantName} · <span className="font-mono">{item.sku}</span>
                      </p>
                    </div>
                    <span className="font-mono tabular-nums text-[#141517]">
                      ${(item.unitPrice * item.quantity).toFixed(0)}
                    </span>
                  </li>
                ))}
              </ul>

              <dl className="space-y-2 text-sm border-t border-black/[0.08] pt-4 mb-8">
                <div className="flex justify-between text-[#5A5C60]">
                  <dt>Subtotal</dt>
                  <dd className="font-mono tabular-nums">${confirmedOrder.subtotal.toFixed(0)}</dd>
                </div>
                {confirmedOrder.discount > 0 && (
                  <div className="flex justify-between text-[#245A45]">
                    <dt>Studio Code ({confirmedOrder.promoCode})</dt>
                    <dd className="font-mono tabular-nums">-${confirmedOrder.discount.toFixed(0)}</dd>
                  </div>
                )}
                <div className="flex justify-between text-[#5A5C60]">
                  <dt>Shipping</dt>
                  <dd className="font-mono tabular-nums">
                    {confirmedOrder.shippingCost === 0 ? 'Free' : `$${confirmedOrder.shippingCost.toFixed(0)}`}
                  </dd>
                </div>
                <div className="flex justify-between text-base font-semibold text-[#141517] pt-2 border-t border-black/[0.08]">
                  <dt>
                    {confirmedOrder.paymentMethod === 'cod' ? 'Total Due on Delivery' : 'Total Paid'}
                  </dt>
                  <dd className="font-mono tabular-nums">${confirmedOrder.total.toFixed(0)}</dd>
                </div>
              </dl>

              <button
                type="button"
                onClick={onClose}
                className="w-full h-11 text-sm font-bold bg-[#2874F0] text-white rounded-sm hover:bg-[#1F63D6] transition-colors cursor-pointer"
              >
                Return to Storefront
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Left Form */}
              <div className="lg:col-span-7">
                {step === 'shipping' ? (
                  <form onSubmit={handleContinueToPayment} noValidate className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="chk-name" className="block text-xs font-medium text-[#2A2B2E] mb-1.5">
                          Full Name
                        </label>
                        <input
                          id="chk-name"
                          type="text"
                          value={shipping.fullName}
                          onChange={(e) => setShipping({ ...shipping, fullName: e.target.value })}
                          placeholder="Clara Lindqvist"
                          className="w-full h-10 px-3 text-sm bg-white border border-black/[0.12] rounded-md"
                        />
                        {errors.fullName && <p className="text-xs text-[#8A2C2C] mt-1">{errors.fullName}</p>}
                      </div>

                      <div>
                        <label htmlFor="chk-phone" className="block text-xs font-medium text-[#2A2B2E] mb-1.5">
                          Phone Number
                        </label>
                        <input
                          id="chk-phone"
                          type="tel"
                          value={shipping.phone}
                          onChange={(e) => setShipping({ ...shipping, phone: e.target.value })}
                          placeholder="+1 (415) 555-0148"
                          className="w-full h-10 px-3 text-sm bg-white border border-black/[0.12] rounded-md"
                        />
                        {errors.phone && <p className="text-xs text-[#8A2C2C] mt-1">{errors.phone}</p>}
                      </div>
                    </div>

                    <div>
                      <label htmlFor="chk-email" className="block text-xs font-medium text-[#2A2B2E] mb-1.5">
                        Email Address
                      </label>
                      <input
                        id="chk-email"
                        type="email"
                        value={shipping.email}
                        onChange={(e) => setShipping({ ...shipping, email: e.target.value })}
                        placeholder="clara@studionord.com"
                        className="w-full h-10 px-3 text-sm bg-white border border-black/[0.12] rounded-md"
                      />
                      {errors.email && <p className="text-xs text-[#8A2C2C] mt-1">{errors.email}</p>}
                    </div>

                    <div>
                      <label htmlFor="chk-address" className="block text-xs font-medium text-[#2A2B2E] mb-1.5">
                        Street Address
                      </label>
                      <input
                        id="chk-address"
                        type="text"
                        value={shipping.address}
                        onChange={(e) => setShipping({ ...shipping, address: e.target.value })}
                        placeholder="442 Sutter Street, Suite 4B"
                        className="w-full h-10 px-3 text-sm bg-white border border-black/[0.12] rounded-md"
                      />
                      {errors.address && <p className="text-xs text-[#8A2C2C] mt-1">{errors.address}</p>}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label htmlFor="chk-city" className="block text-xs font-medium text-[#2A2B2E] mb-1.5">
                          City
                        </label>
                        <input
                          id="chk-city"
                          type="text"
                          value={shipping.city}
                          onChange={(e) => setShipping({ ...shipping, city: e.target.value })}
                          placeholder="San Francisco"
                          className="w-full h-10 px-3 text-sm bg-white border border-black/[0.12] rounded-md"
                        />
                        {errors.city && <p className="text-xs text-[#8A2C2C] mt-1">{errors.city}</p>}
                      </div>

                      <div>
                        <label htmlFor="chk-postal" className="block text-xs font-medium text-[#2A2B2E] mb-1.5">
                          Postal Code
                        </label>
                        <input
                          id="chk-postal"
                          type="text"
                          value={shipping.postalCode}
                          onChange={(e) => setShipping({ ...shipping, postalCode: e.target.value })}
                          placeholder="94108"
                          className="w-full h-10 px-3 text-sm bg-white border border-black/[0.12] rounded-md"
                        />
                        {errors.postalCode && <p className="text-xs text-[#8A2C2C] mt-1">{errors.postalCode}</p>}
                      </div>

                      <div>
                        <label htmlFor="chk-country" className="block text-xs font-medium text-[#2A2B2E] mb-1.5">
                          Country
                        </label>
                        <select
                          id="chk-country"
                          value={shipping.country}
                          onChange={(e) => setShipping({ ...shipping, country: e.target.value })}
                          className="w-full h-10 px-3 text-sm bg-white border border-black/[0.12] rounded-md"
                        >
                          <option value="United States">United States</option>
                          <option value="Canada">Canada</option>
                          <option value="United Kingdom">United Kingdom</option>
                          <option value="Denmark">Denmark</option>
                          <option value="Japan">Japan</option>
                        </select>
                      </div>
                    </div>

                    <div className="pt-4">
                      <button
                        type="submit"
                        className="w-full h-11 text-sm font-bold bg-[#2874F0] text-white rounded-sm hover:bg-[#1F63D6] transition-colors cursor-pointer"
                      >
                        Continue to Courier &amp; Payment
                      </button>
                    </div>
                  </form>
                ) : (
                  <form onSubmit={handlePlaceOrder} className="space-y-6">
                    <button
                      type="button"
                      onClick={() => setStep('shipping')}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4A4C50] hover:text-[#141517] cursor-pointer"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>Edit Shipping Address</span>
                    </button>

                    <div>
                      <h3 className="text-xs uppercase tracking-wider text-[#5A5C60] mb-3">
                        Courier Speed
                      </h3>
                      <div className="space-y-2.5">
                        <label
                          className={`flex items-center justify-between p-4 rounded-lg border cursor-pointer transition-colors ${
                            deliveryMethod === 'standard'
                              ? 'bg-white border-[#2874F0]'
                              : 'bg-[#EFEFED]/70 border-black/[0.08]'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <input
                              type="radio"
                              name="delivery"
                              checked={deliveryMethod === 'standard'}
                              onChange={() => setDeliveryMethod('standard')}
                            />
                            <Truck className="w-4 h-4 text-[#2874F0]" />
                            <div>
                              <p className="text-sm font-medium text-[#141517]">Standard Insured Courier</p>
                              <p className="text-xs text-[#5A5C60]">
                                4–5 business days · Free over ${FREE_SHIPPING_THRESHOLD}
                              </p>
                            </div>
                          </div>
                          <span className="font-mono text-sm font-medium tabular-nums">
                            {qualifiesFreeStandard ? 'Free' : `$${STANDARD_SHIPPING_FEE}`}
                          </span>
                        </label>

                        <label
                          className={`flex items-center justify-between p-4 rounded-lg border cursor-pointer transition-colors ${
                            deliveryMethod === 'express'
                              ? 'bg-white border-[#2874F0]'
                              : 'bg-[#EFEFED]/70 border-black/[0.08]'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <input
                              type="radio"
                              name="delivery"
                              checked={deliveryMethod === 'express'}
                              onChange={() => setDeliveryMethod('express')}
                            />
                            <Truck className="w-4 h-4 text-[#2874F0]" />
                            <div>
                              <p className="text-sm font-medium text-[#141517]">Express Air Priority</p>
                              <p className="text-xs text-[#5A5C60]">2 business days with white-glove signature</p>
                            </div>
                          </div>
                          <span className="font-mono text-sm font-medium tabular-nums">${EXPRESS_SHIPPING_FEE}</span>
                        </label>
                      </div>
                    </div>

                    <div>
                      <h3 className="text-xs uppercase tracking-wider text-[#5A5C60] mb-3">
                        Payment Method
                      </h3>
                      <div className="space-y-2.5">
                        <label
                          className={`block p-4 rounded-lg border cursor-pointer transition-colors ${
                            paymentMethod === 'card'
                              ? 'bg-white border-[#2874F0]'
                              : 'bg-[#EFEFED]/70 border-black/[0.08]'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <input
                              type="radio"
                              name="payment"
                              checked={paymentMethod === 'card'}
                              onChange={() => setPaymentMethod('card')}
                            />
                            <CreditCard className="w-4 h-4 text-[#2874F0]" />
                            <span className="text-sm font-medium text-[#141517]">Credit or Debit Card</span>
                          </div>
                          {paymentMethod === 'card' && (
                            <div className="mt-3 pt-3 border-t border-black/[0.06] grid grid-cols-2 gap-3">
                              <div>
                                <label htmlFor="card-num" className="block text-[11px] text-[#5A5C60] mb-1">
                                  Card Ending (Demo Simulation)
                                </label>
                                <input
                                  id="card-num"
                                  type="text"
                                  maxLength={19}
                                  value={cardLast4Input}
                                  onChange={(e) => setCardLast4Input(e.target.value)}
                                  className="w-full h-9 px-3 font-mono text-xs bg-[#F8F8F7] border border-black/[0.12] rounded-md"
                                />
                              </div>
                              <div>
                                <label htmlFor="card-exp" className="block text-[11px] text-[#5A5C60] mb-1">
                                  Expiry
                                </label>
                                <input
                                  id="card-exp"
                                  type="text"
                                  defaultValue="09 / 29"
                                  className="w-full h-9 px-3 font-mono text-xs bg-[#F8F8F7] border border-black/[0.12] rounded-md"
                                />
                              </div>
                            </div>
                          )}
                        </label>

                        <label
                          className={`flex items-start gap-3 p-4 rounded-lg border cursor-pointer transition-colors ${
                            paymentMethod === 'cod'
                              ? 'bg-white border-[#2874F0]'
                              : 'bg-[#EFEFED]/70 border-black/[0.08]'
                          }`}
                        >
                          <input
                            type="radio"
                            name="payment"
                            checked={paymentMethod === 'cod'}
                            onChange={() => setPaymentMethod('cod')}
                            className="mt-1"
                          />
                          <PackageCheck className="w-4 h-4 text-[#2874F0] mt-0.5 shrink-0" />
                          <div>
                            <p className="text-sm font-medium text-[#141517]">
                              Cash on Delivery (Pay Upon Inspection)
                            </p>
                            <p className="text-xs text-[#5A5C60] mt-0.5">
                              Settle <span className="font-mono font-medium">${total.toFixed(0)}</span> directly with our courier upon delivery to {shipping.city || 'your address'}.
                            </p>
                          </div>
                        </label>
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full h-11 text-sm font-bold bg-[#FB641B] text-white rounded-sm hover:bg-[#EA580C] transition-colors cursor-pointer uppercase tracking-wide"
                    >
                      {paymentMethod === 'cod'
                        ? `Confirm Order · $${total.toFixed(0)} Due on Delivery`
                        : `Complete Order · $${total.toFixed(0)}`}
                    </button>
                  </form>
                )}
              </div>

              {/* Right Summary */}
              <aside className="lg:col-span-5 bg-white p-6 rounded-lg border border-black/[0.08] self-start">
                <h3 className="text-xs uppercase tracking-wider text-[#5A5C60] mb-4">
                  Order Summary ({detailedItems.reduce((a, b) => a + b.quantity, 0)} items)
                </h3>
                <ul className="divide-y divide-black/[0.06] mb-5">
                  {detailedItems.map((item) => (
                    <li key={`${item.productId}-${item.variantName}`} className="py-3 flex justify-between gap-3 text-sm">
                      <div className="min-w-0">
                        <p className="font-medium text-[#141517] truncate">
                          {item.name} × {item.quantity}
                        </p>
                        <p className="text-xs text-[#5A5C60] truncate">{item.variantName}</p>
                      </div>
                      <span className="font-mono tabular-nums text-[#141517] shrink-0">
                        ${(item.unitPrice * item.quantity).toFixed(0)}
                      </span>
                    </li>
                  ))}
                </ul>

                <dl className="space-y-2 text-sm border-t border-black/[0.08] pt-4">
                  <div className="flex justify-between text-[#5A5C60]">
                    <dt>Subtotal</dt>
                    <dd className="font-mono tabular-nums text-[#141517]">${subtotal.toFixed(0)}</dd>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-[#245A45]">
                      <dt>Discount ({promoCode})</dt>
                      <dd className="font-mono tabular-nums">-${discount.toFixed(0)}</dd>
                    </div>
                  )}
                  <div className="flex justify-between text-[#5A5C60]">
                    <dt>Shipping</dt>
                    <dd className="font-mono tabular-nums text-[#141517]">
                      {shippingCost === 0 ? 'Free' : `$${shippingCost.toFixed(0)}`}
                    </dd>
                  </div>
                  <div className="flex justify-between text-base font-semibold text-[#141517] pt-3 border-t border-black/[0.08]">
                    <dt>Total</dt>
                    <dd className="font-mono tabular-nums">${total.toFixed(0)}</dd>
                  </div>
                </dl>
              </aside>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
