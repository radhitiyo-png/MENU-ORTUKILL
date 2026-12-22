import React from 'react';
import { STORE_INFO } from '../data/initialMenu';
import heroBannerImg from '../assets/images/ortukill_hero_banner_1790250232337.jpg';

interface HeroSectionProps {
  useRedPrice: boolean;
  onToggleRedPrice: () => void;
  totalProductsCount: number;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  useRedPrice,
  onToggleRedPrice,
  totalProductsCount
}) => {
  return (
    <div className="relative overflow-hidden rounded-3xl border border-white/12 bg-[#170409] shadow-[0_18px_48px_rgba(0,0,0,0.48)] my-4 mx-4 sm:mx-6">
      {/* Background Hero Image with Measured Dark Contrast Scrim */}
      <div
        aria-hidden="true"
        className="absolute inset-0 z-0 opacity-28 bg-cover bg-center mix-blend-luminosity"
        style={{ backgroundImage: `url("${heroBannerImg}")` }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 z-0 bg-gradient-to-r from-[#140206]/90 via-[#1b040a]/75 to-[#140206]/55"
      />

      {/* Subtle Ambient Glows */}
      <div
        aria-hidden="true"
        className="absolute -top-24 -left-24 w-72 h-72 bg-wine-500/18 rounded-full blur-3xl pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-24 -right-24 w-72 h-72 bg-rose-950/35 rounded-full blur-3xl pointer-events-none"
      />

      {/* Hero Content */}
      <div className="relative z-10 px-5 py-8 sm:p-10 max-w-4xl">
        {/* Clean Unboxed Kicker Line */}
        <p className="text-[11px] sm:text-xs font-semibold text-amber-300/90 tracking-[0.14em] uppercase mb-2.5 sm:mb-3">
          Official Digital Price List &middot; Direct Order
        </p>

        {/* Title */}
        <h1 className="font-cinzel font-extrabold text-xl sm:text-3xl md:text-4xl lg:text-5xl text-white tracking-wide leading-[1.12] mb-2.5 sm:mb-3 [text-wrap:balance]">
          {STORE_INFO.name}
        </h1>

        {/* Tagline Prose */}
        <p className="text-rose-100/85 text-[13px] sm:text-sm md:text-[15px] max-w-2xl font-normal leading-relaxed">
          {STORE_INFO.tagline}. Pesan minuman favoritmu secara cepat &amp; praktis dengan total harga terhitung otomatis. Langsung checkout ke WhatsApp CS!
        </p>
      </div>
    </div>
  );
};
