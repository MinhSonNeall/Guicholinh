import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import ProductGrid from '../components/products/ProductGrid';
import productApi from '../api/productApi';
import categoryApi from '../api/categoryApi';
import type { Product } from '../types';
import './ProductListPage.css';

const ProductListPage: React.FC = () => {
    const { categoryId } = useParams<{ categoryId: string }>();
    const [products, setProducts] = useState<Product[]>([]);
    const [categoryName, setCategoryName] = useState<string>('');
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                setError(null);

                let fetchedProducts: Product[];
                if (categoryId) {
                    const catId = parseInt(categoryId);
                    const [prods, cat] = await Promise.all([
                        productApi.getProductsByCategory(catId),
                        categoryApi.getCategoryById(catId),
                    ]);
                    fetchedProducts = prods;
                    setCategoryName(cat.name);
                } else {
                    fetchedProducts = await productApi.getAllProducts();
                    setCategoryName('');
                }

                setProducts(fetchedProducts);
            } catch (err) {
                console.error('Failed to fetch products:', err);
                setError('Không thể tải danh sách sản phẩm. Vui lòng thử lại sau.');
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [categoryId]);

    const handleAddToCart = (product: Product) => {
        console.log('Added to cart:', product);
        // TODO: Implement cart functionality with cartApi
    };

    const handleToggleWishlist = (product: Product) => {
        console.log('Toggle wishlist:', product);
        // TODO: Implement wishlist functionality
    };

    if (loading) {
        return (
            <div className="product-list-page">
                <div className="container">
                    <div className="loading">Đang tải sản phẩm...</div>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="product-list-page">
                <div className="container">
                    <div className="error">{error}</div>
                </div>
            </div>
        );
    }

    return (
        <div className="product-list-page">
            <div className="container">
                <div className="product-list-page__header">
                    <h1 className="product-list-page__title">
                        {categoryName || 'Tất Cả Sản Phẩm'}
                    </h1>
                    <p className="product-list-page__count">
                        {products.length} sản phẩm
                    </p>
                </div>

                <ProductGrid
                    products={products}
                    onAddToCart={handleAddToCart}
                    onToggleWishlist={handleToggleWishlist}
                />
            </div>
        </div>
    );
};

export default ProductListPage;
