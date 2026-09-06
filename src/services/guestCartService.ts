export type GuestCartAddOn = {
  id: string;
  name: string;
  price: number;
};

export type GuestCartItem = {
  cartItemId: string;
  productId: string;
  quantity: number;
  selectedWrap: string;
  selectedAddOns: GuestCartAddOn[];
};

type CartSessionData = {
  items: GuestCartItem[];
  lastActive: number;
};

const GUEST_CART_KEY = "cannie-guest-cart";

// Durasi masa aktif session keranjang: 7 hari (dalam milidetik)
export const SESSION_CART_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export function generateCartItemId(
  productId: string,
  selectedWrap: string,
  selectedAddOns: GuestCartAddOn[]
): string {
  const sortedAddonIds = [...selectedAddOns]
    .map((a) => a.id)
    .sort()
    .join("-");
  const normalizedWrap = selectedWrap.trim().toLowerCase().replace(/\s+/g, "-");
  return `${productId}__${normalizedWrap}__${sortedAddonIds || "none"}`;
}

export function getGuestCart(): GuestCartItem[] {
  if (typeof window === "undefined") return [];

  try {
    const raw = window.localStorage.getItem(GUEST_CART_KEY);
    if (!raw) return [];

    const parsed = JSON.parse(raw);

    let rawItems: unknown[] = [];
    if (Array.isArray(parsed)) {
      rawItems = parsed;
    } else if (parsed && typeof parsed === "object" && Array.isArray((parsed as CartSessionData).items)) {
      const session = parsed as Partial<CartSessionData>;
      const lastActive = typeof session.lastActive === "number" ? session.lastActive : 0;
      const isExpired = Date.now() - lastActive > SESSION_CART_TTL_MS;

      if (isExpired) {
        clearGuestCart();
        return [];
      }
      rawItems = session.items || [];
    } else {
      clearGuestCart();
      return [];
    }

    // Normalisasi format item lama & baru
    const normalizedItems: GuestCartItem[] = rawItems.map((item) => {
      const it = item as Partial<GuestCartItem>;
      const productId = it.productId || "";
      const selectedWrap = it.selectedWrap || "Soft Pink Pastel";
      const selectedAddOns = Array.isArray(it.selectedAddOns) ? it.selectedAddOns : [];
      const cartItemId = it.cartItemId || generateCartItemId(productId, selectedWrap, selectedAddOns);
      const quantity = typeof it.quantity === "number" && it.quantity > 0 ? it.quantity : 1;

      return {
        cartItemId,
        productId,
        quantity,
        selectedWrap,
        selectedAddOns,
      };
    }).filter((item) => Boolean(item.productId));

    return normalizedItems;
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

export type AddGuestCartItemInput = {
  productId: string;
  quantity?: number;
  selectedWrap?: string;
  selectedAddOns?: GuestCartAddOn[];
};

export function addGuestCartItem(input: string | AddGuestCartItemInput) {
  const cart = getGuestCart();

  let productId = "";
  let quantity = 1;
  let selectedWrap = "Soft Pink Pastel";
  let selectedAddOns: GuestCartAddOn[] = [];

  if (typeof input === "string") {
    productId = input;
  } else {
    productId = input.productId;
    quantity = input.quantity && input.quantity > 0 ? input.quantity : 1;
    selectedWrap = input.selectedWrap || "Soft Pink Pastel";
    selectedAddOns = input.selectedAddOns || [];
  }

  const cartItemId = generateCartItemId(productId, selectedWrap, selectedAddOns);
  const existingItem = cart.find((item) => item.cartItemId === cartItemId);

  if (existingItem) {
    existingItem.quantity += quantity;
  } else {
    cart.push({
      cartItemId,
      productId,
      quantity,
      selectedWrap,
      selectedAddOns,
    });
  }

  saveGuestCart(cart);
}

export function updateGuestCartItem(cartItemId: string, quantity: number) {
  const updatedCart = getGuestCart()
    .map((item) =>
      item.cartItemId === cartItemId || item.productId === cartItemId
        ? { ...item, quantity }
        : item
    )
    .filter((item) => item.quantity > 0);

  saveGuestCart(updatedCart);
}

export function removeGuestCartItem(cartItemId: string) {
  saveGuestCart(
    getGuestCart().filter(
      (item) => item.cartItemId !== cartItemId && item.productId !== cartItemId
    )
  );
}

export function clearGuestCart() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(GUEST_CART_KEY);
}
