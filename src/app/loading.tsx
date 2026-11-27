export default function Loading() {
  return (
    <main
      aria-busy="true"
      aria-live="polite"
      className="mx-auto max-w-7xl px-4 py-16 text-center sm:px-6 lg:px-8"
    >
      <div className="mx-auto inline-flex items-center gap-3 rounded-2xl border border-[#003f52]/15 bg-white px-5 py-3.5 text-xs font-semibold text-[#003f52] shadow-2xs sm:text-sm">
        <span
          aria-hidden="true"
          className="h-4 w-4 animate-spin rounded-full border-2 border-[#003f52] border-t-transparent"
        />
        <span>Menyiapkan koleksi bouquet Cannie Gift...</span>
      </div>
    </main>
  );
}
