import apiClient from './apiConfig';
import type { Product } from '../types';

export interface WishlistItemResponse {
    id: number;
    productId: number;
    createdAt: string;
    product: Product;
}

const wishlistApi = {
    /**
     * Get all wishlist items for the current user
     */
    getWishlist: async (): Promise<WishlistItemResponse[]> => {
        const response = await apiClient.get('/Wishlist');
        return response.data;
    },

    /**
     * Add a product to wishlist
     */
    addToWishlist: async (productId: number): Promise<void> => {
        await apiClient.post(`/Wishlist/${productId}`);
    },

    /**
     * Remove a product from wishlist
     */
    removeFromWishlist: async (productId: number): Promise<void> => {
        await apiClient.delete(`/Wishlist/${productId}`);
    },

    /**
     * Clear all wishlist items
     */
    clearWishlist: async (): Promise<void> => {
        await apiClient.delete('/Wishlist');
    },

    /**
     * Check if a product is in wishlist
     */
    checkWishlist: async (productId: number): Promise<boolean> => {
        const response = await apiClient.get(`/Wishlist/check/${productId}`);
        return response.data.isInWishlist;
    }
};

export default wishlistApi;
