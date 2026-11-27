import type { Product } from "@/types/product";
import Image from "next/image";
import Link from "next/link";

type ProductCardProps = {
  product: Product;
};

export default function ProductCard({ product }: ProductCardProps) {
  return (
    <article className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-[#003f52]/12 bg-white p-2.5 shadow-2xs transition duration-300 hover:-translate-y-0.5 hover:border-[#7a5f0b]/50 hover:shadow-md sm:rounded-3xl sm:p-4">
      <div>
        {/* Gambar produk */}
        <Link
          href={`/products/${product.id}`}
          className="relative block aspect-square w-full overflow-hidden rounded-xl bg-[#fffaf0] sm:rounded-2xl"
        >
          <Image
            src={product.image_url}
            alt={product.name}
            width={640}
            height={640}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        </Link>

        {/* Informasi produk */}
        <div className="mt-2.5 px-0.5 sm:mt-4">
          <Link href={`/products/${product.id}`} className="block">
            <h3 className="line-clamp-2 text-xs font-bold leading-snug text-gray-900 transition group-hover:text-[#003f52] sm:text-base">
              {product.name}
            </h3>
          </Link>

          {product.description && (
            <p className="mt-1.5 hidden line-clamp-2 text-xs leading-relaxed text-gray-600 sm:block">
              {product.description}
            </p>
          )}
        </div>
      </div>

      <div className="mt-3 flex flex-col gap-2.5 border-t border-gray-100 px-0.5 pt-2.5 sm:mt-5 sm:flex-row sm:items-center sm:justify-between sm:pt-3.5">
        <div className="min-w-0">
          <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#7a5f0b]">
            Harga
          </span>
          <p className="truncate text-sm font-extrabold text-[#003f52] sm:text-base">
            Rp {product.price.toLocaleString("id-ID")}
          </p>
        </div>

        <Link
          href={`/products/${product.id}`}
          className="inline-flex min-h-11 w-full shrink-0 items-center justify-center rounded-xl bg-[#003f52] px-3.5 py-2.5 text-xs font-bold text-white transition hover:bg-[#00526b] active:scale-95 touch-manipulation sm:w-auto sm:px-4"
        >
          Lihat Detail
        </Link>
      </div>
    </article>
  );
}
