import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import ProductGrid from '../components/products/ProductGrid';
import CategoryCard from '../components/categories/CategoryCard';
import Button from '../components/ui/Button';
import productApi from '../api/productApi';
import categoryApi from '../api/categoryApi';
import type { Category, Product } from '../types';
import { ArrowRight, Zap, Shield, Clock } from 'lucide-react';
import './HomePage.css';

const HomePage: React.FC = () => {
    const [products, setProducts] = useState<Product[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [fetchedProducts, fetchedCategories] = await Promise.all([
                    productApi.getAllProducts(),
                    categoryApi.getAllCategories(),
                ]);
                setProducts(fetchedProducts);
                setCategories(fetchedCategories);
            } catch (error) {
                console.error('Failed to fetch data:', error);
            }
        };

        fetchData();
    }, []);

    const featuredProducts = products.filter(p => p.discountPercent && p.discountPercent > 0);
    const topProducts = products.slice(0, 8);

    const handleAddToCart = (product: Product) => {
        console.log('Added to cart:', product);
        // TODO: Implement cart functionality
    };

    const handleToggleWishlist = (product: Product) => {
        console.log('Toggle wishlist:', product);
        // TODO: Implement wishlist functionality
    };

    return (
        <div className="homepage">
            {/* Hero Section */}
            <section className="hero">
                <div className="container">
                    <div className="hero__content">
                        <h1 className="hero__title">
                            Mua & Nâng Cấp Tài Khoản Premium
                            <br />
                            <span className="hero__title-highlight">GIÁ RẺ VÀ UY TÍN</span>
                        </h1>
                        <p className="hero__description">
                            Cung cấp tài khoản premium và phần mềm bản quyền chính hãng.
                            Bảo hành trọn gói, hỗ trợ 24/7, giá tốt nhất thị trường.
                        </p>
                        <div className="hero__actions">
                            <Link to="/danh-muc/1">
                                <Button variant="primary" size="lg">
                                    Khám phá ngay
                                    <ArrowRight size={20} />
                                </Button>
                            </Link>
                            <Link to="/lien-he">
                                <Button variant="outline" size="lg">
                                    Liên hệ tư vấn
                                </Button>
                            </Link>
                        </div>

                        {/* Features */}
                        <div className="hero__features">
                            <div className="hero__feature">
                                <Zap size={24} />
                                <span>Giao hàng tức thì</span>
                            </div>
                            <div className="hero__feature">
                                <Shield size={24} />
                                <span>Bảo hành trọn đời</span>
                            </div>
                            <div className="hero__feature">
                                <Clock size={24} />
                                <span>Hỗ trợ 24/7</span>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Categories */}
            <section className="section">
                <div className="container">
                    <div className="section__header">
                        <h2 className="section__title">Danh Mục Sản Phẩm</h2>
                        <p className="section__subtitle">
                            Khám phá các danh mục tài khoản premium phong phú
                        </p>
                    </div>

                    <div className="categories-grid">
                        {categories.map((category) => (
                            <CategoryCard key={category.id} category={category} />
                        ))}
                    </div>
                </div>
            </section>

            {/* Featured Products (Discounted) */}
            {featuredProducts.length > 0 && (
                <section className="section section--bg">
                    <div className="container">
                        <div className="section__header">
                            <h2 className="section__title">
                                🔥 Sản Phẩm Giảm Giá Hot
                            </h2>
                            <p className="section__subtitle">
                                Deals cực khủng, tiết kiệm đến {Math.max(...featuredProducts.map(p => p.discountPercent || 0))}%
                            </p>
                        </div>

                        <ProductGrid
                            products={featuredProducts}
                            onAddToCart={handleAddToCart}
                            onToggleWishlist={handleToggleWishlist}
                        />

                        <div className="section__cta">
                            <Link to="/danh-muc/1">
                                <Button variant="primary" size="lg">
                                    Xem tất cả
                                    <ArrowRight size={20} />
                                </Button>
                            </Link>
                        </div>
                    </div>
                </section>
            )}

            {/* Top Products */}
            <section className="section">
                <div className="container">
                    <div className="section__header">
                        <h2 className="section__title">Sản Phẩm Bán Chạy</h2>
                        <p className="section__subtitle">
                            Những tài khoản được khách hàng tin dùng nhất
                        </p>
                    </div>

                    <ProductGrid
                        products={topProducts}
                        onAddToCart={handleAddToCart}
                        onToggleWishlist={handleToggleWishlist}
                    />
                </div>
            </section>

            {/* CTA Section */}
            <section className="cta-section">
                <div className="container">
                    <div className="cta-section__content">
                        <h2 className="cta-section__title">
                            Bạn cần tư vấn về sản phẩm?
                        </h2>
                        <p className="cta-section__description">
                            Đội ngũ hỗ trợ của chúng tôi luôn sẵn sàng giúp bạn 24/7
                        </p>
                        <Link to="/lien-he">
                            <Button variant="primary" size="lg">
                                Liên hệ ngay
                            </Button>
                        </Link>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default HomePage;
