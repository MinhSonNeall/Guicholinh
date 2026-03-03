import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { Package, Plus, Search, Edit2, Trash2, Filter } from 'lucide-react';
import productApi from '../api/productApi';
import LoadingSpinner from '../components/common/LoadingSpinner';
import type { Product } from '../types';
import './AdminProductsPage.css';

const AdminProductsPage: React.FC = () => {
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('all');
    const [statusFilter, setStatusFilter] = useState('all');

    useEffect(() => {
        fetchProducts();
    }, []);

    const fetchProducts = async () => {
        try {
            setLoading(true);
            const data = await productApi.getAllProducts();
            setProducts(data);
        } catch (error) {
            console.error('Error fetching products:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id: number) => {
        if (window.confirm('Bạn có chắc muốn xóa sản phẩm này?')) {
            try {
                await productApi.softDeleteProduct(id);
                setProducts(products.filter(p => p.id !== id));
                alert('Đã xóa sản phẩm thành công!');
            } catch (error) {
                console.error('Error deleting product:', error);
                alert('Lỗi khi xóa sản phẩm!');
            }
        }
    };

    // Filter products
    const filteredProducts = products.filter(product => {
        const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesCategory = categoryFilter === 'all' || product.category?.name === categoryFilter;
        const matchesStatus = statusFilter === 'all' || product.status === statusFilter;
        return matchesSearch && matchesCategory && matchesStatus;
    });

    const categories = ['all', ...Array.from(new Set(products.map(p => p.category?.name).filter(Boolean)))];


    return (
        <div className="admin-products-page">
            <Helmet>
                <title>Quản lý Sản phẩm | Admin</title>
            </Helmet>

            <div className="container">
                <div className="page-header">
                    <div>
                        <h1>
                            <Package size={36} />
                            <span>Quản lý Sản phẩm</span>
                        </h1>
                        <p>Quản lý danh sách sản phẩm trong cửa hàng</p>
                    </div>
                    <Link to="/admin/product/new" className="btn-add">
                        <Plus size={20} />
                        Thêm sản phẩm
                    </Link>
                </div>

                {/* Filters */}
                <div className="filters-bar">
                    <div className="search-box">
                        <Search size={20} />
                        <input
                            type="text"
                            placeholder="Tìm kiếm sản phẩm..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>

                    <div className="filter-group">
                        <Filter size={18} />
                        <select
                            value={categoryFilter}
                            onChange={(e) => setCategoryFilter(e.target.value)}
                        >
                            {categories.map(cat => (
                                <option key={cat} value={cat}>
                                    {cat === 'all' ? 'Tất cả danh mục' : cat}
                                </option>
                            ))}
                        </select>

                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                        >
                            <option value="all">Tất cả trạng thái</option>
                            <option value="active">Đang bán</option>
                            <option value="inactive">Ngừng bán</option>
                        </select>
                    </div>
                </div>

                {/* Products Table */}
                <div className="products-table-wrapper">
                    {loading ? (
                        <LoadingSpinner message="Đang tải danh sách sản phẩm..." />
                    ) : filteredProducts.length === 0 ? (
                        <div className="empty-state">
                            <Package size={64} />
                            <h3>Không tìm thấy sản phẩm</h3>
                            <p>Thử thay đổi bộ lọc hoặc thêm sản phẩm mới</p>
                        </div>
                    ) : (
                        <table className="products-table">
                            <thead>
                                <tr>
                                    <th>Hình ảnh</th>
                                    <th>Tên sản phẩm</th>
                                    <th>Danh mục</th>
                                    <th>Giá</th>
                                    <th>Tồn kho</th>
                                    <th>Trạng thái</th>
                                    <th>Thao tác</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredProducts.map(product => (
                                    <tr key={product.id}>
                                        <td>
                                            <img
                                                src={product.imageUrl}
                                                alt={product.name}
                                                className="product-thumbnail"
                                            />
                                        </td>
                                        <td className="product-name">{product.name}</td>
                                        <td>
                                            <span className="category-badge">{product.category?.name || 'N/A'}</span>
                                        </td>
                                        <td className="product-price">
                                            {product.price.toLocaleString('vi-VN')}đ
                                        </td>
                                        <td>
                                            <span className={`stock-badge ${product.stockQuantity < 10 ? 'low-stock' : ''}`}>
                                                {product.stockQuantity}
                                            </span>
                                        </td>
                                        <td>
                                            <span className={`status-badge status-${product.status.toLowerCase()}`}>
                                                {product.status === 'Active' ? 'Đang bán' : 'Ngừng bán'}
                                            </span>
                                        </td>
                                        <td>
                                            <div className="action-buttons">
                                                <Link
                                                    to={`/admin/product/${product.id}`}
                                                    className="btn-action btn-edit"
                                                    title="Chỉnh sửa"
                                                >
                                                    <Edit2 size={16} />
                                                </Link>
                                                <button
                                                    className="btn-action btn-delete"
                                                    onClick={() => handleDelete(product.id)}
                                                    title="Xóa"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>

                {/* Summary */}
                {!loading && (
                    <div className="table-summary">
                        Hiển thị {filteredProducts.length} / {products.length} sản phẩm
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminProductsPage;
