import React from 'react';
import ProductCard from './ProductCard';
import type { Product } from '../../types';
import './ProductGrid.css';

interface ProductGridProps {
    products: Product[];
    onAddToCart?: (product: Product) => void;
    onToggleWishlist?: (product: Product) => void;
}

const ProductGrid: React.FC<ProductGridProps> = ({
    products,
    onAddToCart,
    onToggleWishlist
}) => {
    if (products.length === 0) {
        return (
            <div className="product-grid-empty">
                <p>Không có sản phẩm nào</p>
            </div>
        );
    }

    return (
        <div className="product-grid">
            {products.map((product) => (
                <ProductCard
                    key={product.id}
                    product={product}
                    onAddToCart={onAddToCart}
                    onToggleWishlist={onToggleWishlist}
                />
            ))}
        </div>
    );
};

export default ProductGrid;
