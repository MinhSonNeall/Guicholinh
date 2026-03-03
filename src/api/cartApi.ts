import apiClient from './apiConfig';

export interface Cart {
    id: number;
    userId: number;
    items: CartItem[];
    createdAt: string;
    updatedAt: string;
}

export interface CartItem {
    id: number;
    cartId: number;
    productId: number;
    quantity: number;
    price: number;
    product?: any; // Product details from backend
}

const cartApi = {
    // Get cart by user ID
    getCart: async (userId: number): Promise<Cart> => {
        const response = await apiClient.get<Cart>(`/Cart/${userId}`);
        return response.data;
    },

    // Add item to cart
    addToCart: async (userId: number, productId: number, quantity: number): Promise<{ message: string }> => {
        const response = await apiClient.post(`/Cart/${userId}/items`, null, {
            params: { productId, quantity }
        });
        return response.data;
    },

    // Update item quantity in cart
    updateQuantity: async (userId: number, productId: number, quantity: number): Promise<{ message: string }> => {
        const response = await apiClient.put(`/Cart/${userId}/items/${productId}/${quantity}`);
        return response.data;
    },

    // Remove item from cart
    removeFromCart: async (userId: number, productId: number): Promise<{ message: string }> => {
        const response = await apiClient.delete(`/Cart/${userId}/items/${productId}`);
        return response.data;
    },

    // Clear cart
    clearCart: async (userId: number): Promise<{ message: string }> => {
        const response = await apiClient.delete(`/Cart/${userId}/clear`);
        return response.data;
    },
};

export default cartApi;
