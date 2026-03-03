import apiClient from './apiConfig';
import type { Product } from '../types';

const productApi = {
    // Get all products
    getAllProducts: async (): Promise<Product[]> => {
        const response = await apiClient.get<Product[]>('/Product');
        return response.data;
    },



    // Get product by ID
    getProductById: async (id: number): Promise<Product> => {
        const response = await apiClient.get<Product>(`/Product/getproduct${id}`);
        return response.data;
    },

    // Get product by SKU
    getProductBySku: async (sku: string): Promise<Product> => {
        const response = await apiClient.get<Product>(`/Product/getbysku/${sku}`);
        return response.data;
    },

    // Get products by category
    getProductsByCategory: async (categoryId: number): Promise<Product[]> => {
        const response = await apiClient.get<Product[]>(`/Product/category/${categoryId}`);
        return response.data;
    },

    // Search products by name
    searchProductsByName: async (name: string): Promise<Product[]> => {
        const response = await apiClient.get<Product[]>('/Product/searchbyname', {
            params: { name }
        });
        return response.data;
    },

    // Get products by price range
    getProductsByPriceRange: async (minPrice: number, maxPrice: number): Promise<Product[]> => {
        const response = await apiClient.get<Product[]>('/Product/price', {
            params: { minPrice, maxPrice }
        });
        return response.data;
    },

    // Add product (Admin only) - backend expects multipart/form-data
    addProduct: async (
        product: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>,
        imageFile?: File
    ): Promise<{ message: string }> => {
        const formData = new FormData();
        formData.append('SKU', product.sku);
        formData.append('Name', product.name);
        formData.append('Description', product.description ?? '');
        formData.append('Price', String(product.price));
        formData.append('ImageUrl', product.imageUrl ?? '');
        formData.append('StockQuantity', String(product.stockQuantity));
        formData.append('CategoryId', String(product.categoryId));
        formData.append('Status', product.status);
        if (product.discountPercent !== undefined) {
            formData.append('DiscountPercent', String(product.discountPercent));
        }
        if (product.detailedDescription) {
            formData.append('DetailedDescription', product.detailedDescription);
        }
        if (imageFile) {
            formData.append('ImageFile', imageFile);
        }
        const response = await apiClient.post('/Product/add', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
        return response.data;
    },

    // Update product (Admin only)
    updateProduct: async (product: Product): Promise<{ message: string }> => {
        const response = await apiClient.put('/Product/updateproduct', product);
        return response.data;
    },

    // Soft delete product (Admin only)
    softDeleteProduct: async (id: number): Promise<{ message: string }> => {
        const response = await apiClient.delete(`/Product/softdelete/${id}`);
        return response.data;
    },

    // Set product out of stock (Admin only)
    setOutOfStock: async (id: number): Promise<{ message: string }> => {
        const response = await apiClient.put(`/Product/setoutofstock/${id}`);
        return response.data;
    },

    // Reactivate product (Admin only)
    reactivateProduct: async (id: number): Promise<{ message: string }> => {
        const response = await apiClient.put(`/Product/reactive/${id}`);
        return response.data;
    },
};

export default productApi;
