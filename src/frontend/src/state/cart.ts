import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useActor } from '../hooks/useActor';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useGetAllProducts } from '../hooks/queries/useProducts';
import type { CartItem } from '../backend';

interface LocalCartItem {
  productId: bigint;
  quantity: bigint;
}

interface LocalCartStore {
  items: LocalCartItem[];
  addItem: (productId: bigint, quantity: bigint) => void;
  updateItem: (productId: bigint, quantity: bigint) => void;
  removeItem: (productId: bigint) => void;
  clearCart: () => void;
}

const useLocalCartStore = create<LocalCartStore>()(
  persist(
    (set) => ({
      items: [],
      addItem: (productId, quantity) =>
        set((state) => {
          const existingItem = state.items.find((item) => item.productId === productId);
          if (existingItem) {
            return {
              items: state.items.map((item) =>
                item.productId === productId
                  ? { ...item, quantity: item.quantity + quantity }
                  : item
              )
            };
          }
          return { items: [...state.items, { productId, quantity }] };
        }),
      updateItem: (productId, quantity) =>
        set((state) => ({
          items: state.items.map((item) =>
            item.productId === productId ? { ...item, quantity } : item
          )
        })),
      removeItem: (productId) =>
        set((state) => ({
          items: state.items.filter((item) => item.productId !== productId)
        })),
      clearCart: () => set({ items: [] })
    }),
    {
      name: 'dmart-cart'
    }
  )
);

export function useCart() {
  const { identity } = useInternetIdentity();
  const { actor, isFetching } = useActor();
  const localCart = useLocalCartStore();

  const backendCartQuery = useQuery<CartItem[]>({
    queryKey: ['cart'],
    queryFn: async () => {
      if (!actor) return [];
      const cart = await actor.getCart();
      return cart.items;
    },
    enabled: !!actor && !!identity && !isFetching
  });

  if (identity && backendCartQuery.data) {
    return { items: backendCartQuery.data };
  }

  return { items: localCart.items };
}

export function useAddToCart() {
  const { identity } = useInternetIdentity();
  const { actor } = useActor();
  const localCart = useLocalCartStore();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ productId, quantity }: { productId: bigint; quantity: bigint }) => {
      if (identity && actor) {
        await actor.addToCart(productId, quantity);
      } else {
        localCart.addItem(productId, quantity);
      }
    },
    onSuccess: () => {
      if (identity) {
        queryClient.invalidateQueries({ queryKey: ['cart'] });
      }
    }
  });
}

export function useUpdateCartItem() {
  const { identity } = useInternetIdentity();
  const { actor } = useActor();
  const localCart = useLocalCartStore();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ productId, quantity }: { productId: bigint; quantity: bigint }) => {
      if (identity && actor) {
        await actor.removeFromCart(productId);
        await actor.addToCart(productId, quantity);
      } else {
        localCart.updateItem(productId, quantity);
      }
    },
    onSuccess: () => {
      if (identity) {
        queryClient.invalidateQueries({ queryKey: ['cart'] });
      }
    }
  });
}

export function useRemoveFromCart() {
  const { identity } = useInternetIdentity();
  const { actor } = useActor();
  const localCart = useLocalCartStore();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (productId: bigint) => {
      if (identity && actor) {
        await actor.removeFromCart(productId);
      } else {
        localCart.removeItem(productId);
      }
    },
    onSuccess: () => {
      if (identity) {
        queryClient.invalidateQueries({ queryKey: ['cart'] });
      }
    }
  });
}

export function useClearCart() {
  const { identity } = useInternetIdentity();
  const { actor } = useActor();
  const localCart = useLocalCartStore();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      if (identity && actor) {
        await actor.clearCart();
      } else {
        localCart.clearCart();
      }
    },
    onSuccess: () => {
      if (identity) {
        queryClient.invalidateQueries({ queryKey: ['cart'] });
      }
    }
  });
}

export function useCartTotal() {
  const { items } = useCart();
  const productsQuery = useGetAllProducts();

  const subtotal = items.reduce((sum, item) => {
    const product = productsQuery.data?.find((p) => p.id.toString() === item.productId.toString());
    if (!product) return sum;
    return sum + Number(product.price) * Number(item.quantity);
  }, 0);

  const total = subtotal;

  return { subtotal, total };
}
