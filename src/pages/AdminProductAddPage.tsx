import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { ArrowLeft, Save, PlusCircle } from 'lucide-react';
import ReactQuill from 'react-quill-new';
import 'react-quill-new/dist/quill.snow.css';

import Button from '../components/ui/Button';
import productApi from '../api/productApi';
import categoryApi from '../api/categoryApi';
import { useNotification } from '../context/NotificationContext';
import type { Category, ProductStatus } from '../types';
import './AdminProductAddPage.css';

const AdminProductAddPage: React.FC = () => {
    const navigate = useNavigate();
    const { showNotification } = useNotification();

    const [loading, setLoading] = useState(false);
    const [categories, setCategories] = useState<Category[]>([]);
    const [imageFile, setImageFile] = useState<File | null>(null);

    const [formData, setFormData] = useState({
        sku: '',
        name: '',
        description: '',
        price: '',
        imageUrl: '',
        stockQuantity: '',
        categoryId: '',
        status: 'Active' as ProductStatus,
        discountPercent: '',
    });
    const [detailedDescription, setDetailedDescription] = useState('');

    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const data = await categoryApi.getAllCategories();
                setCategories(data);

                if (data.length > 0) {
                    setFormData(prev => ({ ...prev, categoryId: data[0].id.toString() }));
                }
            } catch (error) {
                console.error('Failed to load categories:', error);
                showNotification('error', 'Không thể tải danh sách danh mục');
            }
        };

        fetchCategories();
    }, [showNotification]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        // Basic validation
        if (!formData.name || !formData.sku || !formData.price || !formData.categoryId || !formData.stockQuantity) {
            showNotification('error', 'Vui lòng điền đầy đủ các trường bắt buộc');
            return;
        }
        if (!imageFile && !formData.imageUrl) {
            showNotification('error', 'Vui lòng tải lên hình ảnh hoặc nhập URL hình ảnh');
            return;
        }

        try {
            setLoading(true);

            const newProduct = {
                sku: formData.sku,
                name: formData.name,
                description: formData.description,
                price: parseFloat(formData.price) || 0,
                imageUrl: formData.imageUrl,
                stockQuantity: parseInt(formData.stockQuantity, 10) || 0,
                categoryId: parseInt(formData.categoryId, 10),
                status: formData.status,
                discountPercent: formData.discountPercent ? parseInt(formData.discountPercent, 10) : undefined,
                detailedDescription: detailedDescription
            };

            await productApi.addProduct(newProduct, imageFile ?? undefined);

            showNotification('success', 'Thêm sản phẩm thành công!');
            navigate('/admin/products');
        } catch (error: unknown) {
            const axiosError = error as { response?: { data?: unknown } };
            console.error('Failed to create product:', axiosError?.response?.data ?? error);
            showNotification('error', 'Không thể thêm sản phẩm. Vui lòng thử lại.');
        } finally {
            setLoading(false);
        }
    };

    const modules = {
        toolbar: [
            [{ 'header': [1, 2, 3, false] }],
            ['bold', 'italic', 'underline', 'strike', 'blockquote'],
            [{ 'list': 'ordered' }, { 'list': 'bullet' }, { 'indent': '-1' }, { 'indent': '+1' }],
            ['link', 'image'],
            ['clean']
        ],
    };

    const formats = [
        'header', 'bold', 'italic', 'underline', 'strike', 'blockquote',
        'list', 'indent', 'link', 'image'
    ];

    return (
        <div className="admin-product-add-page container">
            <Helmet>
                <title>Thêm Sản phẩm Mới | Admin</title>
            </Helmet>

            <div className="page-header">
                <div>
                    <button
                        onClick={() => navigate('/admin/products')}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#6b7280', marginBottom: '0.5rem', padding: 0 }}
                    >
                        <ArrowLeft size={16} /> Quay lại danh sách
                    </button>
                    <h1>
                        <PlusCircle size={32} />
                        <span>Thêm Sản phẩm Mới</span>
                    </h1>
                    <p>Nhập thông tin chi tiết để tạo sản phẩm mới trên hệ thống</p>
                </div>
                <div className="header-actions">
                    <Button variant="primary" onClick={handleSubmit} disabled={loading}>
                        <Save size={18} /> {loading ? 'Đang lưu...' : 'Lưu sản phẩm'}
                    </Button>
                </div>
            </div>

            <form className="admin-product-add-form" onSubmit={handleSubmit}>
                <div className="form-grid">
                    {/* Basic Info */}
                    <div className="form-group">
                        <label htmlFor="name">Tên sản phẩm *</label>
                        <input
                            type="text"
                            id="name"
                            name="name"
                            value={formData.name}
                            onChange={handleInputChange}
                            placeholder="Nhập tên sản phẩm"
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="sku">Mã sản phẩm (SKU) *</label>
                        <input
                            type="text"
                            id="sku"
                            name="sku"
                            value={formData.sku}
                            onChange={handleInputChange}
                            placeholder="VD: ACC-FF-001"
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="categoryId">Danh mục *</label>
                        <select
                            id="categoryId"
                            name="categoryId"
                            value={formData.categoryId}
                            onChange={handleInputChange}
                            required
                        >
                            <option value="" disabled>--- Chọn danh mục ---</option>
                            {categories.map(cat => (
                                <option key={cat.id} value={cat.id}>{cat.name}</option>
                            ))}
                        </select>
                    </div>

                    <div className="form-group">
                        <label htmlFor="status">Trạng thái</label>
                        <select
                            id="status"
                            name="status"
                            value={formData.status}
                            onChange={handleInputChange}
                        >
                            <option value="Active">Đang bán</option>
                            <option value="Inactive">Ngừng bán</option>
                            <option value="OutOfStock">Hết hàng</option>
                        </select>
                    </div>

                    {/* Pricing & Inventory */}
                    <div className="form-group">
                        <label htmlFor="price">Giá bán (VNĐ) *</label>
                        <input
                            type="number"
                            id="price"
                            name="price"
                            value={formData.price}
                            onChange={handleInputChange}
                            placeholder="0"
                            min="0"
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="discountPercent">Giảm giá (%)</label>
                        <input
                            type="number"
                            id="discountPercent"
                            name="discountPercent"
                            value={formData.discountPercent}
                            onChange={handleInputChange}
                            placeholder="0 - 100"
                            min="0"
                            max="100"
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="stockQuantity">Số lượng tồn kho *</label>
                        <input
                            type="number"
                            id="stockQuantity"
                            name="stockQuantity"
                            value={formData.stockQuantity}
                            onChange={handleInputChange}
                            placeholder="0"
                            min="0"
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="imageFile">Tải lên hình ảnh</label>
                        <input
                            type="file"
                            id="imageFile"
                            accept="image/*"
                            onChange={(e) => setImageFile(e.target.files?.[0] ?? null)}
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="imageUrl">Hoặc URL Hình ảnh</label>
                        <input
                            type="url"
                            id="imageUrl"
                            name="imageUrl"
                            value={formData.imageUrl}
                            onChange={handleInputChange}
                            placeholder="https://example.com/image.jpg"
                            disabled={!!imageFile}
                        />
                    </div>

                    {/* Descriptions */}
                    <div className="form-group full-width">
                        <label htmlFor="description">Mô tả ngắn</label>
                        <textarea
                            id="description"
                            name="description"
                            value={formData.description}
                            onChange={handleInputChange}
                            placeholder="Mô tả ngắn gọn về sản phẩm..."
                            rows={3}
                        />
                    </div>

                    <div className="form-group full-width">
                        <label>Mô tả chi tiết (HTML)</label>
                        <div className="editor-container" style={{ height: '350px', marginBottom: '3rem' }}>
                            <ReactQuill
                                theme="snow"
                                value={detailedDescription}
                                onChange={setDetailedDescription}
                                modules={modules}
                                formats={formats}
                                style={{ height: '300px' }}
                            />
                        </div>
                    </div>
                </div>

                <div className="form-actions">
                    <Button variant="outline" type="button" onClick={() => navigate('/admin/products')}>
                        Hủy
                    </Button>
                    <Button variant="primary" type="submit" disabled={loading}>
                        <Save size={18} /> {loading ? 'Đang lưu...' : 'Lưu sản phẩm'}
                    </Button>
                </div>
            </form>
        </div>
    );
};

export default AdminProductAddPage;
