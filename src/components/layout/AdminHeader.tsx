import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Package, ShoppingCart, Users, QrCode, Home, MessageSquare, Tag, FileText } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import UserDropdown from '../common/UserDropdown';
import './AdminHeader.css';

const AdminHeader: React.FC = () => {
    const location = useLocation();
    const { isAuthenticated } = useAuth();

    const navItems = [
        { path: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { path: '/admin/qr', label: 'QR Thanh toán', icon: QrCode },
        { path: '/admin/products', label: 'Sản phẩm', icon: Package },
        { path: '/admin/orders', label: 'Đơn hàng', icon: ShoppingCart },
        { path: '/admin/categories', label: 'Danh mục', icon: Tag },
        { path: '/admin/blog', label: 'Blog', icon: FileText },
        { path: '/admin/messages', label: 'Tin nhắn', icon: MessageSquare },
        { path: '/admin/users', label: 'Người dùng', icon: Users },
    ];

    const isActive = (path: string) => location.pathname === path;

    return (
        <header className="admin-header">
            <div className="admin-header__container">
                {/* Logo */}
                <Link to="/admin/dashboard" className="admin-header__logo">
                    <LayoutDashboard size={28} />
                    <div>
                        <div className="admin-header__logo-title">KHO TÀI KHOẢN</div>
                        <div className="admin-header__logo-subtitle">Admin Panel</div>
                    </div>
                </Link>

                {/* Navigation */}
                <nav className="admin-header__nav">
                    {navItems.map((item) => {
                        const Icon = item.icon;
                        return (
                            <Link
                                key={item.path}
                                to={item.path}
                                className={`admin-header__nav-link ${isActive(item.path) ? 'admin-header__nav-link--active' : ''}`}
                            >
                                <Icon size={20} />
                                <span>{item.label}</span>
                            </Link>
                        );
                    })}
                </nav>

                {/* User Actions */}
                <div className="admin-header__actions">
                    <Link to="/" className="admin-header__home-btn" title="Về trang chủ">
                        <Home size={20} />
                        <span>Trang chủ</span>
                    </Link>
                    {isAuthenticated && <UserDropdown />}
                </div>
            </div>
        </header>
    );
};

export default AdminHeader;
