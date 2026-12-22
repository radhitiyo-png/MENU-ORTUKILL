import React from 'react';
import { Search, X, SlidersHorizontal, Camera } from 'lucide-react';

interface SearchBarProps {
  searchTerm: string;
  onSearchChange: (term: string) => void;
  sortBy: 'popular' | 'price-asc' | 'price-desc' | 'name';
  onSortChange: (sort: 'popular' | 'price-asc' | 'price-desc' | 'name') => void;
  onOpenVerticalMenu?: () => void;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  searchTerm,
  onSearchChange,
  sortBy,
  onSortChange,
  onOpenVerticalMenu
}) => {
  return (
    <div className="relative z-30 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-2.5 px-4 sm:px-6 my-3">
      {/* Search Input — zero animation on input for instant response */}
      <div className="relative flex-1">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-rose-200/75 pointer-events-none" aria-hidden="true" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Cari minuman (misal: Anggur Merah, Singaraja, Iceland...)"
          aria-label="Cari produk minuman"
          className="w-full min-h-[44px] pl-10 pr-10 py-2.5 bg-[#1e040a]/95 border border-white/15 rounded-2xl text-[13px] sm:text-sm text-white placeholder-rose-100/45 focus:outline-none focus-visible:border-amber-400/80 focus-visible:ring-2 focus-visible:ring-amber-400/25 transition-colors duration-150 shadow-[0_6px_20px_rgba(0,0,0,0.3)] font-medium"
        />
        {searchTerm && (
          <button
            type="button"
            onClick={() => onSearchChange('')}
            aria-label="Hapus pencarian"
            className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center text-rose-200/80 hover:text-white rounded-full hover:bg-white/10 transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/70"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Action Controls: Single Copy to PNG Trigger & Sort Dropdown */}
      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={onOpenVerticalMenu}
          className="flex-1 md:flex-initial min-h-[44px] flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-b from-[#d91714] to-[#9e0c12] hover:from-[#e6221e] hover:to-[#b31017] text-white font-semibold rounded-2xl text-xs sm:text-sm shadow-[inset_0_1px_0_rgba(255,215,215,0.28),0_6px_18px_rgba(120,8,16,0.45)] border border-white/15 transition-[transform,background-color] duration-150 active:scale-[0.97] cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/70"
          title="Tampilkan Menu Vertikal & Copy to PNG"
        >
          <Camera className="w-4 h-4 stroke-[2.25]" aria-hidden="true" />
          <span>Copy to PNG</span>
        </button>

        {/* Sort Dropdown */}
        <div className="relative flex items-center shrink-0">
          <SlidersHorizontal className="w-3.5 h-3.5 text-rose-200/70 shrink-0 absolute left-3 pointer-events-none hidden sm:block" aria-hidden="true" />
          <select
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value as 'popular' | 'price-asc' | 'price-desc' | 'name')}
            aria-label="Urutkan produk"
            className="min-h-[44px] bg-[#2a0710]/95 border border-white/15 text-xs sm:text-sm text-white rounded-2xl px-3.5 sm:pl-9 sm:pr-4 py-2.5 focus:outline-none focus-visible:border-amber-400/80 focus-visible:ring-2 focus-visible:ring-amber-400/25 font-medium shadow-[0_6px_20px_rgba(0,0,0,0.3)] cursor-pointer hover:bg-[#360915] transition-colors duration-150 whitespace-nowrap"
          >
            <option value="popular" className="bg-[#1c0409] text-white">Urutkan: Terpopuler</option>
            <option value="price-asc" className="bg-[#1c0409] text-white">Harga: Termurah</option>
            <option value="price-desc" className="bg-[#1c0409] text-white">Harga: Termahal</option>
            <option value="name" className="bg-[#1c0409] text-white">Nama: A &rarr; Z</option>
          </select>
        </div>
      </div>
    </div>
  );
};
