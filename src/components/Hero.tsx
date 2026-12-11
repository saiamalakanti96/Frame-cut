import React, { useState } from 'react';
import {
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  PackageCheck,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import {
  HERO_APPLIANCE_IMAGE,
  HERO_BANNER_IMAGE,
  HERO_LIVING_IMAGE,
} from '../data/products';
import { CategoryFilter } from '../types/store';
import { ProductMedia } from './ProductMedia';

interface HeroProps {
  onSelectCategory: (category: CategoryFilter) => void;
  onExploreCatalog: () => void;
}

interface BannerSlide {
  id: string;
  kicker: string;
  headline: string;
  subcopy: string;
  ctaLabel: string;
  targetCategory: CategoryFilter;
  imageUrl: string;
  imageAlt: string;
}

const BANNER_SLIDES: BannerSlide[] = [
  {
    id: 'slide-tech',
    kicker: 'Mobiles & Electronics Showcase',
    headline: 'Flagship Titanium 5G & Studio ANC Audio.',
    subcopy:
      'Save up to 23% across Aeon 16 5G smartphones, AetherBook Pro ultrabooks, and noise-cancelling headphones with instant no-cost EMI.',
    ctaLabel: 'Shop Mobiles & Audio',
    targetCategory: 'Mobiles',
    imageUrl: HERO_BANNER_IMAGE,
    imageAlt: 'Flagship smartphone, matte graphite wireless headphones, and smartwatch on royal blue and white studio stage',
  },
  {
    id: 'slide-home',
    kicker: 'Home & Solid Furniture',
    headline: 'Architectural Living, Alabaster & Smoked Ash.',
    subcopy:
      'Explore Kyoto stoneware, Spanish alabaster pendant lighting, and mortise-joinery benches backed by a 10-year studio guarantee.',
    ctaLabel: 'Shop Home & Furniture',
    targetCategory: 'Home',
    imageUrl: HERO_LIVING_IMAGE,
    imageAlt: 'Minimalist living room with solid oak lounge chair, stone plinth, ceramic vessel, and brass pendant',
  },
  {
    id: 'slide-appliances',
    kicker: 'Smart Kitchen Appliances',
    headline: 'Precision PID Espresso & Pour-Over Kettles.',
    subcopy:
      'Commercial-grade stainless steel thermoblock brewers and variable temperature gooseneck kettles engineered for daily coffee craft.',
    ctaLabel: 'Shop Appliances',
    targetCategory: 'Appliances',
    imageUrl: HERO_APPLIANCE_IMAGE,
    imageAlt: 'Brushed stainless steel espresso machine and matte charcoal gooseneck kettle on quartz counter',
  },
];

export const Hero: React.FC<HeroProps> = ({ onSelectCategory, onExploreCatalog }) => {
  const [slideIdx, setSlideIdx] = useState(0);
  const [codeCopied, setCodeCopied] = useState(false);

  const slide = BANNER_SLIDES[slideIdx];

  const handlePrev = () => {
    setSlideIdx((prev) => (prev - 1 + BANNER_SLIDES.length) % BANNER_SLIDES.length);
  };

  const handleNext = () => {
    setSlideIdx((prev) => (prev + 1) % BANNER_SLIDES.length);
  };

  const handleCopyPromo = async () => {
    try {
      await navigator.clipboard.writeText('KANSO10');
    } catch {
      // Clipboard fallback ignored cleanly
    }
    setCodeCopied(true);
    window.setTimeout(() => setCodeCopied(false), 2200);
  };

  return (
    <section id="top" className="max-w-[1320px] mx-auto px-4 sm:px-8 pt-5 pb-2">
      {/* Main Flipkart-Blue Featured Campaign Carousel */}
      <div className="relative rounded-lg overflow-hidden bg-gradient-to-r from-[#2874F0] via-[#1F63D6] to-[#174FB3] text-white border border-black/[0.06] shadow-sm">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-5 p-7 sm:p-10 lg:p-12 flex flex-col justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#FFE500] mb-3">
                {slide.kicker}
              </p>
              <h1
                className="font-display text-[clamp(1.85rem,3.4vw,2.85rem)] font-bold leading-[1.12] tracking-tight text-white mb-4"
                style={{ textWrap: 'balance' }}
              >
                {slide.headline}
              </h1>
              <p className="text-sm sm:text-[15px] leading-relaxed text-white/90 max-w-[44ch] mb-7">
                {slide.subcopy}
              </p>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onSelectCategory(slide.targetCategory)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold bg-[#FFE500] text-[#141517] rounded-sm hover:bg-[#FFF05C] transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-xs"
                >
                  <span>{slide.ctaLabel}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={onExploreCatalog}
                  className="px-4 py-2.5 text-sm font-medium text-white border border-white/30 rounded-sm hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Browse All 7 Departments
                </button>
              </div>
            </div>

            {/* Slide Switcher Controls */}
            <div className="mt-8 flex items-center gap-3">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous featured banner"
                className="w-8 h-8 rounded-sm bg-white/15 hover:bg-white/25 flex items-center justify-center text-white transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <div className="flex items-center gap-1.5" role="tablist" aria-label="Banner slides">
                {BANNER_SLIDES.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    role="tab"
                    aria-selected={idx === slideIdx}
                    aria-label={`Show slide ${idx + 1}: ${s.kicker}`}
                    onClick={() => setSlideIdx(idx)}
                    className={`h-2 rounded-full transition-all cursor-pointer ${
                      idx === slideIdx ? 'w-7 bg-[#FFE500]' : 'w-2 bg-white/40 hover:bg-white/65'
                    }`}
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Next featured banner"
                className="w-8 h-8 rounded-sm bg-white/15 hover:bg-white/25 flex items-center justify-center text-white transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 min-h-[260px] lg:min-h-[400px] bg-white">
            <ProductMedia
              imageUrl={slide.imageUrl}
              alt={slide.imageAlt}
              className="lg:h-full object-cover"
            />
          </div>
        </div>
      </div>

      {/* Full-Width 4-Column Marketplace Guarantees & Promo Strip */}
      <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white px-4 py-3.5 rounded-md border border-black/[0.06] flex items-center gap-3">
          <Truck className="w-5 h-5 text-[#2874F0] shrink-0" aria-hidden="true" />
          <div>
            <p className="text-xs font-semibold text-[#212121]">Free Insured Delivery</p>
            <p className="text-[11px] text-[#61646B]">Complimentary on orders $250+</p>
          </div>
        </div>

        <div className="bg-white px-4 py-3.5 rounded-md border border-black/[0.06] flex items-center gap-3">
          <PackageCheck className="w-5 h-5 text-[#2874F0] shrink-0" aria-hidden="true" />
          <div>
            <p className="text-xs font-semibold text-[#212121]">Pay on Delivery Ready</p>
            <p className="text-[11px] text-[#61646B]">Card, EMI &amp; verified COD supported</p>
          </div>
        </div>

        <div className="bg-white px-4 py-3.5 rounded-md border border-black/[0.06] flex items-center gap-3">
          <ShieldCheck className="w-5 h-5 text-[#388E3C] shrink-0" aria-hidden="true" />
          <div>
            <p className="text-xs font-semibold text-[#212121]">100% Genuine &amp; 30-Day Return</p>
            <p className="text-[11px] text-[#61646B]">Direct studio &amp; brand warranty</p>
          </div>
        </div>

        <div className="bg-white px-4 py-3.5 rounded-md border border-[#2874F0]/25 flex items-center justify-between gap-2">
          <div>
            <p className="text-xs font-semibold text-[#212121]">Extra 10% Off Code</p>
            <p className="font-mono text-[11px] text-[#2874F0] font-medium">Use KANSO10 at bag</p>
          </div>
          <button
            type="button"
            onClick={handleCopyPromo}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold bg-[#F0F5FF] text-[#2874F0] rounded-sm hover:bg-[#2874F0] hover:text-white transition-colors shrink-0 cursor-pointer"
          >
            {codeCopied ? (
              <>
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>
      </div>
    </section>
  );
};
