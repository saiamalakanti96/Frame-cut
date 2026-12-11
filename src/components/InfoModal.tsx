import React, { useEffect } from 'react';
import { PackageCheck, ShieldCheck, Truck, X } from 'lucide-react';
import { OrderRecord } from '../types/store';

export type InfoModalType = 'shipping' | 'care' | 'orders' | null;

interface InfoModalProps {
  modalType: InfoModalType;
  orders: OrderRecord[];
  onClose: () => void;
}

export const InfoModal: React.FC<InfoModalProps> = ({ modalType, orders, onClose }) => {
  useEffect(() => {
    if (!modalType) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modalType, onClose]);

  if (!modalType) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="info-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-xl max-h-[85vh] overflow-y-auto bg-[#F8F8F7] rounded-xl border border-black/[0.1] shadow-2xl">
        <div className="px-6 py-5 border-b border-black/[0.08] bg-white flex items-center justify-between sticky top-0">
          <h2 id="info-modal-title" className="font-display text-xl font-medium text-[#141517]">
            {modalType === 'shipping' && 'Shipping, Returns & Trade Terms'}
            {modalType === 'care' && 'Material Care & Longevity Guide'}
            {modalType === 'orders' && 'Recent Studio Orders'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-9 h-9 rounded-md flex items-center justify-center text-[#4A4C50] hover:text-[#141517] hover:bg-black/[0.05] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 text-sm text-[#3A3C40] space-y-5">
          {modalType === 'shipping' && (
            <>
              <div className="flex items-start gap-3">
                <Truck className="w-4 h-4 text-[#1B3B5A] mt-0.5 shrink-0" />
                <div>
                  <h3 className="font-semibold text-[#141517] mb-1">Insured Courier Dispatch</h3>
                  <p>
                    Orders over $250 ship complimentary via insured ground courier (4–5 business days). Express 2-day air priority is available at checkout for $34.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <ShieldCheck className="w-4 h-4 text-[#1B3B5A] mt-0.5 shrink-0" />
                <div>
                  <h3 className="font-semibold text-[#141517] mb-1">30-Day Home Trial</h3>
                  <p>
                    Live with your piece for 30 days. Unused objects in original molded packaging may be returned for a full refund or studio credit.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <PackageCheck className="w-4 h-4 text-[#1B3B5A] mt-0.5 shrink-0" />
                <div>
                  <h3 className="font-semibold text-[#141517] mb-1">Architect &amp; Trade Pricing</h3>
                  <p>
                    Registered architectural practices receive 10% studio pricing using code <span className="font-mono text-[#141517]">KANSO10</span> at checkout.
                  </p>
                </div>
              </div>
            </>
          )}

          {modalType === 'care' && (
            <div className="space-y-4">
              <div>
                <h3 className="font-semibold text-[#141517] mb-1">Spanish Alabaster &amp; Stoneware</h3>
                <p>
                  Alabaster is a natural gypsum mineral sensitive to prolonged moisture and acidic cleaners. Dust gently with a dry micro-cotton cloth. Stoneware vessels are watertight inside; wipe raw exterior clay dry after rinsing.
                </p>
              </div>
              <div>
                <h3 className="font-semibold text-[#141517] mb-1">Smoked European Ash &amp; Walnut</h3>
                <p>
                  Avoid positioning solid timber near direct radiator heat. Refresh annually with a thin coat of cold-pressed raw linseed oil and beeswax balm.
                </p>
              </div>
              <div>
                <h3 className="font-semibold text-[#141517] mb-1">Unlacquered Brass &amp; Brushed Bronze</h3>
                <p>
                  Living metal finishes deepen gradually over months of handling. To restore bright satin tone, buff lightly with a non-abrasive brass polishing cloth.
                </p>
              </div>
            </div>
          )}

          {modalType === 'orders' && (
            <>
              {orders.length === 0 ? (
                <div className="py-8 text-center">
                  <p className="font-medium text-[#141517] mb-1">No orders recorded on this device yet</p>
                  <p className="text-xs text-[#5A5C60]">
                    Once you complete a studio checkout, your order receipt and tracking status will appear here.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {orders.map((order) => (
                    <div
                      key={order.orderNumber}
                      className="p-4 bg-white rounded-lg border border-black/[0.08]"
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2">
                        <span className="font-mono text-sm font-medium text-[#141517]">
                          Order #{order.orderNumber}
                        </span>
                        <span className="text-xs font-medium text-[#245A45]">{order.status}</span>
                      </div>
                      <p className="text-xs text-[#5A5C60] mb-3">
                        Est. arrival {order.estimatedDelivery} · {order.shipping.city}, {order.shipping.country}
                      </p>
                      <ul className="space-y-1 text-xs text-[#2A2B2E] border-t border-black/[0.06] pt-2.5 mb-2.5">
                        {order.items.map((item) => (
                          <li key={`${item.sku}-${item.variantName}`} className="flex justify-between">
                            <span>
                              {item.name} ({item.variantName}) × {item.quantity}
                            </span>
                            <span className="font-mono tabular-nums">
                              ${(item.unitPrice * item.quantity).toFixed(0)}
                            </span>
                          </li>
                        ))}
                      </ul>
                      <div className="flex justify-between text-xs font-semibold text-[#141517] border-t border-black/[0.06] pt-2">
                        <span>
                          {order.paymentMethod === 'cod' ? 'Due on Delivery' : 'Paid'}
                        </span>
                        <span className="font-mono tabular-nums">${order.total.toFixed(0)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
