"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { useToast } from "@/components/ui/ToastProvider";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { toast } = useToast();

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (authError) {
        setError(authError.message);
        toast(authError.message, "error");
        setLoading(false);
        return;
      }

      const user = data.user;
      if (!user) {
        setError("User tidak ditemukan.");
        toast("User tidak ditemukan.", "error");
        setLoading(false);
        return;
      }

      // Validasi hak akses admin
      if (user.app_metadata?.role !== "admin") {
        await supabase.auth.signOut();
        const forbiddenMsg = "Akun ini tidak memiliki hak akses administrator Cannie Gift.";
        setError(forbiddenMsg);
        toast(forbiddenMsg, "error");
        setLoading(false);
        return;
      }

      toast("Login berhasil. Mengalihkan ke panel admin...", "success");
      router.replace("/admin");
    } catch (e) {
      console.error("Login error:", e);
      setError("Terjadi kesalahan saat proses login. Silakan coba lagi.");
      toast("Terjadi kesalahan saat proses login.", "error");
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-[calc(100vh-80px)] items-center justify-center bg-[#fffaf0] px-4 py-10 sm:px-6 sm:py-16">
      <div className="w-full max-w-md">
        {/* Back link */}
        <div className="mb-6 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl border border-gray-200/90 bg-white px-3.5 py-2 text-xs font-bold text-[#003f52] shadow-2xs transition hover:border-[#d4af37] hover:bg-[#fffaf0] active:scale-95 touch-manipulation"
          >
            <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
            <span>Kembali ke Halaman Toko</span>
          </Link>
        </div>

        {/* Card */}
        <div className="rounded-3xl border border-[#d4af37]/30 bg-white p-6 sm:p-10 shadow-lg">
          {/* Brand header */}
          <div className="text-center">
            <div className="mx-auto relative h-16 w-16 overflow-hidden rounded-full border-2 border-[#d4af37] bg-white p-1 shadow-sm">
              <Image
                src="/Cannie.png"
                alt="Cannie Gift"
                fill
                sizes="64px"
                className="object-cover rounded-full"
              />
            </div>
            <span className="mt-4 inline-block rounded-full bg-[#003f52]/10 px-3 py-1 text-[11px] font-bold tracking-wider text-[#003f52] uppercase">
              Admin Portal
            </span>
            <h1 className="mt-2 text-2xl sm:text-3xl font-extrabold text-[#003f52]">
              Masuk ke Panel Admin
            </h1>
            <p className="mt-1.5 text-xs sm:text-sm text-gray-500">
              Kelola pesanan masuk dan katalog produk Cannie Gift.
            </p>
          </div>

          {/* Error alert */}
          {error && (
            <div className="mt-6 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-700">
              <svg className="h-4 w-4 shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              <span>{error}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-700">
                Email Administrator
              </label>
              <div className="relative mt-1.5">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-gray-400">
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207" />
                  </svg>
                </div>
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@canniegift.com"
                  className="w-full rounded-xl border border-gray-300 py-3 pl-10 pr-4 text-sm text-gray-900 outline-none transition focus:border-[#003f52] focus:ring-1 focus:ring-[#003f52]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-700">
                Password
              </label>
              <div className="relative mt-1.5">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-gray-400">
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                </div>
                <input
                  required
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-gray-300 py-3 pl-10 pr-11 text-sm text-gray-900 outline-none transition focus:border-[#003f52] focus:ring-1 focus:ring-[#003f52]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-gray-400 hover:text-gray-600 active:scale-95 touch-manipulation"
                  title={showPassword ? "Sembunyikan password" : "Lihat password"}
                >
                  {showPassword ? (
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l18 18" />
                    </svg>
                  ) : (
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="mt-6 w-full rounded-2xl bg-[#003f52] px-5 py-3.5 text-sm font-bold text-white shadow-md transition duration-200 hover:bg-[#00566d] active:scale-98 touch-manipulation disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <span className="inline-flex items-center gap-2">
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  <span>Memverifikasi Akses...</span>
                </span>
              ) : (
                "Masuk ke Dashboard"
              )}
            </button>
          </form>
        </div>

        {/* Security Notice */}
        <p className="mt-6 text-center text-[11px] text-gray-500">
          Akses terbatas hanya untuk administrator dan staf resmi Cannie Gift.
        </p>
      </div>
    </main>
  );
}
