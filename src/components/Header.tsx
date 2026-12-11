import React, { useState } from 'react';
import { Menu, ShoppingCart, X } from 'lucide-react';
import { CategoryFilter } from '../types/store';

interface HeaderProps {
  bagCount: number;
  onOpenBag: () => void;
  onNavigateCategory: (category: CategoryFilter) => void;
}

export const Header: React.FC<HeaderProps> = ({
  bagCount,
  onOpenBag,
  onNavigateCategory,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavAction = (category: CategoryFilter) => {
    setMobileMenuOpen(false);
    onNavigateCategory(category);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#2874F0] text-white shadow-sm">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            onNavigateCategory('All');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="font-display text-xl font-bold italic tracking-tight text-white whitespace-nowrap shrink-0"
        >
          Kanso<span className="text-[#FFE500]">.</span>
        </a>

        {/* Zone 2: 5 concise single-line department links */}
        <nav
          aria-label="Primary departments"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-white/95"
        >
          <button
            type="button"
            onClick={() => onNavigateCategory('Fashion')}
            className="hover:text-[#FFE500] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Fashion
          </button>
          <button
            type="button"
            onClick={() => onNavigateCategory('Electronics')}
            className="hover:text-[#FFE500] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Electronics
          </button>
          <button
            type="button"
            onClick={() => onNavigateCategory('Mobiles')}
            className="hover:text-[#FFE500] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Mobiles
          </button>
          <button
            type="button"
            onClick={() => onNavigateCategory('Appliances')}
            className="hover:text-[#FFE500] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Appliances
          </button>
          <button
            type="button"
            onClick={() => onNavigateCategory('Furniture')}
            className="hover:text-[#FFE500] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Furniture
          </button>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="md:hidden p-2 text-white hover:bg-white/10 rounded-md transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <button
            type="button"
            onClick={onOpenBag}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold bg-white text-[#2874F0] rounded-sm hover:bg-[#FFE500] hover:text-[#141517] transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-xs"
          >
            <ShoppingCart className="w-4 h-4" aria-hidden="true" />
            <span>Cart</span>
            <span className="font-mono text-xs tabular-nums">({bagCount})</span>
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav
          aria-label="Mobile departments"
          className="md:hidden border-t border-white/15 bg-[#1F63D6] px-4 py-3 grid grid-cols-2 gap-2 text-sm font-medium text-white"
        >
          {(['Fashion', 'Electronics', 'Mobiles', 'Beauty', 'Home', 'Appliances', 'Furniture'] as const).map(
            (dept) => (
              <button
                key={dept}
                type="button"
                onClick={() => handleNavAction(dept)}
                className="text-left py-2 px-2 rounded-sm hover:bg-white/10 cursor-pointer"
              >
                {dept}
              </button>
            ),
          )}
        </nav>
      )}
    </header>
  );
};
