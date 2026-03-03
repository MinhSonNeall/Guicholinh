// Admin Blog Post Add page - create a new blog post
import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { ArrowLeft, Save, PlusCircle } from 'lucide-react';
import ReactQuill from 'react-quill-new';
import 'react-quill-new/dist/quill.snow.css';
import blogApi from '../api/blog-api';
import { useNotification } from '../context/NotificationContext';
import type { BlogPostStatus } from '../types';
import './AdminBlogPostAddPage.css';

const AdminBlogPostAddPage: React.FC = () => {
    const navigate = useNavigate();
    const { showNotification } = useNotification();
    const [loading, setLoading] = useState(false);

    const [formData, setFormData] = useState({
        title: '',
        content: '',
        thumbnailUrl: '',
        status: 'Draft' as BlogPostStatus,
    });

    // Rich text editor toolbar configuration
    const quillModules = useMemo(() => ({
        toolbar: [
            [{ 'header': [1, 2, 3, 4, false] }],
            [{ 'size': ['small', false, 'large', 'huge'] }],
            ['bold', 'italic', 'underline', 'strike', 'blockquote'],
            [{ 'color': [] }, { 'background': [] }],
            [{ 'align': [] }],
            [{ 'list': 'ordered' }, { 'list': 'bullet' }, { 'indent': '-1' }, { 'indent': '+1' }],
            ['link', 'image', 'video'],
            ['clean']
        ],
    }), []);

    const quillFormats = [
        'header', 'size',
        'bold', 'italic', 'underline', 'strike', 'blockquote',
        'color', 'background', 'align',
        'list', 'indent', 'link', 'image', 'video'
    ];

    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
    ) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.title.trim() || !formData.content.trim()) {
            showNotification('error', 'Vui lòng nhập tiêu đề và nội dung');
            return;
        }
        try {
            setLoading(true);
            await blogApi.adminCreatePost({
                title: formData.title,
                content: formData.content,
                thumbnailUrl: formData.thumbnailUrl || undefined,
                status: formData.status,
            });
            showNotification('success', 'Thêm bài viết thành công!');
            navigate('/admin/blog');
        } catch (error) {
            console.error('Failed to create post:', error);
            showNotification('error', 'Không thể thêm bài viết. Vui lòng thử lại.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="admin-blog-post-add-page container">
            <Helmet><title>Thêm Bài Viết Mới | Admin</title></Helmet>

            <div className="page-header">
                <div>
                    <button
                        type="button"
                        onClick={() => navigate('/admin/blog')}
                        className="btn-back"
                    >
                        <ArrowLeft size={16} /> Quay lại danh sách
                    </button>
                    <h1><PlusCircle size={32} /><span>Thêm bài viết mới</span></h1>
                    <p>Tạo bài viết blog mới cho cửa hàng</p>
                </div>
            </div>

            <form className="blog-post-form" onSubmit={handleSubmit}>
                <div className="form-grid">
                    <div className="form-group full-width">
                        <label htmlFor="title">Tiêu đề *</label>
                        <input
                            type="text"
                            id="title"
                            name="title"
                            value={formData.title}
                            onChange={handleChange}
                            placeholder="Nhập tiêu đề bài viết"
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="thumbnailUrl">Ảnh thumbnail (URL)</label>
                        <input
                            type="url"
                            id="thumbnailUrl"
                            name="thumbnailUrl"
                            value={formData.thumbnailUrl}
                            onChange={handleChange}
                            placeholder="https://example.com/image.jpg"
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="status">Trạng thái</label>
                        <select
                            id="status"
                            name="status"
                            value={formData.status}
                            onChange={handleChange}
                        >
                            <option value="Draft">Bản nháp</option>
                            <option value="Published">Xuất bản</option>
                        </select>
                    </div>

                    <div className="form-group full-width">
                        <label>Nội dung *</label>
                        <div className="editor-container">
                            <ReactQuill
                                theme="snow"
                                value={formData.content}
                                onChange={(value: string) => setFormData(prev => ({ ...prev, content: value }))}
                                modules={quillModules}
                                formats={quillFormats}
                                placeholder="Nhập nội dung bài viết..."
                                style={{ height: '350px' }}
                            />
                        </div>
                    </div>
                </div>

                <div className="form-actions">
                    <button type="button" className="btn-cancel" onClick={() => navigate('/admin/blog')}>
                        Hủy
                    </button>
                    <button type="submit" className="btn-submit" disabled={loading}>
                        <Save size={18} />
                        {loading ? 'Đang lưu...' : 'Lưu bài viết'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default AdminBlogPostAddPage;
