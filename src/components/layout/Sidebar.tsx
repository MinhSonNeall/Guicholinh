import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import * as Icons from 'lucide-react';
import categoryApi from '../../api/categoryApi';
import type { Category } from '../../types';
import './Sidebar.css';

const Sidebar: React.FC = () => {
    const location = useLocation();
    const [isOpen, setIsOpen] = useState(false);
    const [categoriesExpanded, setCategoriesExpanded] = useState(location.pathname.startsWith('/danh-muc'));
    const [categories, setCategories] = useState<Category[]>([]);

    const isActive = (categoryId: number) => {
        return location.pathname === `/danh-muc/${categoryId}`;
    };

    React.useEffect(() => {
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

    return (
        <>
            {/* Sidebar Trigger */}
            <div
                className="sidebar-trigger"
                onMouseEnter={() => setIsOpen(true)}
            >
                <div className="sidebar-trigger__icon">
                    <Icons.Menu size={24} />
                </div>
            </div>

            {/* Overlay */}
            {isOpen && (
                <div
                    className="sidebar-overlay"
                    onClick={() => setIsOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside
                className={`sidebar ${isOpen ? 'sidebar--open' : ''}`}
                onMouseEnter={() => setIsOpen(true)}
                onMouseLeave={() => setIsOpen(false)}
            >
                <div className="sidebar__header">
                    <h3 className="sidebar__title">Danh Mục Sản Phẩm</h3>
                </div>

                <nav className="sidebar__nav">
                    <ul className="sidebar__list">
                        <li>
                            <Link
                                to="/"
                                className={`sidebar__link ${location.pathname === '/' ? 'sidebar__link--active' : ''}`}
                                onClick={() => setIsOpen(false)}
                            >
                                <Icons.Home size={20} />
                                <span>Trang chủ</span>
                            </Link>
                        </li>
                    </ul>

                    {/* Collapsible Product Categories */}
                    <ul className="sidebar__list">
                        <li>
                            <button
                                className={`sidebar__link sidebar__dropdown-toggle ${categoriesExpanded ? 'sidebar__dropdown-toggle--open' : ''}`}
                                onClick={() => setCategoriesExpanded(prev => !prev)}
                            >
                                <Icons.Grid size={20} />
                                <span>Danh Mục Sản Phẩm</span>
                                <Icons.ChevronDown size={16} className="sidebar__dropdown-arrow" />
                            </button>
                            <ul className={`sidebar__dropdown-list ${categoriesExpanded ? 'sidebar__dropdown-list--open' : ''}`}>
                                {categories.map((category) => {
                                    const IconComponent = category.icon
                                        ? (Icons as any)[category.icon] || Icons.Package
                                        : Icons.Package;

                                    return (
                                        <li key={category.id}>
                                            <Link
                                                to={`/danh-muc/${category.id}`}
                                                className={`sidebar__link sidebar__link--nested ${isActive(category.id) ? 'sidebar__link--active' : ''}`}
                                                onClick={() => setIsOpen(false)}
                                            >
                                                <IconComponent size={18} />
                                                <span>{category.name}</span>
                                            </Link>
                                        </li>
                                    );
                                })}
                            </ul>
                        </li>
                    </ul>
                </nav>
            </aside>
        </>
    );
};

export default Sidebar;
