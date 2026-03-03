import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, ShoppingCart, Heart, Menu, X, User, MessageCircle } from 'lucide-react';
import * as Icons from 'lucide-react';
import UserDropdown from '../common/UserDropdown';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import categoryApi from '../../api/categoryApi';
import type { Category } from '../../types';
import './Header.css';

interface HeaderProps {
    // cartItemCount prop is now removed as we use CartContext
}

const Header: React.FC<HeaderProps> = () => {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [categories, setCategories] = useState<Category[]>([]);
    const [isVisible, setIsVisible] = useState(true);
    const [lastScrollY, setLastScrollY] = useState(0);
    const { isAuthenticated } = useAuth();
    const { itemCount } = useCart();
    const { itemCount: wishlistCount } = useWishlist();

    useEffect(() => {
        const handleScroll = () => {
            const currentScrollY = window.scrollY;

            // Show header when scrolling up, hide when scrolling down
            if (currentScrollY < lastScrollY || currentScrollY < 100) {
                setIsVisible(true);
            } else if (currentScrollY > lastScrollY && currentScrollY > 100) {
                setIsVisible(false);
                setMobileMenuOpen(false); // Close mobile menu when hiding
            }

            setLastScrollY(currentScrollY);
        };

        window.addEventListener('scroll', handleScroll, { passive: true });

        return () => {
            window.removeEventListener('scroll', handleScroll);
        };
    }, [lastScrollY]);

    useEffect(() => {
        const fetchCategories = async () => {
            try {
                setCategories(await categoryApi.getAllCategories());
            } catch (error) {
                console.error('Failed to fetch categories:', error);
                setCategories([]);
            }
        };

        void fetchCategories();
    }, []);

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        console.log('Searching for:', searchQuery);
        // TODO: Implement search functionality
    };

    return (
        <>
            <header className={`header ${isVisible ? 'header--visible' : 'header--hidden'}`}>
                {/* Top bar */}
                <div className="header__top">
                    <div className="container">
                        <div className="header__top-content">
                            <div className="header__contact">
                                <span>Hotline: 0865 890 208</span>
                            </div>
                            <div className="header__links">
                                <Link to="/gioi-thieu">Giới thiệu</Link>
                                <Link to="/huong-dan">Hướng dẫn mua</Link>
                                <Link to="/blog">Blog</Link>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Main header */}
                <div className="header__main">
                    <div className="container">
                        <div className="header__main-content">
                            {/* Mobile menu toggle */}
                            <button
                                className="header__mobile-toggle"
                                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                                aria-label="Toggle menu"
                            >
                                {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
                            </button>

                            {/* Logo */}
                            <Link to="/" className="header__logo">
                                <div className="header__logo-text">KHO TÀI KHOẢN</div>
                            </Link>

                            {/* Search bar (desktop only) */}
                            <form className="header__search" onSubmit={handleSearch}>
                                <input
                                    type="text"
                                    placeholder="Tìm kiếm sản phẩm..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="header__search-input"
                                />
                                <button type="submit" className="header__search-btn">
                                    <Search size={20} />
                                </button>
                            </form>

                            {/* Actions */}
                            <div className="header__actions">
                                <Link to="/wishlist" className="header__action-btn">
                                    <Heart size={22} />
                                    <span className="header__action-label">Yêu thích</span>
                                    {wishlistCount > 0 && (
                                        <span className="header__badge">{wishlistCount}</span>
                                    )}
                                </Link>

                                {isAuthenticated && (
                                    <Link to="/messages" className="header__action-btn">
                                        <MessageCircle size={22} />
                                        <span className="header__action-label">Chat admin</span>
                                    </Link>
                                )}

                                <Link to="/cart" className="header__action-btn">
                                    <ShoppingCart size={22} />
                                    <span className="header__action-label">Giỏ hàng</span>
                                    {itemCount > 0 && (
                                        <span className="header__badge">{itemCount}</span>
                                    )}
                                </Link>

                                {isAuthenticated ? (
                                    <UserDropdown />
                                ) : (
                                    <Link to="/login" className="header__action-btn">
                                        <User size={22} />
                                        <span className="header__action-label">Đăng nhập</span>
                                    </Link>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Desktop Navigation */}
                <nav className="header__nav header__nav--desktop">
                    <div className="container">
                        <ul className="header__nav-list">
                            <li>
                                <Link to="/" className="header__nav-link">
                                    Trang chủ
                                </Link>
                            </li>
                            <li className="header__nav-dropdown">
                                <button className="header__nav-link header__nav-dropdown-trigger">
                                    Danh Mục Sản Phẩm <Icons.ChevronDown size={16} />
                                </button>
                                <ul className="header__nav-dropdown-menu">
                                    {categories.map((category) => (
                                        <li key={category.id}>
                                            <Link
                                                to={`/danh-muc/${category.id}`}
                                                className="header__nav-dropdown-link"
                                            >
                                                {category.name}
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            </li>
                        </ul>
                    </div>
                </nav>
            </header>

            {/* Mobile overlay - Outside header to cover full screen */}
            {mobileMenuOpen && (
                <div
                    className="header__mobile-overlay"
                    onClick={() => setMobileMenuOpen(false)}
                />
            )}

            {/* Mobile Menu - Outside header to cover full screen */}
            <div className={`header__mobile-menu ${mobileMenuOpen ? 'header__mobile-menu--open' : ''}`}>
                <div className="header__mobile-menu-header">
                    <h3>Danh Mục Sản Phẩm</h3>
                </div>
                <nav className="header__mobile-nav">
                    <ul className="header__mobile-list">
                        <li>
                            <Link
                                to="/"
                                className="header__mobile-link"
                                onClick={() => setMobileMenuOpen(false)}
                            >
                                <Icons.Home size={20} />
                                <span>Trang chủ</span>
                            </Link>
                        </li>
                        {categories.map((category) => {
                            const IconComponent = category.icon
                                ? (Icons as any)[category.icon] || Icons.Package
                                : Icons.Package;

                            return (
                                <li key={category.id}>
                                    <Link
                                        to={`/danh-muc/${category.id}`}
                                        className="header__mobile-link"
                                        onClick={() => setMobileMenuOpen(false)}
                                    >
                                        <IconComponent size={20} />
                                        <span>{category.name}</span>
                                    </Link>
                                </li>
                            );
                        })}
                    </ul>
                </nav>
            </div>
        </>
    );
};

export default Header;
