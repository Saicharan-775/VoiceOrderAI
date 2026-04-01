import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { supabase } from '../lib/supabase';
import toast from 'react-hot-toast';

const useStore = create(
  persist(
    (set, get) => ({
      // ... same auth state
      user: null,
      setUser: (user) => set({ user }),

      // ... same items state
      items: [],
      categories: [],
      searchQuery: '',
      minPrice: null,
      maxPrice: null,
      loading: false,
      error: null,
      setItems: (items) => set({ items }),
      setCategories: (categories) => set({ categories }),
      setSearchQuery: (searchQuery) => set({ searchQuery }),
      setPriceRange: (min, max) => set({ minPrice: min, maxPrice: max }),
      setLoading: (loading) => set({ loading }),
      setError: (error) => set({ error }),
      
      // --- Cart State ---
      cart: [],
      addToCart: (item, quantity = 1) => {
        const currentCart = get().cart;
        const itemInCart = currentCart.find((i) => i.idMeal === item.idMeal);
        
        if (itemInCart) {
          set({
            cart: currentCart.map((i) =>
              i.idMeal === item.idMeal ? { ...i, quantity: i.quantity + quantity } : i
            ),
          });
        } else {
          set({ cart: [...currentCart, { ...item, quantity }] });
        }
      },
      removeFromCart: (itemId) => {
        set({ cart: get().cart.filter((i) => i.idMeal !== itemId) });
      },
      updateQuantity: (itemId, quantity) => {
        if (quantity < 1) {
          get().removeFromCart(itemId);
          return;
        }
        set({
          cart: get().cart.map((i) =>
            i.idMeal === itemId ? { ...i, quantity } : i
          ),
        });
      },
      clearCart: () => set({ cart: [] }),
      
      // --- New: Place Order Action ---
      placeOrder: async (address, paymentMethod = 'card') => {
        const { user, cart, getTotalPrice, clearCart } = get();
        if (!user || cart.length === 0) return { success: false, error: 'Not logged in or cart empty' };

        try {
          const totalPrice = getTotalPrice();
          const { data: orderData, error: orderError } = await supabase
            .from('orders')
            .insert([{ user_id: user.id, total_price: totalPrice, delivery_address: address }])
            .select()
            .single();

          if (orderError) throw orderError;

          const orderItems = cart.map((item) => ({
            order_id: orderData.id,
            item_name: item.strMeal,
            item_id: item.idMeal,
            quantity: item.quantity,
            price: item.price,
            image_url: item.strMealThumb
          }));

          const { error: itemsError } = await supabase.from('order_items').insert(orderItems);
          if (itemsError) throw itemsError;

          clearCart();
          return { success: true, orderId: orderData.id };
        } catch (error) {
          console.error('Store placeOrder error:', error);
          return { success: false, error: error.message };
        }
      },

      // --- Voice Assistant State ---
      isListening: false,
      isSpeaking: false,
      messages: [],
      setListening: (isListening) => set({ isListening }),
      setSpeaking: (isSpeaking) => set({ isSpeaking }),
      addMessage: (message) => set((state) => ({ 
        messages: [...state.messages, message] 
      })),
      clearMessages: () => set({ messages: [] }),
      
      // ... rest of the store stays same

      // --- Navigation / Global State ---
      activeCategory: 'Seafood',
      setActiveCategory: (category) => set({ activeCategory: category }),

      // --- Computed Totals ---
      getTotalItems: () => get().cart.reduce((total, item) => total + item.quantity, 0),
      getTotalPrice: () => get().cart.reduce((total, item) => total + item.quantity * (item.price || 499), 0),
    }),
    {
      name: 'voice-food-cart',
      partialize: (state) => ({ 
        cart: state.cart,
        user: state.user 
      }),
    }
  )
);

export default useStore;
