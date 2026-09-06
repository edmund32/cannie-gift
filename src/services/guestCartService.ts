export type GuestCartItem = {
  productId: string;
  quantity: number;
};

type CartSessionData = {
  items: GuestCartItem[];
  lastActive: number;
};

const GUEST_CART_KEY = "cannie-guest-cart";

// Durasi masa aktif session keranjang: 7 hari (dalam milidetik)
export const SESSION_CART_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export function getGuestCart(): GuestCartItem[] {
  if (typeof window === "undefined") return [];

  try {
    const raw = window.localStorage.getItem(GUEST_CART_KEY);
    if (!raw) return [];

    const parsed = JSON.parse(raw);

    // Dukungan backward-compatibility jika data lama masih berupa array langsung
    if (Array.isArray(parsed)) {
      saveGuestCart(parsed);
      return parsed;
    }

    const session = parsed as Partial<CartSessionData>;
    if (!session || !Array.isArray(session.items)) {
      clearGuestCart();
      return [];
    }

    const lastActive = typeof session.lastActive === "number" ? session.lastActive : 0;
    const isExpired = Date.now() - lastActive > SESSION_CART_TTL_MS;

    if (isExpired) {
      clearGuestCart();
      return [];
    }

    return session.items;
  } catch {
    return [];
  }
}

function saveGuestCart(items: GuestCartItem[]) {
  if (typeof window === "undefined") return;

  if (items.length === 0) {
    window.localStorage.removeItem(GUEST_CART_KEY);
    return;
  }

  const sessionData: CartSessionData = {
    items,
    lastActive: Date.now(),
  };

  window.localStorage.setItem(GUEST_CART_KEY, JSON.stringify(sessionData));
}

export function addGuestCartItem(productId: string) {
  const cart = getGuestCart();
  const existingItem = cart.find((item) => item.productId === productId);

  if (existingItem) existingItem.quantity += 1;
  else cart.push({ productId, quantity: 1 });

  saveGuestCart(cart);
}

export function updateGuestCartItem(productId: string, quantity: number) {
  const updatedCart = getGuestCart()
    .map((item) =>
      item.productId === productId ? { ...item, quantity } : item
    )
    .filter((item) => item.quantity > 0);

  saveGuestCart(updatedCart);
}

export function removeGuestCartItem(productId: string) {
  saveGuestCart(getGuestCart().filter((item) => item.productId !== productId));
}

export function clearGuestCart() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(GUEST_CART_KEY);
}

