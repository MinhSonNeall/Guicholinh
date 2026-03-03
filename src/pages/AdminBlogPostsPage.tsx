// Admin Blog Posts listing page - manage all blog posts
import React, { useState, useEffect, useCallback } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { FileText, Plus, Search, Edit2, Trash2, Filter } from 'lucide-react';
import blogApi from '../api/blog-api';
import LoadingSpinner from '../components/common/LoadingSpinner';
import type { BlogPost } from '../types';
import './AdminBlogPostsPage.css';

const PAGE_SIZE = 10;

const AdminBlogPostsPage: React.FC = () => {
    const [posts, setPosts] = useState<BlogPost[]>([]);
    const [loading, setLoading] = useState(true);
    const [totalCount, setTotalCount] = useState(0);
    const [page, setPage] = useState(1);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('');

    const fetchPosts = useCallback(async () => {
        try {
            setLoading(true);
            const data = await blogApi.adminGetPosts(page, PAGE_SIZE, statusFilter || undefined);
            setPosts(data.items);
            setTotalCount(data.totalCount);
        } catch (error) {
            console.error('Error fetching blog posts:', error);
        } finally {
            setLoading(false);
        }
    }, [page, statusFilter]);

    useEffect(() => { fetchPosts(); }, [fetchPosts]);

    const handleDelete = async (id: number) => {
        if (!window.confirm('Bạn có chắc muốn xóa bài viết này?')) return;
        try {
            await blogApi.adminDeletePost(id);
            fetchPosts();
        } catch (error) {
            console.error('Error deleting post:', error);
            alert('Lỗi khi xóa bài viết!');
        }
    };

    const handleStatusFilter = (value: string) => {
        setStatusFilter(value);
        setPage(1);
    };

    // Client-side search filter
    const filteredPosts = posts.filter(p =>
        p.title.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const totalPages = Math.ceil(totalCount / PAGE_SIZE);

    const formatDate = (dateStr: string) =>
        new Date(dateStr).toLocaleDateString('vi-VN');

    return (
        <div className="admin-blog-posts-page">
            <Helmet><title>Quản lý Blog | Admin</title></Helmet>
            <div className="container">
                <div className="page-header">
                    <div>
                        <h1><FileText size={36} /><span>Quản lý Blog</span></h1>
                        <p>Quản lý các bài viết blog của cửa hàng</p>
                    </div>
                    <Link to="/admin/blog/new" className="btn-add">
                        <Plus size={20} />Thêm bài viết
                    </Link>
                </div>

                <div className="filters-bar">
                    <div className="search-box">
                        <Search size={20} />
                        <input
                            type="text"
                            placeholder="Tìm kiếm bài viết..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <div className="filter-group">
                        <Filter size={18} />
                        <select value={statusFilter} onChange={(e) => handleStatusFilter(e.target.value)}>
                            <option value="">Tất cả</option>
                            <option value="Published">Đã xuất bản</option>
                            <option value="Draft">Bản nháp</option>
                        </select>
                    </div>
                </div>

                <div className="products-table-wrapper">
                    {loading ? (
                        <LoadingSpinner message="Đang tải danh sách bài viết..." />
                    ) : filteredPosts.length === 0 ? (
                        <div className="empty-state">
                            <FileText size={64} />
                            <h3>Không tìm thấy bài viết</h3>
                            <p>Thử thay đổi bộ lọc hoặc thêm bài viết mới</p>
                        </div>
                    ) : (
                        <table className="products-table">
                            <thead>
                                <tr>
                                    <th>Thumbnail</th>
                                    <th>Tiêu đề</th>
                                    <th>Trạng thái</th>
                                    <th>Ngày tạo</th>
                                    <th>Thao tác</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredPosts.map(post => (
                                    <tr key={post.id}>
                                        <td>
                                            {post.thumbnailUrl ? (
                                                <img src={post.thumbnailUrl} alt={post.title} className="product-thumbnail" />
                                            ) : (
                                                <div className="blog-thumbnail-placeholder"><FileText size={24} /></div>
                                            )}
                                        </td>
                                        <td className="product-name">{post.title}</td>
                                        <td>
                                            <span className={`status-badge status-${post.status.toLowerCase()}`}>
                                                {post.status === 'Published' ? 'Đã xuất bản' : 'Bản nháp'}
                                            </span>
                                        </td>
                                        <td>{formatDate(post.createdAt)}</td>
                                        <td>
                                            <div className="action-buttons">
                                                <Link to={`/admin/blog/${post.id}`} className="btn-action btn-edit" title="Chỉnh sửa">
                                                    <Edit2 size={16} />
                                                </Link>
                                                <button className="btn-action btn-delete" onClick={() => handleDelete(post.id)} title="Xóa">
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

                {!loading && totalPages > 1 && (
                    <div className="pagination-bar">
                        <button disabled={page <= 1} onClick={() => setPage(p => p - 1)} className="btn-page">
                            &laquo; Trước
                        </button>
                        <span className="page-info">Trang {page} / {totalPages}</span>
                        <button disabled={page >= totalPages} onClick={() => setPage(p => p + 1)} className="btn-page">
                            Sau &raquo;
                        </button>
                    </div>
                )}

                {!loading && (
                    <div className="table-summary">
                        Hiển thị {filteredPosts.length} / {totalCount} bài viết
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminBlogPostsPage;
