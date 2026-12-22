import React from 'react';
import { Product } from '../types/menu';
import { Plus, Minus, Check } from 'lucide-react';

interface MenuItemCardProps {
  product: Product;
  quantityInCart: number;
  useRedPrice: boolean;
  onAddToCart: (product: Product) => void;
  onRemoveFromCart: (product: Product) => void;
  index?: number;
}

export const MenuItemCard: React.FC<MenuItemCardProps> = ({
  product,
  quantityInCart,
  onAddToCart,
  onRemoveFromCart
}) => {
  // Always use redPrice as requested by the user (falls back to regularPrice if absent)
  const displayPrice = product.redPrice ?? product.regularPrice;

  const formatRupiah = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  // Keep full product name matching Google Sheet (including volume such as 620ML, 330ML)
  const displayName = product.name;
  const displayAbv = product.abv;
  const isSelected = quantityInCart > 0;

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => {
        if (!isSelected) {
          onAddToCart(product);
        }
      }}
      onKeyDown={(e) => {
        if (!isSelected && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          onAddToCart(product);
        }
      }}
      aria-label={`${displayName}, ${formatRupiah(displayPrice)}${isSelected ? `, ${quantityInCart} di keranjang` : ''}`}
      className={`group relative rounded-2xl sm:rounded-[20px] px-4 sm:px-5 py-3 sm:py-3.5 min-h-[56px] flex flex-row items-center justify-between gap-3 sm:gap-5 select-none transition-[transform,background-color,border-color,box-shadow] duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/70 ${
        !isSelected ? 'cursor-pointer active:scale-[0.985]' : ''
      } ${isSelected ? 'glass-card-lite--selected' : 'glass-card-lite'}`}
    >
      {/* Selected indicator — subtle crimson check circle */}
      {isSelected && (
        <div
          aria-hidden="true"
          className="absolute -top-1.5 -right-1.5 z-10 w-5 h-5 rounded-full bg-[var(--accent-primary)] ring-2 ring-[#140206] flex items-center justify-center shadow-sm"
        >
          <Check className="w-3 h-3 text-white stroke-[3]" />
        </div>
      )}

      {/* Left: Pure Text-Based Title + quiet inline ABV metadata (no photos, no pill clutter) */}
      <div className="flex flex-wrap sm:flex-nowrap items-baseline gap-x-2 gap-y-0.5 min-w-0 flex-1">
        <span
          className={`text-[14px] sm:text-[15px] leading-snug tracking-[-0.005em] line-clamp-2 sm:truncate transition-colors duration-150 ${
            isSelected
              ? 'text-white font-semibold'
              : 'text-white/92 font-medium group-hover:text-white'
          }`}
          title={displayName}
        >
          {displayName}
        </span>

        {displayAbv && (
          <span
            className={`shrink-0 text-[11px] font-medium tabular-nums whitespace-nowrap ${
              isSelected ? 'text-rose-200/85' : 'text-white/48'
            }`}
          >
            {displayAbv}
          </span>
        )}
      </div>

      {/* Right: Tabular Price + Accessible Quantity Controls */}
      <div
        className="flex items-center gap-2.5 sm:gap-3.5 shrink-0"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className={`font-price text-[13.5px] sm:text-[15px] font-bold tabular-nums tracking-[-0.015em] whitespace-nowrap transition-colors duration-150 ${
            isSelected ? 'text-[var(--accent-gold)]' : 'text-white/80 group-hover:text-white/95'
          }`}
        >
          {formatRupiah(displayPrice)}
        </div>

        {!isSelected ? (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onAddToCart(product);
            }}
            aria-label={`Tambah ${displayName} ke keranjang`}
            className="w-9 h-9 rounded-full bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-white flex items-center justify-center shadow-[inset_0_1px_0_rgba(255,215,215,0.28),0_2px_8px_rgba(0,0,0,0.3)] active:scale-90 transition-[transform,background-color] duration-150 shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/80"
          >
            <Plus className="w-4 h-4 stroke-[2.75]" aria-hidden="true" />
          </button>
        ) : (
          <div className="flex items-center h-9 rounded-full bg-black/45 overflow-hidden shrink-0 border border-[var(--card-ring-selected)] shadow-inner">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onRemoveFromCart(product);
              }}
              aria-label={`Kurangi jumlah ${displayName}`}
              className="w-9 h-9 flex items-center justify-center text-rose-100 hover:bg-white/10 active:scale-90 transition-[transform,background-color] duration-150 cursor-pointer focus-visible:outline-none focus-visible:bg-white/15"
            >
              <Minus className="w-3.5 h-3.5 stroke-[2.75]" aria-hidden="true" />
            </button>

            <span className="min-w-[1.6rem] px-0.5 text-center font-price text-[13px] font-bold tabular-nums text-white border-x border-white/10">
              {quantityInCart}
            </span>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onAddToCart(product);
              }}
              aria-label={`Tambah jumlah ${displayName}`}
              className="w-9 h-9 flex items-center justify-center text-rose-100 hover:bg-white/10 active:scale-90 transition-[transform,background-color] duration-150 cursor-pointer focus-visible:outline-none focus-visible:bg-white/15"
            >
              <Plus className="w-3.5 h-3.5 stroke-[2.75]" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};