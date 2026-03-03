import React from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { Heart, ShoppingCart, Trash2 } from 'lucide-react';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';
import { useNotification } from '../context/NotificationContext';
import type { Product } from '../types';
import './WishlistPage.css';

const getFinalPrice = (product: Product): number => {
    if (product.discountPercent && product.discountPercent > 0) {
        return product.price * (1 - product.discountPercent / 100);
    }

    return product.price;
};

const formatPrice = (price: number): string => {
    return new Intl.NumberFormat('vi-VN', {
        style: 'currency',
        currency: 'VND'
    }).format(price);
};

const WishlistPage: React.FC = () => {
    const { wishlistItems, itemCount, removeFromWishlist, clearWishlist } = useWishlist();
    const { addToCart } = useCart();
    const { showNotification } = useNotification();

    const handleRemove = (product: Product) => {
        removeFromWishlist(product.id);
        showNotification('info', `Đã xóa "${product.name}" khỏi yêu thích.`);
    };

    const handleAddToCart = (product: Product) => {
        addToCart(
            {
                productId: product.id,
                productName: product.name,
                price: getFinalPrice(product),
                imageUrl: product.imageUrl
            },
            1
        );
        showNotification('success', `Đã thêm "${product.name}" vào giỏ hàng.`);
    };

    const handleClearWishlist = () => {
        if (wishlistItems.length === 0) {
            return;
        }

        if (window.confirm('Bạn có chắc muốn xóa toàn bộ sản phẩm yêu thích?')) {
            clearWishlist();
            showNotification('info', 'Đã xóa toàn bộ sản phẩm yêu thích.');
        }
    };

    if (itemCount === 0) {
        return (
            <div className="wishlist-page wishlist-page--empty">
                <Helmet>
                    <title>Yêu thích | Kho Tài Khoản</title>
                </Helmet>

                <div className="container">
                    <div className="wishlist-empty">
                        <Heart size={72} />
                        <h1>Danh sách yêu thích đang trống</h1>
                        <p>Hãy thêm sản phẩm bạn quan tâm để tiện theo dõi sau.</p>
                        <Link to="/san-pham" className="wishlist-primary-btn">
                            Khám phá sản phẩm
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="wishlist-page">
            <Helmet>
                <title>{`Yêu thích (${itemCount}) | Kho Tài Khoản`}</title>
            </Helmet>

            <div className="container">
                <div className="wishlist-header">
                    <div>
                        <h1>Danh sách yêu thích</h1>
                        <p>Bạn đang lưu {itemCount} sản phẩm yêu thích.</p>
                    </div>
                    <button className="wishlist-clear-btn" onClick={handleClearWishlist}>
                        <Trash2 size={18} />
                        Xóa tất cả
                    </button>
                </div>

                <div className="wishlist-grid">
                    {wishlistItems.map((product) => {
                        const finalPrice = getFinalPrice(product);

                        return (
                            <article key={product.id} className="wishlist-card">
                                <Link to={`/product/${product.id}`} className="wishlist-card__image-link">
                                    <img src={product.imageUrl} alt={product.name} className="wishlist-card__image" />
                                </Link>

                                <div className="wishlist-card__content">
                                    <Link to={`/product/${product.id}`} className="wishlist-card__name-link">
                                        <h2>{product.name}</h2>
                                    </Link>
                                    <p>{product.description}</p>

                                    <div className="wishlist-card__price-row">
                                        {product.discountPercent && product.discountPercent > 0 ? (
                                            <>
                                                <span className="wishlist-card__price--old">{formatPrice(product.price)}</span>
                                                <span className="wishlist-card__price--new">{formatPrice(finalPrice)}</span>
                                            </>
                                        ) : (
                                            <span className="wishlist-card__price--new">{formatPrice(finalPrice)}</span>
                                        )}
                                    </div>

                                    <div className="wishlist-card__actions">
                                        <button className="wishlist-secondary-btn" onClick={() => handleRemove(product)}>
                                            <Trash2 size={16} />
                                            Bỏ yêu thích
                                        </button>
                                        <button className="wishlist-primary-btn" onClick={() => handleAddToCart(product)}>
                                            <ShoppingCart size={16} />
                                            Thêm vào giỏ
                                        </button>
                                    </div>
                                </div>
                            </article>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

export default WishlistPage;
