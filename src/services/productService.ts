import { supabase } from "@/lib/supabase";
import { getStaticProductById, getStaticProducts } from "@/data/catalogData";
import type { Product } from "@/types/product";

// Mengambil semua produk aktif dari data katalog statis lokal (fase Landing Page tanpa DB).
export async function getProducts(): Promise<Product[]> {
  return getStaticProducts();
}

// Mengambil satu produk berdasarkan ID dari data katalog statis lokal.
export async function getProductById(id: string): Promise<Product | null> {
  return getStaticProductById(id);
}

// Helper admin di bawah tetap disimpan untuk kebutuhan e-commerce di masa mendatang.
export async function getAdminProducts(): Promise<Product[]> {
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function createProduct(
  input: Pick<
    Product,
    "category_id" | "name" | "description" | "price" | "image_url" | "is_active"
  >
) {
  const { data, error } = await supabase
    .from("products")
    .insert(input)
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data as Product;
}

export async function updateProduct(
  id: string,
  input: Partial<
    Pick<
      Product,
      | "category_id"
      | "name"
      | "description"
      | "price"
      | "image_url"
      | "is_active"
    >
  >
) {
  const { data, error } = await supabase
    .from("products")
    .update(input)
    .eq("id", id)
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data as Product;
}

export async function deleteProduct(id: string) {
  const { error } = await supabase.rpc("delete_product_as_admin", {
    product_uuid: id,
  });
  if (error) throw new Error(error.message);
}
