import React from 'react';
import { Link } from 'react-router-dom';
import type { Product } from '../../types';
import { ShoppingCart, Heart } from 'lucide-react';
import Button from '../ui/Button';
import Badge from '../ui/Badge';
import { useNotification } from '../../context/NotificationContext';
import { useWishlist } from '../../context/WishlistContext';
import './ProductCard.css';

interface ProductCardProps {
    product: Product;
    onAddToCart?: (product: Product) => void;
    onToggleWishlist?: (product: Product) => void;
}

const ProductCard: React.FC<ProductCardProps> = ({
    product,
    onAddToCart,
    onToggleWishlist
}) => {
    const { showNotification } = useNotification();
    const { toggleWishlist, isInWishlist } = useWishlist();
    const isWishlisted = isInWishlist(product.id);

    const formatPrice = (price: number): string => {
        return new Intl.NumberFormat('vi-VN', {
            style: 'currency',
            currency: 'VND'
        }).format(price);
    };

    const handleAddToCart = (e: React.MouseEvent) => {
        e.preventDefault();
        onAddToCart?.(product);
        showNotification('success', `Đã thêm "${product.name}" vào giỏ hàng!`);
    };

    const handleToggleWishlist = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        const wasAdded = toggleWishlist(product);
        onToggleWishlist?.(product);
        if (wasAdded) {
            showNotification('success', `Đã thêm "${product.name}" vào danh sách yêu thích!`);
        } else {
            showNotification('info', `Đã bỏ "${product.name}" khỏi danh sách yêu thích.`);
        }
    };

    return (
        <Link to={`/product/${product.id}`} className="product-card-link">
            <div className="product-card">
                {product.discountPercent && product.discountPercent > 0 && (
                    <div className="product-card__badge">
                        <Badge variant="discount">-{product.discountPercent}%</Badge>
                    </div>
                )}

                <button
                    className={`product-card__wishlist ${isWishlisted ? 'product-card__wishlist--active' : ''}`}
                    onClick={handleToggleWishlist}
                    aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
                >
                    <Heart size={20} fill={isWishlisted ? 'currentColor' : 'none'} />
                </button>

                <div className="product-card__image">
                    <img
                        src={product.imageUrl}
                        alt={product.name}
                        loading="lazy"
                    />
                </div>

                <div className="product-card__content">
                    <h3 className="product-card__title">{product.name}</h3>

                    <p className="product-card__description">
                        {product.description.length > 80
                            ? `${product.description.substring(0, 80)}...`
                            : product.description}
                    </p>

                    <div className="product-card__footer">
                        <div className="product-card__price">
                            {product.discountPercent && product.discountPercent > 0 ? (
                                <>
                                    <span className="product-card__price--original">
                                        {formatPrice(product.price)}
                                    </span>
                                    <span className="product-card__price--current">
                                        {formatPrice(product.price * (1 - product.discountPercent / 100))}
                                    </span>
                                </>
                            ) : (
                                <span className="product-card__price--current">
                                    {formatPrice(product.price)}
                                </span>
                            )}
                        </div>

                        <Button
                            variant="primary"
                            size="sm"
                            onClick={handleAddToCart}
                            className="product-card__add-btn"
                        >
                            <ShoppingCart size={16} />
                            Thêm vào giỏ
                        </Button>
                    </div>

                    {product.stockQuantity < 10 && product.stockQuantity > 0 && (
                        <div className="product-card__stock-warning">
                            Chỉ còn {product.stockQuantity} sản phẩm
                        </div>
                    )}

                    {product.stockQuantity === 0 && (
                        <div className="product-card__out-of-stock">
                            Hết hàng
                        </div>
                    )}
                </div>
            </div>
        </Link>
    );
};

export default ProductCard;
