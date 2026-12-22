import React from 'react';
import { CATEGORIES } from '../data/initialMenu';
import { Layers, ShoppingBag } from 'lucide-react';
import * as m from 'motion/react-m';

interface CategoryFilterProps {
  categories?: string[];
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
  categoryCounts: Record<string, number>;
  hasCartItems?: boolean;
  totalCartItems?: number;
  totalCartPrice?: number;
  onOpenCart?: () => void;
}

const SPRING_SNAPPY = {
  type: 'spring' as const,
  stiffness: 520,
  damping: 36,
  mass: 0.7
};

export const CategoryFilter: React.FC<CategoryFilterProps> = ({
  categories,
  selectedCategory,
  onSelectCategory,
  categoryCounts,
  totalCartItems = 0,
  totalCartPrice = 0,
  onOpenCart
}) => {
  const categoryList = categories && categories.length > 0 ? categories : CATEGORIES;

  const formatCompactRupiah = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  return (
    <nav
      aria-label="Navigasi kategori dan keranjang"
      className="fixed bottom-3 md:bottom-5 left-1/2 -translate-x-1/2 z-30 w-[calc(100vw-1.25rem)] max-w-[96vw] md:w-auto md:max-w-3xl pointer-events-auto pb-safe"
    >
      {/* Unified Dark Liquid Glass Dock */}
      <div className="glass-floating-dock rounded-full p-1.5 flex items-center gap-1.5 md:gap-2">
        {/* Scrollable Category Segment */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar flex-1 min-w-0 pl-1.5 pr-1">
          <div
            className="hidden sm:flex items-center gap-1.5 pr-2 text-rose-200/75 font-medium text-[11px] shrink-0 border-r border-white/12"
            aria-hidden="true"
          >
            <Layers className="w-3.5 h-3.5 text-amber-300/85" />
            <span className="uppercase tracking-[0.08em]">Kategori</span>
          </div>

          <div className="flex items-center gap-1 min-w-max py-0.5" role="tablist" aria-label="Filter kategori">
            {categoryList.map((cat) => {
              const isSelected = selectedCategory === cat;
              const count = cat === 'SEMUA' ? categoryCounts['ALL'] || 0 : categoryCounts[cat] || 0;

              return (
                <m.button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  whileTap={{ scale: 0.94 }}
                  transition={SPRING_SNAPPY}
                  onClick={() => onSelectCategory(cat)}
                  className={`relative min-h-[38px] md:min-h-[36px] px-3 py-1.5 rounded-full text-[11.5px] sm:text-xs font-semibold tracking-wide flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/75 ${
                    isSelected
                      ? 'bg-gradient-to-b from-[#e6221b] to-[#a90c14] text-white shadow-[inset_0_1px_0_rgba(255,215,215,0.34),0_4px_12px_rgba(220,12,19,0.42)] border border-amber-300/45'
                      : 'text-rose-100/75 hover:text-white hover:bg-white/10 border border-transparent'
                  }`}
                >
                  <span>{cat}</span>
                  <span
                    className={`font-price text-[10.5px] tabular-nums ${
                      isSelected ? 'text-amber-200 font-bold' : 'text-white/45 font-medium'
                    }`}
                  >
                    {count}
                  </span>
                </m.button>
              );
            })}
          </div>
        </div>

        {/* Merged Mobile Checkout Trigger (< md) — keeps thumb zone unified & <=15% sticky height */}
        {onOpenCart && (
          <div className="md:hidden flex items-center shrink-0 pl-1.5 border-l border-white/12">
            <m.button
              type="button"
              whileTap={{ scale: 0.94 }}
              transition={SPRING_SNAPPY}
              onClick={onOpenCart}
              aria-label={`Buka keranjang${totalCartItems > 0 ? `, ${totalCartItems} item` : ''}`}
              className="glass-floating-pill min-h-[42px] px-3 rounded-full text-white flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
            >
              <span className="relative flex items-center justify-center shrink-0">
                <ShoppingBag className="w-4 h-4 text-amber-200" aria-hidden="true" />
                {totalCartItems > 0 && (
                  <span className="absolute -top-2 -right-2 bg-amber-400 text-[#1c0306] text-[9.5px] font-price font-black min-w-[17px] h-[17px] px-1 rounded-full flex items-center justify-center shadow border border-[#1c0306]/70">
                    {totalCartItems}
                  </span>
                )}
              </span>

              <span className="font-price text-[11.5px] font-bold tracking-tight tabular-nums text-white">
                {totalCartPrice > 0 ? formatCompactRupiah(totalCartPrice) : 'Keranjang'}
              </span>
            </m.button>
          </div>
        )}
      </div>
    </nav>
  );
};
