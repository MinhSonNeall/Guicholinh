import type { Category, Product } from '../types';

export const extractCategoriesFromProducts = (products: Product[]): Category[] => {
    const categoryMap = new Map<number, Category>();

    products.forEach((product) => {
        if (!product.categoryId) {
            return;
        }

        if (categoryMap.has(product.categoryId)) {
            return;
        }

        categoryMap.set(product.categoryId, {
            id: product.categoryId,
            name: product.category?.name || `Danh muc ${product.categoryId}`,
            description: product.category?.description || 'Khong co mo ta'
        });
    });

    return Array.from(categoryMap.values()).sort((a, b) => a.id - b.id);
};
