import React from 'react';
import { CartItem, Product } from '../types/menu';
import { X, Trash2, Plus, Minus, ArrowRight, ShoppingBag, Truck, MapPin } from 'lucide-react';
import { STORE_INFO } from '../data/initialMenu';
import * as m from 'motion/react-m';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  useRedPrice: boolean;
  onUpdateQuantity: (product: Product, delta: number) => void;
  onClearCart: () => void;
  onProceedToCheckout: () => void;
}

const DRAWER_SPRING = {
  type: 'spring' as const,
  stiffness: 380,
  damping: 36,
  mass: 0.9
};

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  cartItems,
  useRedPrice,
  onUpdateQuantity,
  onClearCart,
  onProceedToCheckout
}) => {
  if (!isOpen) return null;

  const formatRupiah = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  const calculateSubtotal = () => {
    return cartItems.reduce((acc, item) => {
      const price = useRedPrice ? item.product.redPrice : item.product.regularPrice;
      return acc + (price * item.quantity);
    }, 0);
  };

  const totalItemsCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);
  const subtotal = calculateSubtotal();

  return (
    <m.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18, ease: 'easeOut' }}
      onClick={onClose}
      className="fixed inset-0 z-50 overflow-hidden bg-black/75 backdrop-blur-sm flex justify-end"
    >
      <m.div
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={DRAWER_SPRING}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Keranjang Belanja"
        className="w-full max-w-md bg-[#140407] border-l border-white/12 h-full flex flex-col justify-between shadow-2xl relative"
      >
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-white/10 flex items-center justify-between bg-[#19060a]">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-rose-950/80 border border-white/10 text-rose-200">
              <ShoppingBag className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-cinzel font-bold text-lg text-white leading-tight">Keranjang Belanja</h2>
              <p className="text-xs text-rose-200/75 font-medium tabular-nums">{totalItemsCount} item terpilih</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup keranjang"
            className="w-10 h-10 rounded-full text-rose-200/80 hover:text-white hover:bg-white/10 flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/70"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free Shipping Banner */}
        <div className="bg-[#1f070c] border-b border-white/10 px-4 py-2.5 flex items-center gap-2 text-xs text-rose-100/90">
          <Truck className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
          <span><strong>{STORE_INFO.promoBanner}</strong> otomatis diaktifkan!</span>
        </div>

        {/* Cart Item List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
          {cartItems.length === 0 ? (
            <m.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
              className="h-64 flex flex-col items-center justify-center text-center p-6 space-y-3"
            >
              <div className="w-16 h-16 rounded-full bg-rose-950/60 border border-white/10 flex items-center justify-center text-rose-300/80">
                <ShoppingBag className="w-8 h-8 opacity-70" aria-hidden="true" />
              </div>
              <h3 className="font-cinzel font-bold text-base text-rose-100">Keranjang Masih Kosong</h3>
              <p className="text-xs text-rose-200/70 max-w-xs leading-relaxed">
                Pilih minuman dari daftar menu dan gunakan tombol <strong>+ / -</strong> untuk menambah pesanan.
              </p>
            </m.div>
          ) : (
            cartItems.map((item) => {
              const price = useRedPrice ? item.product.redPrice : item.product.regularPrice;
              const itemTotal = price * item.quantity;

              return (
                <div
                  key={item.product.id}
                  className="p-3.5 rounded-2xl bg-white/[0.045] border border-white/10 flex items-center justify-between gap-3"
                >
                  {/* Item Details */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 mb-0.5 text-[10.5px] text-rose-200/65 font-medium">
                      <span className="uppercase tracking-wider">{item.product.category}</span>
                      {item.product.volume && (
                        <>
                          <span aria-hidden="true">&middot;</span>
                          <span>{item.product.volume}</span>
                        </>
                      )}
                    </div>

                    <h4 className="font-semibold text-[13px] sm:text-sm text-white truncate">
                      {item.product.name}
                    </h4>

                    <div className="text-xs font-price text-rose-100/75 font-semibold mt-0.5 tabular-nums">
                      {formatRupiah(price)} &times; {item.quantity} = <span className="text-amber-300 font-bold">{formatRupiah(itemTotal)}</span>
                    </div>
                  </div>

                  {/* Quantity Controls */}
                  <div className="flex items-center bg-black/45 border border-white/15 rounded-full overflow-hidden shrink-0">
                    <button
                      type="button"
                      onClick={() => onUpdateQuantity(item.product, -1)}
                      aria-label={`Kurangi jumlah ${item.product.name}`}
                      className="w-8 h-8 hover:bg-white/10 text-rose-100 flex items-center justify-center active:scale-90 transition-[transform,background-color] duration-150 cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5 stroke-[2.75]" />
                    </button>

                    <span className="min-w-[1.5rem] text-center font-price font-bold text-xs text-white tabular-nums border-x border-white/10">
                      {item.quantity}
                    </span>

                    <button
                      type="button"
                      onClick={() => onUpdateQuantity(item.product, 1)}
                      aria-label={`Tambah jumlah ${item.product.name}`}
                      className="w-8 h-8 bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-white flex items-center justify-center active:scale-90 transition-[transform,background-color] duration-150 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5 stroke-[2.75]" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer Summary & Checkout Button */}
        {cartItems.length > 0 && (
          <div className="p-4 border-t border-white/10 bg-[#19060a] space-y-3 pb-safe">
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-rose-100/75">
                <span>Subtotal ({totalItemsCount} item)</span>
                <span className="font-price font-bold text-white tabular-nums">{formatRupiah(subtotal)}</span>
              </div>

              <div className="flex justify-between text-rose-100/75">
                <span>Ongkos Kirim (Radius &le; 10km)</span>
                <span className="font-price font-bold text-emerald-400">GRATIS</span>
              </div>

              <div className="pt-2 border-t border-white/10 flex justify-between items-baseline text-sm">
                <span className="font-cinzel font-bold text-white">Total Harga</span>
                <span className="font-price font-black text-lg text-amber-300 tabular-nums">{formatRupiah(subtotal)}</span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClearCart}
                aria-label="Kosongkan keranjang"
                className="w-11 h-11 flex items-center justify-center bg-white/[0.06] hover:bg-rose-900/60 text-rose-200 rounded-2xl border border-white/12 transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/70"
                title="Kosongkan Keranjang"
              >
                <Trash2 className="w-4 h-4" />
              </button>

              <m.button
                type="button"
                whileTap={{ scale: 0.97 }}
                onClick={onProceedToCheckout}
                className="flex-1 min-h-[44px] py-3 px-4 bg-gradient-to-b from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 text-white rounded-2xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_10px_24px_rgba(6,78,59,0.5)] cursor-pointer transition-colors"
              >
                <MapPin className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Pilih Lokasi &amp; Checkout WA</span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </m.button>
            </div>
          </div>
        )}
      </m.div>
    </m.div>
  );
};
