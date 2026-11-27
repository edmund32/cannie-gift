"use client";

import { useState } from "react";
import { Flower2 } from "lucide-react";
import type { Product } from "@/types/product";
import type { Category } from "@/types/category";
import ProductCard from "./ProductCard";

type ProductCatalogProps = {
  products: Product[];
  categories: Category[];
};

export default function ProductCatalog({
  products,
  categories,
}: ProductCatalogProps) {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const filteredProducts =
    selectedCategory === null
      ? products
      : products.filter((product) => product.category_id === selectedCategory);

  const selectedCategoryName =
    categories.find((c) => c.id === selectedCategory)?.name ?? "kategori ini";

  return (
    <div>
      <h2 className="sr-only">Daftar Koleksi Bouquet</h2>

      {/* Tombol filter kategori dengan minimum 44px tap target (R-03) */}
      <div
        role="group"
        aria-label="Filter kategori bouquet"
        className="mb-6 flex gap-2.5 overflow-x-auto pb-2 sm:mb-8 sm:flex-wrap sm:overflow-visible sm:pb-0"
      >
        <button
          type="button"
          aria-pressed={selectedCategory === null}
          onClick={() => setSelectedCategory(null)}
          className={`inline-flex min-h-11 shrink-0 items-center justify-center rounded-full px-4 py-2.5 text-xs font-bold tracking-wide transition active:scale-95 touch-manipulation sm:shrink sm:px-5 ${
            selectedCategory === null
              ? "bg-[#003f52] text-white shadow-sm"
              : "border border-[#003f52]/20 bg-white text-gray-700 hover:border-[#003f52] hover:bg-[#fffaf0] hover:text-[#003f52]"
          }`}
        >
          Semua ({products.length})
        </button>

        {categories.map((category) => {
          const count = products.filter(
            (p) => p.category_id === category.id
          ).length;
          const isSelected = selectedCategory === category.id;
          return (
            <button
              key={category.id}
              type="button"
              aria-pressed={isSelected}
              onClick={() => setSelectedCategory(category.id)}
              className={`inline-flex min-h-11 shrink-0 items-center justify-center rounded-full px-4 py-2.5 text-xs font-bold tracking-wide transition active:scale-95 touch-manipulation sm:shrink sm:px-5 ${
                isSelected
                  ? "bg-[#003f52] text-white shadow-sm"
                  : "border border-[#003f52]/20 bg-white text-gray-700 hover:border-[#003f52] hover:bg-[#fffaf0] hover:text-[#003f52]"
              }`}
            >
              {category.name} ({count})
            </button>
          );
        })}
      </div>

      {/* Daftar Produk (3 state lebar layar: 2 kolom ponsel, 3 kolom tablet/desktop) */}
      {filteredProducts.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[#003f52]/30 bg-white p-8 text-center sm:p-12">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#003f52] text-[#d4af37]">
            <Flower2 className="h-6 w-6" aria-hidden="true" />
          </span>
          <h3 className="mt-4 text-base font-bold text-[#003f52] sm:text-lg">
            Belum ada bouquet pada kategori {selectedCategoryName}
          </h3>
          <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-gray-600 sm:text-sm">
            Kategori ini sedang belum memiliki produk aktif. Tampilkan seluruh
            koleksi untuk melihat pilihan rangkaian lainnya.
          </p>
          <button
            type="button"
            onClick={() => setSelectedCategory(null)}
            className="mt-5 inline-flex min-h-11 items-center justify-center rounded-xl bg-[#003f52] px-6 py-2.5 text-xs font-bold text-white transition hover:bg-[#00526b] active:scale-95 touch-manipulation"
          >
            Tampilkan Semua Koleksi
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3.5 sm:gap-5 md:grid-cols-3 lg:gap-6">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
