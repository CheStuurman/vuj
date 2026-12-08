"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";

export interface CartItem {
  id: number;
  slug: string;
  name: string;
  price: number;
  image: string;
  size: string;
  quantity: number;
}

/*
 * The catalogue's current view of one bag line, as the order API
 * returns it when a bag no longer matches the shop's own prices.
 * price and name are null when the garment is no longer on sale.
 */
export interface PricedBagLine {
  productId: number;
  size: string;
  price: number | null;
  name: string | null;
  available: boolean;
}

/*
 * One garment as /api/products prices it today. Numeric columns can
 * arrive as strings, so price is a number or a numeric string.
 */
interface CatalogueLine {
  id: number;
  name: string;
  price: number | string;
}

/*
 * Bring a bag in line with the shop: keep the line the customer
 * chose, take the price the shop charges, and drop what can no longer
 * be bought. Pure, so it can be used both on a bag snapshot and
 * inside a state update.
 */
function repriceItems(
  items: CartItem[],
  lookup: (item: CartItem) => PricedBagLine | undefined
): { items: CartItem[]; repriced: number; removed: number } {
  let repriced = 0;
  let removed = 0;

  const priced = items.flatMap((item) => {
    const line = lookup(item);

    if (!line) {
      return [item];
    }

    /* Sold out or withdrawn: it cannot be bought, so it leaves. */
    if (!line.available) {
      removed += 1;

      return [];
    }

    if (line.price !== null && line.price !== item.price) {
      repriced += 1;
    }

    return [
      {
        ...item,
        price: line.price ?? item.price,
        name: line.name ?? item.name,
      },
    ];
  });

  return { items: priced, repriced, removed };
}

function byCatalogue(catalogue: CatalogueLine[]) {
  return (item: CartItem): PricedBagLine | undefined => {
    const line = catalogue.find((entry) => entry.id === item.id);

    return {
      productId: item.id,
      size: item.size,
      price: line ? Number(line.price) : null,
      name: line?.name ?? null,
      available: Boolean(line),
    };
  };
}

/*
 * What the cart should say out loud when the bag moved under the
 * customer's feet, or null when nothing did.
 */
function noticeFor(moved: { repriced: number; removed: number }) {
  const priced =
    moved.repriced === 1
      ? "The price of one piece in your cart has been updated."
      : `The prices of ${moved.repriced} pieces in your cart have been updated.`;

  const gone =
    moved.removed === 1
      ? "One piece is no longer available and has been removed."
      : `${moved.removed} pieces are no longer available and have been removed.`;

  if (moved.repriced > 0 && moved.removed > 0) {
    return `${priced} ${gone}`;
  }

  if (moved.repriced > 0) {
    return priced;
  }

  if (moved.removed > 0) {
    return gone;
  }

  return null;
}

/*
 * Today's prices, or null when the shop cannot be reached. A failed
 * lookup is not an error to show: the checkout refuses a stale bag on
 * its own and hands back the prices to heal with.
 */
async function fetchCataloguePrices(): Promise<CatalogueLine[] | null> {
  try {
    const response = await fetch("/api/products", {
      cache: "no-store",
    });

    if (!response.ok) {
      return null;
    }

    return await response.json();
  } catch {
    return null;
  }
}

interface CartContextType {
  cart: CartItem[];

  addToCart: (item: CartItem) => void;
  removeFromCart: (id: number, size: string) => void;
  increaseQuantity: (id: number, size: string) => void;
  decreaseQuantity: (id: number, size: string) => void;

  subtotal: number;

  /*
   * Bring bag lines back in line with the catalogue — see
   * PricedBagLine above. Lines that are no longer on sale leave the
   * bag; the rest are repriced.
   */
  applyPricedLines: (lines: PricedBagLine[]) => void;

  /*
   * What the bag told the customer when it last priced itself against
   * the shop — see noticeFor above. Null when nothing moved.
   */
  priceNotice: string | null;

  clearCart: () => void;
}

const CartContext = createContext<CartContextType | undefined>(
  undefined
);

export function CartProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [priceNotice, setPriceNotice] = useState<string | null>(null);

  /*
   * A bag outlives price changes and pieces leaving the shop, so it is
   * priced against the shop every time the site loads: the drawer, the
   * cart and the checkout then all quote what the order API will
   * actually charge, rather than what localStorage remembers.
   */
  useEffect(() => {
    const savedCart = localStorage.getItem("vuj-cart");
    const bag: CartItem[] = savedCart ? JSON.parse(savedCart) : [];

    setCart(bag);

    void (async () => {
      const catalogue = await fetchCataloguePrices();

      if (!catalogue) {
        return;
      }

      /* bag is still the whole bag: nothing can touch it this early. */
      const priced = repriceItems(bag, byCatalogue(catalogue));

      if (priced.repriced > 0 || priced.removed > 0) {
        setCart(priced.items);
        setPriceNotice(noticeFor(priced));
      }
    })();
  }, []);

  useEffect(() => {
    localStorage.setItem(
      "vuj-cart",
      JSON.stringify(cart)
    );
  }, [cart]);

  const clearCart = () => {
    setCart([]);
    localStorage.removeItem("vuj-cart");
  };

  const addToCart = (item: CartItem) => {
    setCart((current) => {
      const existing = current.find(
        (i) => i.id === item.id && i.size === item.size
      );

      if (existing) {
        return current.map((i) =>
          i.id === item.id && i.size === item.size
            ? {
                ...i,
                quantity: i.quantity + 1,
              }
            : i
        );
      }

      return [...current, item];
    });
  };

  const removeFromCart = (
    id: number,
    size: string
  ) => {
    setCart((current) =>
      current.filter(
        (i) => !(i.id === id && i.size === size)
      )
    );
  };

  const increaseQuantity = (
    id: number,
    size: string
  ) => {
    setCart((current) =>
      current.map((i) =>
        i.id === id && i.size === size
          ? {
              ...i,
              quantity: i.quantity + 1,
            }
          : i
      )
    );
  };

  const decreaseQuantity = (
    id: number,
    size: string
  ) => {
    setCart((current) =>
      current.flatMap((i) => {
        if (i.id !== id || i.size !== size) {
          return [i];
        }

        if (i.quantity === 1) {
          return [];
        }

        return [
          {
            ...i,
            quantity: i.quantity - 1,
          },
        ];
      })
    );
  };

  const subtotal = cart.reduce(
    (total, item) =>
      total + item.price * item.quantity,
    0
  );

  /*
   * The order API sends this when it refuses an order because a price
   * moved or a garment went. Applying it means the customer is
   * looking at the price they are about to pay when they retry,
   * instead of a checkout that keeps failing on a bag only
   * localStorage still believes in.
   */
  const applyPricedLines = (lines: PricedBagLine[]) => {
    setCart((current) =>
      repriceItems(current, (item) =>
        lines.find(
          (candidate) =>
            candidate.productId === item.id &&
            candidate.size === item.size.trim()
        )
      ).items
    );
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        removeFromCart,
        increaseQuantity,
        decreaseQuantity,
        subtotal,
        applyPricedLines,
        priceNotice,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error(
      "useCart must be used within a CartProvider"
    );
  }

  return context;
}