import React, { useState } from 'react';
import { Check } from 'lucide-react';
import { InfoModalType } from './InfoModal';

interface FooterProps {
  orderCount: number;
  onOpenInfoModal: (type: InfoModalType) => void;
}

export const Footer: React.FC<FooterProps> = ({ orderCount, onOpenInfoModal }) => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.includes('@')) {
      setSubscribed(true);
      setEmail('');
    }
  };

  return (
    <footer className="bg-[#172337] text-white">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-white/10">
          <div className="md:col-span-5">
            <p className="font-display text-xl font-bold italic text-white mb-2">
              Kanso<span className="text-[#FFE500]">.</span>
            </p>
            <p className="text-sm text-white/75 max-w-[40ch] leading-relaxed">
              Multi-department retail marketplace featuring curated Fashion, Electronics, Mobiles, Beauty, Home, Appliances, and Furniture with verified quality guarantees.
            </p>
          </div>

          <div className="md:col-span-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-white/60 mb-3">
              Help &amp; Consumer Policy
            </p>
            <ul className="space-y-2.5 text-sm text-white/90">
              <li>
                <button
                  type="button"
                  onClick={() => onOpenInfoModal('shipping')}
                  className="hover:text-[#FFE500] hover:underline underline-offset-4 cursor-pointer"
                >
                  Shipping &amp; 30-Day Returns
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenInfoModal('care')}
                  className="hover:text-[#FFE500] hover:underline underline-offset-4 cursor-pointer"
                >
                  Product Care &amp; Warranty
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenInfoModal('orders')}
                  className="hover:text-[#FFE500] hover:underline underline-offset-4 cursor-pointer"
                >
                  Track Orders {orderCount > 0 ? `(${orderCount})` : ''}
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-white/60 mb-3">
              Member Deals Dispatch
            </p>
            <p className="text-sm text-white/75 mb-3">
              Receive seasonal department launch notes and early price drops.
            </p>
            {subscribed ? (
              <div className="inline-flex items-center gap-2 text-sm text-[#7AC4A1] py-2">
                <Check className="w-4 h-4" />
                <span>Subscribed to seasonal department updates.</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="flex gap-2">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@email.com"
                  aria-label="Email address for deals updates"
                  className="flex-1 h-10 px-3 text-sm bg-white/10 border border-white/20 rounded-sm text-white placeholder:text-white/55 focus:border-[#FFE500]"
                />
                <button
                  type="submit"
                  className="px-4 h-10 text-sm font-bold bg-[#FFE500] text-[#141517] rounded-sm hover:bg-[#FFF05C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Subscribe
                </button>
              </form>
            )}
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-white/65">
          <p>© {new Date().getFullYear()} Kanso Retail Marketplace. All rights reserved.</p>
          <p className="font-mono">Fashion · Electronics · Mobiles · Beauty · Home · Appliances · Furniture</p>
        </div>
      </div>
    </footer>
  );
};
