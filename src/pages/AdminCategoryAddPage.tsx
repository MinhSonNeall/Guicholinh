import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { ArrowLeft, Save, Tag } from 'lucide-react';
import Button from '../components/ui/Button';
import categoryApi from '../api/categoryApi';
import { useNotification } from '../context/NotificationContext';
import './AdminCategoryAddPage.css';

const AdminCategoryAddPage: React.FC = () => {
    const navigate = useNavigate();
    const { showNotification } = useNotification();

    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        description: '',
    });

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!formData.name.trim()) {
            showNotification('error', 'Vui lòng nhập tên danh mục');
            return;
        }

        try {
            setLoading(true);
            await categoryApi.addCategory({
                name: formData.name.trim(),
                description: formData.description.trim(),
            });
            showNotification('success', 'Thêm danh mục thành công!');
            navigate('/admin/categories');
        } catch (error) {
            console.error('Failed to add category:', error);
            showNotification('error', 'Không thể thêm danh mục. Vui lòng thử lại.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="admin-category-add-page container">
            <Helmet>
                <title>Thêm Danh mục Mới | Admin</title>
            </Helmet>

            <div className="page-header">
                <div>
                    <button
                        onClick={() => navigate('/admin/categories')}
                        className="back-btn"
                    >
                        <ArrowLeft size={16} /> Quay lại danh sách
                    </button>
                    <h1>
                        <Tag size={32} />
                        <span>Thêm Danh mục Mới</span>
                    </h1>
                    <p>Tạo danh mục mới để phân loại sản phẩm trong cửa hàng</p>
                </div>
                <div className="header-actions">
                    <Button variant="primary" onClick={handleSubmit} disabled={loading}>
                        <Save size={18} /> {loading ? 'Đang lưu...' : 'Lưu danh mục'}
                    </Button>
                </div>
            </div>

            <form className="category-add-form" onSubmit={handleSubmit}>
                <div className="form-card">
                    <div className="form-group">
                        <label htmlFor="name">Tên danh mục <span className="required">*</span></label>
                        <input
                            type="text"
                            id="name"
                            name="name"
                            value={formData.name}
                            onChange={handleInputChange}
                            placeholder="VD: Free Fire, Liên Quân Mobile..."
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="description">Mô tả</label>
                        <textarea
                            id="description"
                            name="description"
                            value={formData.description}
                            onChange={handleInputChange}
                            placeholder="Mô tả ngắn về danh mục này..."
                            rows={4}
                        />
                    </div>
                </div>

                <div className="form-actions">
                    <Button variant="outline" type="button" onClick={() => navigate('/admin/categories')}>
                        Hủy
                    </Button>
                    <Button variant="primary" type="submit" disabled={loading}>
                        <Save size={18} /> {loading ? 'Đang lưu...' : 'Lưu danh mục'}
                    </Button>
                </div>
            </form>
        </div>
    );
};

export default AdminCategoryAddPage;
