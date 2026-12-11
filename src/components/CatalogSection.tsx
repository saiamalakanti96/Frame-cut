import React from 'react';
import { ArrowUpDown, Heart, Search, ShoppingCart, Star, X } from 'lucide-react';
import { CategoryFilter, Product, SortOption } from '../types/store';
import { ProductMedia } from './ProductMedia';

interface CatalogSectionProps {
  products: Product[];
  activeCategory: CategoryFilter;
  onSelectCategory: (cat: CategoryFilter) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  sortBy: SortOption;
  onSortChange: (sort: SortOption) => void;
  wishlistIds: string[];
  onToggleWishlist: (productId: string) => void;
  onOpenProduct: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
}

const CATEGORIES: CategoryFilter[] = [
  'All',
  'Fashion',
  'Electronics',
  'Mobiles',
  'Beauty',
  'Home',
  'Appliances',
  'Furniture',
  'Saved',
];

export const CatalogSection: React.FC<CatalogSectionProps> = ({
  products,
  activeCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
  sortBy,
  onSortChange,
  wishlistIds,
  onToggleWishlist,
  onOpenProduct,
  onQuickAdd,
}) => {
  return (
    <section id="catalog" className="max-w-[1320px] mx-auto px-4 sm:px-8 py-6">
      <div className="bg-white rounded-lg border border-black/[0.06] shadow-xs p-5 sm:p-7">
        {/* Section Heading */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#2874F0] mb-1">
              Top Deals &amp; Curated Picks
            </p>
            <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#212121]">
              {activeCategory === 'All'
                ? 'Explore All 7 Departments'
                : activeCategory === 'Saved'
                  ? 'Your Saved Wishlist'
                  : `${activeCategory} Collection`}
            </h2>
          </div>

          <p className="text-xs sm:text-sm text-[#61646B] tabular-nums">
            Showing {products.length} {products.length === 1 ? 'product' : 'products'}
          </p>
        </div>

        {/* Filter Tabs, Search & Sort */}
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 pb-6 mb-7 border-b border-black/[0.08]">
          <div
            role="tablist"
            aria-label="Filter by department"
            className="flex flex-wrap items-center gap-1.5"
          >
            {CATEGORIES.map((category) => {
              const isActive = activeCategory === category;
              const label =
                category === 'Saved'
                  ? `Saved (${wishlistIds.length})`
                  : category === 'All'
                    ? 'All Departments'
                    : category;
              return (
                <button
                  key={category}
                  role="tab"
                  type="button"
                  aria-selected={isActive}
                  onClick={() => onSelectCategory(category)}
                  className={`px-3.5 py-2 text-xs font-semibold rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                    isActive
                      ? 'bg-[#2874F0] text-white border-[#2874F0]'
                      : 'bg-[#F1F3F6] text-[#212121] border-transparent hover:border-black/[0.12]'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
            <div className="relative sm:w-64">
              <Search
                className="w-4 h-4 text-[#61646B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search brands, mobiles, fashion..."
                aria-label="Search products"
                className="w-full h-10 pl-9 pr-8 text-sm bg-[#F1F3F6] border border-black/[0.08] rounded-sm text-[#212121] placeholder:text-[#757880] focus:bg-white focus:border-[#2874F0] transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#61646B] hover:text-[#212121] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="relative">
              <ArrowUpDown
                className="w-3.5 h-3.5 text-[#61646B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <select
                value={sortBy}
                onChange={(e) => onSortChange(e.target.value as SortOption)}
                aria-label="Sort products"
                className="h-10 pl-8 pr-8 text-sm bg-[#F1F3F6] border border-black/[0.08] rounded-sm text-[#212121] appearance-none cursor-pointer focus:bg-white focus:border-[#2874F0]"
              >
                <option value="featured">Sort: Featured</option>
                <option value="rating-desc">Sort: Top Rated</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>
          </div>
        </div>

        {/* Product Grid */}
        {products.length === 0 ? (
          <div className="py-16 px-6 text-center bg-[#F1F3F6] rounded-md">
            <p className="font-display text-lg font-bold text-[#212121] mb-2">
              {activeCategory === 'Saved'
                ? 'Your wishlist is currently empty'
                : 'No products matched your filter'}
            </p>
            <p className="text-sm text-[#61646B] max-w-md mx-auto mb-5">
              {activeCategory === 'Saved'
                ? 'Tap the heart icon on any item across our 7 departments to save it for later.'
                : 'Try clearing your search terms or viewing all departments.'}
            </p>
            <button
              type="button"
              onClick={() => {
                onSelectCategory('All');
                onSearchChange('');
              }}
              className="px-5 py-2.5 text-sm font-semibold bg-[#2874F0] text-white rounded-sm hover:bg-[#1F63D6] transition-colors cursor-pointer"
            >
              Show All Departments
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {products.map((product) => {
              const isSaved = wishlistIds.includes(product.id);
              const discountPct = Math.round(
                ((product.originalPrice - product.price) / product.originalPrice) * 100,
              );

              return (
                <article
                  key={product.id}
                  className="group flex flex-col bg-white rounded-md border border-black/[0.08] p-3.5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
                >
                  <div className="relative aspect-[4/3] w-full rounded-sm overflow-hidden bg-[#F1F3F6] mb-3.5">
                    <button
                      type="button"
                      onClick={() => onOpenProduct(product)}
                      className="block w-full h-full text-left cursor-pointer"
                      aria-label={`Inspect ${product.name}`}
                    >
                      <ProductMedia
                        imageUrl={product.imageUrl}
                        diagramType={product.diagramType}
                        alt={product.name}
                        sku={product.sku}
                        className="transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                      />
                    </button>

                    <button
                      type="button"
                      onClick={() => onToggleWishlist(product.id)}
                      aria-label={isSaved ? `Remove ${product.name} from wishlist` : `Save ${product.name}`}
                      aria-pressed={isSaved}
                      className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-white/95 border border-black/[0.08] flex items-center justify-center hover:scale-105 transition-transform cursor-pointer shadow-xs"
                    >
                      <Heart
                        className={`w-4 h-4 ${isSaved ? 'fill-[#FB641B] text-[#FB641B]' : 'text-[#878787]'}`}
                      />
                    </button>
                  </div>

                  {/* Unboxed Department · Brand Metadata */}
                  <div className="text-[11px] font-medium uppercase tracking-wider text-[#61646B] truncate mb-1">
                    {product.category}
                    <span aria-hidden="true"> · </span>
                    {product.brand}
                  </div>

                  <h3 className="text-sm font-semibold text-[#212121] leading-snug mb-1.5 line-clamp-2 min-h-[2.5rem]">
                    <button
                      type="button"
                      onClick={() => onOpenProduct(product)}
                      className="text-left hover:text-[#2874F0] transition-colors cursor-pointer"
                    >
                      {product.name}
                    </button>
                  </h3>

                  {/* Flipkart-style Rating & Count */}
                  <div className="flex items-center gap-2 text-xs mb-2">
                    <span className="inline-flex items-center gap-1 font-semibold text-[#388E3C] tabular-nums">
                      <span>{product.rating.toFixed(1)}</span>
                      <Star className="w-3 h-3 fill-[#388E3C] text-[#388E3C]" aria-hidden="true" />
                    </span>
                    <span className="text-[#878787] tabular-nums">
                      ({product.reviewCount.toLocaleString()})
                    </span>
                  </div>

                  {/* Price + MRP Strikethrough + Savings % */}
                  <div className="flex items-baseline gap-2 mb-3 mt-auto">
                    <span className="font-mono text-base font-bold text-[#212121] tabular-nums">
                      ${product.price.toFixed(0)}
                    </span>
                    <span className="font-mono text-xs text-[#878787] line-through tabular-nums">
                      ${product.originalPrice.toFixed(0)}
                    </span>
                    {discountPct > 0 && (
                      <span className="text-xs font-semibold text-[#388E3C] tabular-nums">
                        {discountPct}% off
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => onQuickAdd(product)}
                    className="w-full h-9 inline-flex items-center justify-center gap-1.5 text-xs font-bold bg-[#FF9F00] text-[#141517] rounded-sm hover:bg-[#F39700] transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <ShoppingCart className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Add to Cart</span>
                  </button>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
