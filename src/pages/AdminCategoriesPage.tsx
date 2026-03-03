import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { Tag, Plus, Trash2 } from 'lucide-react';
import categoryApi from '../api/categoryApi';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { useNotification } from '../context/NotificationContext';
import type { Category } from '../types';
import './AdminCategoriesPage.css';

const AdminCategoriesPage: React.FC = () => {
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(true);
    const { showNotification } = useNotification();

    useEffect(() => {
        fetchCategories();
    }, []);

    const fetchCategories = async () => {
        try {
            setLoading(true);
            const data = await categoryApi.getAllCategories();
            setCategories(data);
        } catch (error) {
            console.error('Error fetching categories:', error);
            showNotification('error', 'Không thể tải danh sách danh mục');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id: number, name: string) => {
        if (!window.confirm(`Bạn có chắc muốn xóa danh mục "${name}"?`)) return;
        try {
            await categoryApi.deleteCategory(id);
            setCategories(categories.filter(c => c.id !== id));
            showNotification('success', 'Đã xóa danh mục thành công!');
        } catch (error) {
            console.error('Error deleting category:', error);
            showNotification('error', 'Lỗi khi xóa danh mục!');
        }
    };

    return (
        <div className="admin-categories-page">
            <Helmet>
                <title>Quản lý Danh mục | Admin</title>
            </Helmet>

            <div className="container">
                <div className="page-header">
                    <div>
                        <h1>
                            <Tag size={36} />
                            <span>Quản lý Danh mục</span>
                        </h1>
                        <p>Quản lý danh mục sản phẩm trong cửa hàng</p>
                    </div>
                    <Link to="/admin/category/new" className="btn-add">
                        <Plus size={20} />
                        Thêm danh mục
                    </Link>
                </div>

                <div className="categories-table-wrapper">
                    {loading ? (
                        <LoadingSpinner message="Đang tải danh sách danh mục..." />
                    ) : categories.length === 0 ? (
                        <div className="empty-state">
                            <Tag size={64} />
                            <h3>Chưa có danh mục nào</h3>
                            <p>Bấm "Thêm danh mục" để tạo danh mục đầu tiên</p>
                        </div>
                    ) : (
                        <table className="categories-table">
                            <thead>
                                <tr>
                                    <th>#</th>
                                    <th>Tên danh mục</th>
                                    <th>Mô tả</th>
                                    <th>Số sản phẩm</th>
                                    <th>Thao tác</th>
                                </tr>
                            </thead>
                            <tbody>
                                {categories.map((category, index) => (
                                    <tr key={category.id}>
                                        <td className="row-index">{index + 1}</td>
                                        <td className="category-name">{category.name}</td>
                                        <td className="category-desc">
                                            {category.description || <span className="no-desc">—</span>}
                                        </td>
                                        <td>
                                            <span className="product-count-badge">
                                                {category.products?.length ?? 0}
                                            </span>
                                        </td>
                                        <td>
                                            <button
                                                className="btn-action btn-delete"
                                                onClick={() => handleDelete(category.id, category.name)}
                                                title="Xóa danh mục"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>

                {!loading && (
                    <div className="table-summary">
                        Tổng cộng {categories.length} danh mục
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminCategoriesPage;
