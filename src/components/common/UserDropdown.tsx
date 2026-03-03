import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Link, useNavigate } from 'react-router-dom';
import { User, LogOut, ShoppingBag, Settings } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import './UserDropdown.css';

const UserDropdown: React.FC = () => {
    const { currentUser, isAdmin, logout } = useAuth();
    const { showNotification } = useNotification();
    const navigate = useNavigate();
    const [isOpen, setIsOpen] = useState(false);
    const [dropdownPosition, setDropdownPosition] = useState({ top: 0, right: 0 });
    const triggerRef = useRef<HTMLButtonElement>(null);
    const dropdownRef = useRef<HTMLDivElement>(null);

    // Update dropdown position when opening
    useEffect(() => {
        if (isOpen && triggerRef.current) {
            const rect = triggerRef.current.getBoundingClientRect();
            setDropdownPosition({
                top: rect.bottom + 8, // 8px gap below trigger
                right: window.innerWidth - rect.right
            });
        }
    }, [isOpen]);

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (
                dropdownRef.current &&
                !dropdownRef.current.contains(event.target as Node) &&
                triggerRef.current &&
                !triggerRef.current.contains(event.target as Node)
            ) {
                setIsOpen(false);
            }
        };

        if (isOpen) {
            document.addEventListener('mousedown', handleClickOutside);
            return () => document.removeEventListener('mousedown', handleClickOutside);
        }
    }, [isOpen]);

    const handleLogout = () => {
        logout();
        showNotification('success', 'Đã đăng xuất thành công!');
        navigate('/');
        setIsOpen(false);
    };

    if (!currentUser) return null;

    return (
        <>
            <div className="user-dropdown">
                <button
                    ref={triggerRef}
                    className="user-dropdown__trigger"
                    onClick={() => setIsOpen(!isOpen)}
                    aria-label="User menu"
                >
                    <img
                        src={currentUser.avatar || 'https://ui-avatars.com/api/?name=' + encodeURIComponent(currentUser.fullName)}
                        alt={currentUser.fullName}
                        className="user-dropdown__avatar"
                    />
                    <span className="user-dropdown__name">{currentUser.fullName}</span>
                </button>
            </div>

            {isOpen && createPortal(
                <div
                    ref={dropdownRef}
                    className="user-dropdown__menu user-dropdown__menu--portal"
                    style={{
                        position: 'fixed',
                        top: `${dropdownPosition.top}px`,
                        right: `${dropdownPosition.right}px`
                    }}
                >
                    <div className="user-dropdown__header">
                        <img
                            src={currentUser.avatar || 'https://ui-avatars.com/api/?name=' + encodeURIComponent(currentUser.fullName)}
                            alt={currentUser.fullName}
                            className="user-dropdown__avatar--large"
                        />
                        <div className="user-dropdown__info">
                            <div className="user-dropdown__full-name">{currentUser.fullName}</div>
                            <div className="user-dropdown__email">{currentUser.email}</div>
                        </div>
                    </div>

                    <div className="user-dropdown__divider"></div>

                    <Link
                        to="/profile"
                        className="user-dropdown__item"
                        onClick={() => setIsOpen(false)}
                    >
                        <User size={18} />
                        <span>Thông tin cá nhân</span>
                    </Link>

                    <Link
                        to="/my-purchases"
                        className="user-dropdown__item"
                        onClick={() => setIsOpen(false)}
                    >
                        <ShoppingBag size={18} />
                        <span>Tài khoản đã mua</span>
                    </Link>

                    {isAdmin && (
                        <>
                            <div className="user-dropdown__divider"></div>
                            <Link
                                to="/admin/dashboard"
                                className="user-dropdown__item user-dropdown__item--admin"
                                onClick={() => setIsOpen(false)}
                            >
                                <Settings size={18} />
                                <span>Quản lý trang web</span>
                            </Link>
                        </>
                    )}

                    <div className="user-dropdown__divider"></div>

                    <button
                        className="user-dropdown__item user-dropdown__item--logout"
                        onClick={handleLogout}
                    >
                        <LogOut size={18} />
                        <span>Đăng xuất</span>
                    </button>
                </div>,
                document.body
            )}
        </>
    );
};

export default UserDropdown;
