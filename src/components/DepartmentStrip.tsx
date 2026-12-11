import React from 'react';
import { DEPARTMENTS } from '../data/products';
import { CategoryFilter } from '../types/store';
import { ProductMedia } from './ProductMedia';

interface DepartmentStripProps {
  activeCategory: CategoryFilter;
  onSelectCategory: (category: CategoryFilter) => void;
}

export const DepartmentStrip: React.FC<DepartmentStripProps> = ({
  activeCategory,
  onSelectCategory,
}) => {
  return (
    <section aria-label="Shop by department" className="bg-white border-b border-black/[0.08] shadow-xs">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-8 py-4">
        <div className="grid grid-cols-4 sm:grid-cols-7 gap-3 sm:gap-4">
          {DEPARTMENTS.map((dept, index) => {
            const isSelected = activeCategory === dept.id;
            return (
              <button
                key={dept.id}
                type="button"
                onClick={() => onSelectCategory(dept.id)}
                className={`group flex flex-col items-center text-center p-2 rounded-md transition-all cursor-pointer border ${
                  isSelected
                    ? 'bg-[#F0F5FF] border-[#2874F0]'
                    : 'bg-white border-transparent hover:bg-[#F5F7FA] hover:border-black/[0.06]'
                }`}
              >
                <div className="w-16 h-14 sm:w-20 sm:h-16 rounded-md overflow-hidden bg-[#F1F3F6] mb-2 border border-black/[0.05]">
                  <ProductMedia
                    imageUrl={dept.imageUrl}
                    alt={dept.label}
                    className="group-hover:scale-105 transition-transform duration-200"
                  />
                </div>
                <span
                  className={`text-xs sm:text-[13px] font-semibold whitespace-nowrap ${
                    isSelected ? 'text-[#2874F0]' : 'text-[#212121] group-hover:text-[#2874F0]'
                  }`}
                >
                  {index + 1}. {dept.label}
                </span>
                <span className="hidden lg:block text-[11px] text-[#61646B] mt-0.5 truncate max-w-full">
                  {dept.subtitle}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
