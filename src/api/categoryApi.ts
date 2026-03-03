import apiClient from './apiConfig';
import type { Category } from '../types';

const categoryApi = {
    // Get all categories
    getAllCategories: async (): Promise<Category[]> => {
        const response = await apiClient.get<Category[]>('/Category');
        return response.data;
    },

    // Get category by ID
    getCategoryById: async (id: number): Promise<Category> => {
        const response = await apiClient.get<Category>(`/Category/${id}`);
        return response.data;
    },

    // Add category (Admin only)
    addCategory: async (category: { name: string; description: string }): Promise<Category> => {
        const response = await apiClient.post<Category>('/Category/add', category);
        return response.data;
    },

    // Delete category (Admin only)
    deleteCategory: async (id: number): Promise<{ message: string }> => {
        const response = await apiClient.delete(`/Category/${id}`);
        return response.data;
    },
};

export default categoryApi;
