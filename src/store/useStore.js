import { create } from 'zustand';
import { productService } from '../services/productService';
import { inventoryService } from '../services/inventoryService';

const useStore = create((set, get) => ({
    cart: [],
    products: [],
    stats: {
        totalSalesToday: 0,
        totalOrdersToday: 0,
        lowStockCount: 0,
        expiredCount: 0
    },

    // Cart Actions
    addToCart: (product) => {
        const cart = get().cart;
        const existingItem = cart.find(item => item.id === product.id);
        
        if (existingItem) {
            set({
                cart: cart.map(item => 
                    item.id === product.id 
                    ? { ...item, quantity: item.quantity + 1, subtotal: (item.quantity + 1) * item.price }
                    : item
                )
            });
        } else {
            set({
                cart: [...cart, { 
                    ...product, 
                    product_id: product.id, 
                    quantity: 1, 
                    unit_price: product.price,
                    subtotal: product.price 
                }]
            });
        }
    },

    removeFromCart: (productId) => {
        set({ cart: get().cart.filter(item => item.id !== productId) });
    },

    updateCartQuantity: (productId, quantity) => {
        if (quantity <= 0) {
            get().removeFromCart(productId);
            return;
        }
        set({
            cart: get().cart.map(item => 
                item.id === productId 
                ? { ...item, quantity, subtotal: quantity * item.price }
                : item
            )
        });
    },

    clearCart: () => set({ cart: [] }),

    // Product Actions
    fetchProducts: async () => {
        try {
            const products = await productService.getAll();
            set({ products });
        } catch (error) {
            console.error("Failed to fetch products:", error);
        }
    },

    // Stats Actions
    fetchStats: async () => {
        try {
            const stats = await inventoryService.getStats();
            set({ stats });
        } catch (error) {
            console.error("Failed to fetch stats:", error);
        }
    },

    // Sales Actions
    recentSales: [],
    fetchRecentSales: async () => {
        try {
            const { salesService } = await import('../services/salesService');
            const sales = await salesService.getAll();
            set({ recentSales: sales.slice(0, 10) }); // Get last 10 sales
        } catch (error) {
            console.error("Failed to fetch recent sales:", error);
        }
    }
}));

export default useStore;
