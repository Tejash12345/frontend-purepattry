import { CartItem, MenuItem, Restaurant } from "@/types";
import { useSyncExternalStore } from "react";

// Only what was picked and how many. Names and prices always come from the current menu,
// so a saved cart cannot show an old price.
export type SavedCart = {
  restaurantName: string;
  quantities: Record<string, number>;
  updatedAt: number;
};

type SavedCarts = Record<string, SavedCart>;

const STORAGE_KEY = "purepattry-carts";

const readCarts = (): SavedCarts => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}") || {};
  } catch {
    return {};
  }
};

let carts = readCarts();
const listeners = new Set<() => void>();

const notify = () => listeners.forEach((listener) => listener());

const saveCarts = (updatedCarts: SavedCarts) => {
  carts = updatedCarts;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(carts));
  } catch {
    // Storage is full or blocked: the cart still works until the page is closed.
  }
  notify();
};

// Another tab changed the carts.
window.addEventListener("storage", (event) => {
  if (event.key === STORAGE_KEY || event.key === null) {
    carts = readCarts();
    notify();
  }
});

export const removeCart = (restaurantId: string) => {
  const otherCarts = { ...carts };
  delete otherCarts[restaurantId];
  saveCarts(otherCarts);
};

type CartRestaurant = Pick<Restaurant, "_id" | "restaurantName">;

export const setCartQuantities = (
  { _id, restaurantName }: CartRestaurant,
  changes: Record<string, number>
) => {
  const quantities = Object.fromEntries(
    Object.entries({ ...carts[_id]?.quantities, ...changes }).filter(
      ([, quantity]) => quantity > 0
    )
  );

  if (Object.keys(quantities).length === 0) {
    return removeCart(_id);
  }

  saveCarts({
    ...carts,
    [_id]: { restaurantName, quantities, updatedAt: Date.now() },
  });
};

export const addToCart = (
  restaurant: CartRestaurant,
  items: { menuItemId: string; quantity: number }[]
) => {
  const current = carts[restaurant._id]?.quantities ?? {};
  setCartQuantities(
    restaurant,
    Object.fromEntries(
      items.map(({ menuItemId, quantity }) => [
        menuItemId,
        (current[menuItemId] ?? 0) + quantity,
      ])
    )
  );
};

export const useCarts = () =>
  useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => carts
  );

export const getCartItems = (
  menuItems: MenuItem[],
  cart?: SavedCart
): CartItem[] =>
  menuItems
    .filter((menuItem) => cart?.quantities[menuItem._id])
    .map((menuItem) => ({
      ...menuItem,
      quantity: cart!.quantities[menuItem._id],
    }));

export const countCartItems = (cart: SavedCart) =>
  Object.values(cart.quantities).reduce((total, quantity) => total + quantity, 0);
