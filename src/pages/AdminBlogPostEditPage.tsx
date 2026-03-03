// Admin Blog Post Edit page - edit existing post and moderate comments
import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { ArrowLeft, Save, Edit } from 'lucide-react';
import ReactQuill from 'react-quill-new';
import 'react-quill-new/dist/quill.snow.css';
import blogApi from '../api/blog-api';
import { useNotification } from '../context/NotificationContext';
import AdminCommentModeration from '../components/blog/AdminCommentModeration';
import type { BlogPostStatus } from '../types';
import './AdminBlogPostEditPage.css';

const AdminBlogPostEditPage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { showNotification } = useNotification();

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [postId, setPostId] = useState<number | null>(null);

    const [formData, setFormData] = useState({
        title: '',
        content: '',
        thumbnailUrl: '',
        status: 'Draft' as BlogPostStatus,
    });

    useEffect(() => {
        if (!id) return;
        const numId = parseInt(id, 10);
        setPostId(numId);

        const fetchPost = async () => {
            try {
                setLoading(true);
                const post = await blogApi.adminGetPostById(numId);
                setFormData({
                    title: post.title,
                    content: post.content,
                    thumbnailUrl: post.thumbnailUrl ?? '',
                    status: post.status,
                });
            } catch (error) {
                console.error('Error fetching post:', error);
                showNotification('error', 'Không thể tải bài viết');
                navigate('/admin/blog');
            } finally {
                setLoading(false);
            }
        };

        fetchPost();
    }, [id, navigate, showNotification]);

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
        if (!postId) return;
        if (!formData.title.trim() || !formData.content.trim()) {
            showNotification('error', 'Vui lòng nhập tiêu đề và nội dung');
            return;
        }
        try {
            setSaving(true);
            await blogApi.adminUpdatePost(postId, {
                title: formData.title,
                content: formData.content,
                thumbnailUrl: formData.thumbnailUrl || undefined,
                status: formData.status,
            });
            showNotification('success', 'Cập nhật bài viết thành công!');
            navigate('/admin/blog');
        } catch (error) {
            console.error('Failed to update post:', error);
            showNotification('error', 'Không thể cập nhật bài viết. Vui lòng thử lại.');
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="admin-blog-post-edit-page container">
                <p className="loading-msg">Đang tải bài viết...</p>
            </div>
        );
    }

    return (
        <div className="admin-blog-post-edit-page container">
            <Helmet><title>Chỉnh Sửa Bài Viết | Admin</title></Helmet>

            <div className="page-header">
                <div>
                    <button type="button" onClick={() => navigate('/admin/blog')} className="btn-back">
                        <ArrowLeft size={16} /> Quay lại danh sách
                    </button>
                    <h1><Edit size={32} /><span>Chỉnh sửa bài viết</span></h1>
                    <p>Cập nhật nội dung và trạng thái bài viết</p>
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
                        <select id="status" name="status" value={formData.status} onChange={handleChange}>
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
                    <button type="submit" className="btn-submit" disabled={saving}>
                        <Save size={18} />
                        {saving ? 'Đang lưu...' : 'Cập nhật bài viết'}
                    </button>
                </div>
            </form>

            {postId && <AdminCommentModeration postId={postId} />}
        </div>
    );
};

export default AdminBlogPostEditPage;
