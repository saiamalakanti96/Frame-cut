import React from 'react';
import { ArrowRight } from 'lucide-react';
import { CategoryFilter, Product } from '../types/store';
import { ProductMedia } from './ProductMedia';

interface CraftsmanshipSectionProps {
  products: Product[];
  onOpenProduct: (product: Product) => void;
  onSelectCategory: (category: CategoryFilter) => void;
}

export const CraftsmanshipSection: React.FC<CraftsmanshipSectionProps> = ({
  products,
  onOpenProduct,
  onSelectCategory,
}) => {
  const techDeals = products
    .filter((p) => p.category === 'Mobiles' || p.category === 'Electronics' || p.category === 'Appliances')
    .slice(0, 4);

  const lifestyleDeals = products
    .filter((p) => p.category === 'Fashion' || p.category === 'Beauty' || p.category === 'Home' || p.category === 'Furniture')
    .slice(0, 4);

  return (
    <section id="craftsmanship" className="max-w-[1320px] mx-auto px-4 sm:px-8 pt-2 pb-10">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Left Spotlight Shelf: Tech, Mobiles & Appliances */}
        <div className="bg-white rounded-lg border border-black/[0.06] shadow-xs p-5 sm:p-6">
          <div className="flex items-center justify-between gap-4 pb-4 mb-5 border-b border-black/[0.08]">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#2874F0]">
                Mobiles · Electronics · Appliances
              </p>
              <h2 className="font-display text-lg sm:text-xl font-bold text-[#212121]">
                Best of Tech &amp; Kitchen
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onSelectCategory('Electronics')}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold bg-[#2874F0] text-white rounded-sm hover:bg-[#1F63D6] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {techDeals.map((item) => {
              const discountPct = Math.round(
                ((item.originalPrice - item.price) / item.originalPrice) * 100,
              );
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onOpenProduct(item)}
                  className="text-left group p-3 rounded-md border border-black/[0.07] hover:border-[#2874F0] transition-colors cursor-pointer"
                >
                  <div className="aspect-[4/3] w-full rounded-sm overflow-hidden bg-[#F1F3F6] mb-2.5">
                    <ProductMedia
                      imageUrl={item.imageUrl}
                      diagramType={item.diagramType}
                      alt={item.name}
                      sku={item.sku}
                      className="group-hover:scale-105 transition-transform duration-200"
                    />
                  </div>
                  <p className="text-xs font-semibold text-[#212121] truncate group-hover:text-[#2874F0]">
                    {item.name}
                  </p>
                  <p className="text-xs font-semibold text-[#388E3C] mt-0.5 tabular-nums">
                    Min. {discountPct}% Off · ${item.price}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Spotlight Shelf: Fashion, Beauty, Home & Furniture */}
        <div className="bg-white rounded-lg border border-black/[0.06] shadow-xs p-5 sm:p-6">
          <div className="flex items-center justify-between gap-4 pb-4 mb-5 border-b border-black/[0.08]">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#2874F0]">
                Fashion · Beauty · Home · Furniture
              </p>
              <h2 className="font-display text-lg sm:text-xl font-bold text-[#212121]">
                Season Lifestyle &amp; Living
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onSelectCategory('Fashion')}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold bg-[#2874F0] text-white rounded-sm hover:bg-[#1F63D6] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {lifestyleDeals.map((item) => {
              const discountPct = Math.round(
                ((item.originalPrice - item.price) / item.originalPrice) * 100,
              );
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onOpenProduct(item)}
                  className="text-left group p-3 rounded-md border border-black/[0.07] hover:border-[#2874F0] transition-colors cursor-pointer"
                >
                  <div className="aspect-[4/3] w-full rounded-sm overflow-hidden bg-[#F1F3F6] mb-2.5">
                    <ProductMedia
                      imageUrl={item.imageUrl}
                      diagramType={item.diagramType}
                      alt={item.name}
                      sku={item.sku}
                      className="group-hover:scale-105 transition-transform duration-200"
                    />
                  </div>
                  <p className="text-xs font-semibold text-[#212121] truncate group-hover:text-[#2874F0]">
                    {item.name}
                  </p>
                  <p className="text-xs font-semibold text-[#388E3C] mt-0.5 tabular-nums">
                    Save {discountPct}% · ${item.price}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
