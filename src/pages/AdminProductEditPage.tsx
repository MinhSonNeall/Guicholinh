import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import ReactQuill from 'react-quill-new';
import 'react-quill-new/dist/quill.snow.css'; // Import styles
import Button from '../components/ui/Button';
import productApi from '../api/productApi';
import type { Product } from '../types';
import { useNotification } from '../context/NotificationContext';
import { ArrowLeft, Save } from 'lucide-react';
import { Helmet } from 'react-helmet-async';

const AdminProductEditPage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { showNotification } = useNotification();
    const [content, setContent] = useState('');
    const [productName, setProductName] = useState('');
    const [product, setProduct] = useState<Product | null>(null);
    const [loading, setLoading] = useState(true);

    // Load product data from API
    useEffect(() => {
        const fetchProduct = async () => {
            if (!id) return;

            try {
                setLoading(true);
                const fetchedProduct = await productApi.getProductById(Number(id));
                setProduct(fetchedProduct);
                setProductName(fetchedProduct.name);
                // Load detailedDescription if exists, otherwise load normal description or empty
                setContent(fetchedProduct.detailedDescription || fetchedProduct.description || '');
            } catch (error) {
                console.error('Failed to fetch product:', error);
                showNotification('error', 'Không thể tải thông tin sản phẩm');
            } finally {
                setLoading(false);
            }
        };

        fetchProduct();
    }, [id, showNotification]);

    const handleSave = async () => {
        if (!product) return;

        try {
            // Update product with new detailed description
            const updatedProduct = {
                ...product,
                detailedDescription: content
            };

            await productApi.updateProduct(updatedProduct);
            showNotification('success', 'Đã lưu thay đổi thành công!');

            // Navigate back to product detail to see changes
            setTimeout(() => {
                navigate(`/product/${id}`);
            }, 1000);
        } catch (error) {
            console.error('Failed to update product:', error);
            showNotification('error', 'Không thể lưu thay đổi. Vui lòng thử lại.');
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
        'header',
        'bold', 'italic', 'underline', 'strike', 'blockquote',
        'list', 'bullet', 'indent',
        'link', 'image'
    ];

    if (loading) {
        return (
            <div className="container" style={{ padding: '2rem 0', textAlign: 'center' }}>
                <p>Đang tải...</p>
            </div>
        );
    }

    if (!product) {
        return (
            <div className="container" style={{ padding: '2rem 0', textAlign: 'center' }}>
                <h1>Không tìm thấy sản phẩm</h1>
                <Button variant="primary" onClick={() => navigate(-1)}>Quay lại</Button>
            </div>
        );
    }

    return (
        <div className="container" style={{ padding: '2rem 0' }}>
            <Helmet>
                <title>Admin: Chỉnh sửa {productName} | Kho Tài Khoản</title>
            </Helmet>

            <div style={{ marginBottom: '2rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <button
                        onClick={() => navigate(-1)}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                    >
                        <ArrowLeft size={20} /> Quay lại
                    </button>
                    <h1 style={{ margin: 0, fontSize: '1.5rem' }}>Chỉnh sửa mô tả: {productName}</h1>
                </div>
                <Button variant="primary" onClick={handleSave}>
                    <Save size={18} /> Lưu thay đổi
                </Button>
            </div>

            <div className="editor-container" style={{ background: 'white', borderRadius: '8px', padding: '1rem', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
                <div style={{ marginBottom: '1rem', padding: '1rem', background: '#eff6ff', borderRadius: '6px', fontSize: '0.9rem', color: '#1e40af' }}>
                    <strong>Admin Editor:</strong> Chỉnh sửa mô tả chi tiết cho sản phẩm.
                    Khi bạn nhấn "Lưu thay đổi", thông tin sẽ được cập nhật vào database.
                </div>

                <ReactQuill
                    theme="snow"
                    value={content}
                    onChange={setContent}
                    modules={modules}
                    formats={formats}
                    style={{ height: '500px', marginBottom: '3rem' }} // Extra margin for toolbar
                />
            </div>

            {/* Manual styles for Quill content to match frontend if needed, though Quill usually handles basic styles */}
        </div>
    );
};

export default AdminProductEditPage;
