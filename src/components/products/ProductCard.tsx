import type { Product } from "@/types/product";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

type ProductCardProps = {
  product: Product;
};

export default function ProductCard({ product }: ProductCardProps) {
  return (
    <article className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-gray-200/80 bg-white p-2.5 shadow-2xs transition duration-300 hover:-translate-y-1 hover:border-[#d4af37] hover:shadow-xl hover:shadow-[#003f52]/10 sm:rounded-3xl sm:p-3.5">
      <div>
        {/* Gambar produk */}
        <Link
          href={`/products/${product.id}`}
          className="relative block aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#fffaf0] sm:rounded-2xl"
        >
          <Image
            src={product.image_url}
            alt={product.name}
            width={640}
            height={480}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
          />
        </Link>

        {/* Informasi produk */}
        <div className="mt-2.5 px-0.5 sm:mt-4 sm:px-1">
          <Link href={`/products/${product.id}`} className="block">
            <h3 className="line-clamp-1 text-xs font-bold text-gray-900 transition group-hover:text-[#003f52] sm:line-clamp-2 sm:text-base">
              {product.name}
            </h3>
          </Link>

          {product.description && (
            <p className="mt-1 hidden line-clamp-2 text-xs leading-relaxed text-gray-500 sm:mt-1.5 sm:block">
              {product.description}
            </p>
          )}
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between gap-2 border-t border-gray-100 px-0.5 pt-2.5 sm:mt-5 sm:px-1 sm:pt-3.5">
        <div className="min-w-0 flex-1">
          <span className="hidden text-[10px] font-semibold uppercase tracking-wider text-[#9b7b12] sm:block">
            Harga
          </span>
          <p className="truncate text-xs font-bold text-[#003f52] sm:text-base">
            Rp {product.price.toLocaleString("id-ID")}
          </p>
        </div>

        <Link
          href={`/products/${product.id}`}
          className="inline-flex shrink-0 items-center justify-center gap-1 rounded-xl bg-[#003f52] px-2.5 py-1.5 text-[11px] font-bold text-white shadow-xs transition hover:bg-[#00526b] active:scale-95 touch-manipulation sm:px-4 sm:py-2 sm:text-xs"
        >
          <span>Pilih Opsi</span>
          <ArrowRight className="hidden h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 sm:block" />
        </Link>
      </div>
    </article>
  );
}
