import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Id } from '../backend';

export interface CartItem {
  productId: Id;
  shopId: Id;
  name: string;
  price: bigint;
  quantity: number;
  image?: string;
}

interface CartStore {
  items: CartItem[];
  addItem: (item: CartItem) => void;
  removeItem: (productId: Id) => void;
  updateQuantity: (productId: Id, quantity: number) => void;
  clearCart: () => void;
  getTotal: () => bigint;
  getShopId: () => Id | null;
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      addItem: (item) => {
        const currentShopId = get().getShopId();
        if (currentShopId !== null && currentShopId !== item.shopId) {
          alert('You can only order from one shop at a time. Please complete or clear your current cart first.');
          return;
        }
        
        set((state) => {
          const existingItem = state.items.find((i) => i.productId === item.productId);
          if (existingItem) {
            return {
              items: state.items.map((i) =>
                i.productId === item.productId
                  ? { ...i, quantity: i.quantity + item.quantity }
                  : i
              ),
            };
          }
          return { items: [...state.items, item] };
        });
      },
      removeItem: (productId) =>
        set((state) => ({
          items: state.items.filter((item) => item.productId !== productId),
        })),
      updateQuantity: (productId, quantity) =>
        set((state) => ({
          items: state.items.map((item) =>
            item.productId === productId ? { ...item, quantity } : item
          ),
        })),
      clearCart: () => set({ items: [] }),
      getTotal: () => {
        const items = get().items;
        return items.reduce((total, item) => total + item.price * BigInt(item.quantity), BigInt(0));
      },
      getShopId: () => {
        const items = get().items;
        return items.length > 0 ? items[0].shopId : null;
      },
    }),
    {
      name: 'cart-storage',
    }
  )
);
