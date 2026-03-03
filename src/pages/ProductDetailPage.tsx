import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ShoppingCart, Heart, Star, ChevronLeft, ChevronRight, Package, Shield, Truck } from 'lucide-react';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import ProductGrid from '../components/products/ProductGrid';
import productApi from '../api/productApi';
import type { Product } from '../types';
import { useNotification } from '../context/NotificationContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import './ProductDetailPage.css';

import { Helmet } from 'react-helmet-async';

interface Review {
    id: number;
    userName: string;
    rating: number;
    date: string;
    comment: string;
    helpful: number;
}

const reviews: Review[] = [];

const ProductDetailPage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { showNotification } = useNotification();
    const [quantity, setQuantity] = useState(1);
    const [currentImageIndex, setCurrentImageIndex] = useState(0);
    const [product, setProduct] = useState<Product | null>(null);
    const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchProduct = async () => {
            if (!id) return;

            try {
                setLoading(true);
                setError(null);

                // Fetch product by ID
                const fetchedProduct = await productApi.getProductById(Number(id));
                setProduct(fetchedProduct);

                // Fetch related products (same category)
                if (fetchedProduct.categoryId) {
                    const categoryProducts = await productApi.getProductsByCategory(fetchedProduct.categoryId);
                    setRelatedProducts(categoryProducts.filter(p => p.id !== fetchedProduct.id).slice(0, 4));
                }
            } catch (err) {
                console.error('Failed to fetch product:', err);
                setError('Không thể tải sản phẩm. Vui lòng thử lại sau.');
            } finally {
                setLoading(false);
            }
        };

        fetchProduct();
    }, [id]);

    const formatPrice = (price: number): string => {
        return new Intl.NumberFormat('vi-VN', {
            style: 'currency',
            currency: 'VND'
        }).format(price);
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('vi-VN', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
        });
    };

    const calculateDiscount = () => {
        if (!product) return 0;
        if (product.discountPercent && product.discountPercent > 0) {
            return product.price * (1 - product.discountPercent / 100);
        }
        return product.price;
    };

    const { addToCart } = useCart();
    const { toggleWishlist, isInWishlist } = useWishlist();
    const isWishlisted = product ? isInWishlist(product.id) : false;

    const handleAddToCart = () => {
        if (!product) return;

        // Add to cart with specific quantity
        addToCart({
            productId: product.id,
            productName: product.name,
            price: calculateDiscount(),
            imageUrl: product.imageUrl
        }, quantity);

        showNotification('success', `Đã thêm ${quantity} "${product.name}" vào giỏ hàng!`);
    };

    const handleToggleWishlist = () => {
        if (!product) return;
        const wasAdded = toggleWishlist(product);
        if (wasAdded) {
            showNotification('success', `Đã thêm "${product.name}" vào danh sách yêu thích!`);
        } else {
            showNotification('info', `Đã bỏ "${product.name}" khỏi danh sách yêu thích.`);
        }
    };

    const handleQuantityChange = (delta: number) => {
        if (!product) return;
        const newQuantity = quantity + delta;
        if (newQuantity >= 1 && newQuantity <= product.stockQuantity) {
            setQuantity(newQuantity);
        }
    };

    const productImages = product ? [
        product.imageUrl,
        product.imageUrl,
        product.imageUrl
    ] : [];

    const handlePrevImage = () => {
        setCurrentImageIndex((prev) =>
            prev === 0 ? productImages.length - 1 : prev - 1
        );
    };

    const handleNextImage = () => {
        setCurrentImageIndex((prev) =>
            prev === productImages.length - 1 ? 0 : prev + 1
        );
    };

    const renderStars = (rating: number) => {
        return (
            <div className="stars">
                {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                        key={star}
                        size={16}
                        className={star <= rating ? 'star--filled' : 'star--empty'}
                        fill={star <= rating ? 'currentColor' : 'none'}
                    />
                ))}
            </div>
        );
    };

    const averageRating = reviews.length > 0
        ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length
        : 0;

    if (loading) {
        return (
            <div className="product-detail-page">
                <div className="container">
                    <div className="loading">Đang tải sản phẩm...</div>
                </div>
            </div>
        );
    }

    if (error || !product) {
        return (
            <div className="container" style={{ padding: '4rem 0', textAlign: 'center' }}>
                <h1>{error || 'Không tìm thấy sản phẩm'}</h1>
                <Link to="/">
                    <Button variant="primary">Về trang chủ</Button>
                </Link>
            </div>
        );
    }

    return (
        <div className="product-detail-page">
            <Helmet>
                <title>{product.name} | Kho Tài Khoản</title>
                <meta name="description" content={product.description} />
                <meta property="og:title" content={product.name} />
                <meta property="og:description" content={product.description} />
                <meta property="og:image" content={product.imageUrl} />
                <meta property="og:type" content="product" />
                <meta property="product:price:amount" content={calculateDiscount().toString()} />
                <meta property="product:price:currency" content="VND" />
            </Helmet>
            <div className="container">
                {/* Breadcrumb */}
                <div className="breadcrumb">
                    <Link to="/" className="breadcrumb__link">Trang chủ</Link>
                    <span className="breadcrumb__separator">/</span>
                    <Link to="/san-pham" className="breadcrumb__link">Sản phẩm</Link>
                    <span className="breadcrumb__separator">/</span>
                    <span className="breadcrumb__current">{product.name}</span>
                </div>

                {/* Back button */}
                <button onClick={() => navigate(-1)} className="back-button">
                    <ArrowLeft size={20} />
                    <span>Quay lại</span>
                </button>

                {/* Product Main Section */}
                <div className="product-main">
                    {/* Image Gallery */}
                    <div className="product-gallery">
                        <div className="product-gallery__main">
                            {product.discountPercent && product.discountPercent > 0 && (
                                <div className="product-gallery__badge">
                                    <Badge variant="discount">-{product.discountPercent}%</Badge>
                                </div>
                            )}
                            <img
                                src={productImages[currentImageIndex]}
                                alt={product.name}
                                className="product-gallery__image"
                            />
                            {productImages.length > 1 && (
                                <>
                                    <button
                                        className="product-gallery__nav product-gallery__nav--prev"
                                        onClick={handlePrevImage}
                                        aria-label="Previous image"
                                    >
                                        <ChevronLeft size={24} />
                                    </button>
                                    <button
                                        className="product-gallery__nav product-gallery__nav--next"
                                        onClick={handleNextImage}
                                        aria-label="Next image"
                                    >
                                        <ChevronRight size={24} />
                                    </button>
                                </>
                            )}
                        </div>

                        {/* Thumbnails */}
                        {productImages.length > 1 && (
                            <div className="product-gallery__thumbnails">
                                {productImages.map((img, index) => (
                                    <button
                                        key={index}
                                        className={`product-gallery__thumbnail ${index === currentImageIndex ? 'product-gallery__thumbnail--active' : ''
                                            }`}
                                        onClick={() => setCurrentImageIndex(index)}
                                    >
                                        <img src={img} alt={`${product.name} ${index + 1}`} />
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Product Info */}
                    <div className="product-info">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                            <h1 className="product-info__title">{product.name}</h1>
</div>

                        <div className="product-info__meta">
                            <div className="product-info__rating">
                                {renderStars(Math.round(averageRating))}
                                <span className="product-info__rating-text">
                                    {averageRating.toFixed(1)} ({reviews.length} đánh giá)
                                </span>
                            </div>
                            <div className="product-info__sku">
                                SKU: <strong>{product.sku}</strong>
                            </div>
                        </div>

                        <div className="product-info__price">
                            {product.discountPercent && product.discountPercent > 0 ? (
                                <>
                                    <span className="product-info__price--original">
                                        {formatPrice(product.price)}
                                    </span>
                                    <span className="product-info__price--current">
                                        {formatPrice(calculateDiscount())}
                                    </span>
                                    <span className="product-info__save">
                                        Tiết kiệm {formatPrice(product.price - calculateDiscount())}
                                    </span>
                                </>
                            ) : (
                                <span className="product-info__price--current">
                                    {formatPrice(product.price)}
                                </span>
                            )}
                        </div>

                        <div className="product-info__stock">
                            {product.stockQuantity > 0 ? (
                                <>
                                    <span className="stock-badge stock-badge--in-stock">Còn hàng</span>
                                    <span className="stock-quantity">
                                        {product.stockQuantity < 20 && `Chỉ còn ${product.stockQuantity} sản phẩm`}
                                    </span>
                                </>
                            ) : (
                                <span className="stock-badge stock-badge--out-of-stock">Hết hàng</span>
                            )}
                        </div>

                        <div className="product-info__description">
                            <p>{product.description}</p>
                        </div>

                        {/* Features */}
                        <div className="product-features">
                            <div className="product-features__item">
                                <Package size={20} />
                                <span>Giao hàng tức thì</span>
                            </div>
                            <div className="product-features__item">
                                <Shield size={20} />
                                <span>Bảo hành chính hãng</span>
                            </div>
                            <div className="product-features__item">
                                <Truck size={20} />
                                <span>Hỗ trợ 24/7</span>
                            </div>
                        </div>

                        {/* Quantity Selector */}
                        {product.stockQuantity > 0 && (
                            <div className="product-actions">
                                <div className="quantity-selector">
                                    <label>Số lượng:</label>
                                    <div className="quantity-selector__controls">
                                        <button
                                            onClick={() => handleQuantityChange(-1)}
                                            disabled={quantity <= 1}
                                        >
                                            -
                                        </button>
                                        <input
                                            type="number"
                                            value={quantity}
                                            readOnly
                                        />
                                        <button
                                            onClick={() => handleQuantityChange(1)}
                                            disabled={quantity >= product.stockQuantity}
                                        >
                                            +
                                        </button>
                                    </div>
                                </div>

                                <div className="product-actions__buttons">
                                    <Button
                                        variant="primary"
                                        size="lg"
                                        onClick={handleAddToCart}
                                        className="add-to-cart-btn"
                                    >
                                        <ShoppingCart size={20} />
                                        Thêm vào giỏ hàng
                                    </Button>
                                    <button
                                        className={`wishlist-btn ${isWishlisted ? 'wishlist-btn--active' : ''}`}
                                        onClick={handleToggleWishlist}
                                        aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
                                    >
                                        <Heart size={24} fill={isWishlisted ? 'currentColor' : 'none'} />
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Description Section */}
                <div className="product-section">
                    <h2 className="product-section__title">Mô tả chi tiết</h2>
                    <div className="product-section__content">
                        {product.detailedDescription ? (
                            <div
                                className="html-description"
                                dangerouslySetInnerHTML={{ __html: product.detailedDescription }}
                            />
                        ) : (
                            <>
                                <p>{product.description}</p>
                                <br />
                                <p>
                                    Sản phẩm này được cung cấp bởi đội ngũ chuyên nghiệp của chúng tôi,
                                    đảm bảo chất lượng cao nhất và hỗ trợ tận tình cho khách hàng.
                                    Chúng tôi cam kết mang đến trải nghiệm tốt nhất với giá cả hợp lý.
                                </p>
                                <br />
                                <h3>Đặc điểm nổi bật:</h3>
                                <ul>
                                    <li>✓ Tài khoản chính hãng, chất lượng cao</li>
                                    <li>✓ Bảo hành đầy đủ theo cam kết</li>
                                    <li>✓ Hỗ trợ khách hàng 24/7</li>
                                    <li>✓ Giao hàng nhanh chóng, tức thì</li>
                                    <li>✓ Giá cả cạnh tranh nhất thị trường</li>
                                </ul>
                            </>
                        )}
                    </div>
                </div>

                {/* Reviews Section */}
                <div className="product-section">
                    <h2 className="product-section__title">
                        Đánh giá từ khách hàng ({reviews.length})
                    </h2>
                    <div className="reviews-summary">
                        <div className="reviews-summary__rating">
                            <div className="reviews-summary__number">{averageRating.toFixed(1)}</div>
                            {renderStars(Math.round(averageRating))}
                            <div className="reviews-summary__count">{reviews.length} đánh giá</div>
                        </div>
                    </div>

                    <div className="reviews-list">
                        {reviews.map((review) => (
                            <div key={review.id} className="review-card">
                                <div className="review-card__header">
                                    <div className="review-card__user">
                                        <div className="review-card__avatar">
                                            {review.userName.charAt(0)}
                                        </div>
                                        <div>
                                            <div className="review-card__name">{review.userName}</div>
                                            <div className="review-card__date">{formatDate(review.date)}</div>
                                        </div>
                                    </div>
                                    {renderStars(review.rating)}
                                </div>
                                <p className="review-card__comment">{review.comment}</p>
                                <div className="review-card__helpful">
                                    👍 {review.helpful} người thấy hữu ích
                                </div>
                            </div>
                        ))}
                        {reviews.length === 0 && (
                            <div className="review-card">
                                <p className="review-card__comment">Chưa có đánh giá nào cho sản phẩm này.</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Related Products */}
                {relatedProducts.length > 0 && (
                    <div className="product-section">
                        <h2 className="product-section__title">Sản phẩm liên quan</h2>
                        <ProductGrid
                            products={relatedProducts}
                            onAddToCart={(p) => showNotification('success', `Đã thêm "${p.name}" vào giỏ hàng!`)}
                        />
                    </div>
                )}
            </div>
        </div>
    );
};

export default ProductDetailPage;




