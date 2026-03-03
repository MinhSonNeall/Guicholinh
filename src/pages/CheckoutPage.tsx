import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useNavigate } from 'react-router-dom';
import { CreditCard, User, Mail, Phone, ShoppingCart } from 'lucide-react';
import { useCart } from '../context/CartContext';
import orderApi from '../api/orderApi';
import './CheckoutPage.css';

const CheckoutPage: React.FC = () => {
    const { cartItems, totalAmount, clearCart } = useCart();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);

    const [formData, setFormData] = useState({
        customerName: '',
        customerEmail: '',
        customerPhone: '',
    });

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (loading) return;

        try {
            setLoading(true);
            const orderData = {
                ...formData,
                products: cartItems.map(item => ({
                    productId: item.productId,
                    productName: item.productName,
                    quantity: item.quantity,
                    price: item.price
                })),
                totalAmount,
                paymentMethod: 'bank_transfer' as const,
                paymentContent: '' // To be pre-filled on payment page
            };

            console.log('Creating order with data:', orderData);
            const newOrder = await orderApi.createOrder(orderData);
            console.log('Order created successfully:', newOrder);

            // Navigate first, then clear cart
            navigate(`/payment/${newOrder.id}`);
            clearCart();
        } catch (error) {
            console.error('Checkout failed:', error);
            alert('Có lỗi xảy ra khi tạo đơn hàng. Vui lòng thử lại!');
        } finally {
            setLoading(false);
        }
    };

    // Redirect to cart if empty on initial load
    if (cartItems.length === 0 && !loading) {
        return (
            <div className="checkout-page">
                <Helmet>
                    <title>Giỏ hàng trống | Kho Tài Khoản</title>
                </Helmet>
                <div className="container">
                    <div className="empty-message">
                        <h2>Giỏ hàng của bạn đang trống</h2>
                        <p>Vui lòng thêm sản phẩm vào giỏ hàng trước khi thanh toán.</p>
                        <button onClick={() => navigate('/san-pham')} className="btn-primary">
                            Tiếp tục mua sắm
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="checkout-page">
            <Helmet>
                <title>Thanh toán | Kho Tài Khoản</title>
            </Helmet>

            <div className="container">
                <div className="checkout-header">
                    <h1>Hoàn tất đơn hàng</h1>
                    <p>Vui lòng điền thông tin để tiếp tục thanh toán</p>
                </div>

                <form className="checkout-grid" onSubmit={handleSubmit}>
                    {/* Customer Info Form */}
                    <div className="checkout-form">
                        <div className="form-card">
                            <h2><User size={20} /> Thông tin khách hàng</h2>

                            <div className="form-group">
                                <label htmlFor="customerName">Họ và tên *</label>
                                <div className="input-with-icon">
                                    <User size={18} />
                                    <input
                                        type="text"
                                        id="customerName"
                                        name="customerName"
                                        value={formData.customerName}
                                        onChange={handleInputChange}
                                        placeholder="Nguyễn Văn A"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="form-group">
                                <label htmlFor="customerEmail">Email *</label>
                                <div className="input-with-icon">
                                    <Mail size={18} />
                                    <input
                                        type="email"
                                        id="customerEmail"
                                        name="customerEmail"
                                        value={formData.customerEmail}
                                        onChange={handleInputChange}
                                        placeholder="nguyenvana@gmail.com"
                                        required
                                    />
                                </div>
                                <p className="form-hint">Tài khoản sẽ được gửi vào email này sau khi thanh toán</p>
                            </div>

                            <div className="form-group">
                                <label htmlFor="customerPhone">Số điện thoại *</label>
                                <div className="input-with-icon">
                                    <Phone size={18} />
                                    <input
                                        type="tel"
                                        id="customerPhone"
                                        name="customerPhone"
                                        value={formData.customerPhone}
                                        onChange={handleInputChange}
                                        placeholder="0912345678"
                                        required
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="form-card">
                            <h2><CreditCard size={20} /> Phương thức thanh toán</h2>
                            <div className="payment-method-option active">
                                <input type="radio" checked readOnly />
                                <div className="payment-method-info">
                                    <strong>Chuyển khoản Ngân hàng (VietQR)</strong>
                                    <p>Tự động xác nhận thanh toán sau 1-3 phút</p>
                                </div>
                                <img src="https://img.vietqr.io/image/vcb-icon.png" alt="VieQR" className="bank-icon" />
                            </div>
                        </div>
                    </div>

                    {/* Order Summary */}
                    <div className="checkout-summary">
                        <div className="summary-card">
                            <h2><ShoppingCart size={20} /> Tóm tắt đơn hàng</h2>
                            <div className="summary-items">
                                {cartItems.map(item => (
                                    <div key={item.productId} className="summary-item">
                                        <div className="summary-item__info">
                                            <strong>{item.productName}</strong>
                                            <span>x{item.quantity}</span>
                                        </div>
                                        <div className="summary-item__price">
                                            {(item.price * item.quantity).toLocaleString('vi-VN')}đ
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="summary-totals">
                                <div className="summary-row">
                                    <span>Tạm tính</span>
                                    <span>{totalAmount.toLocaleString('vi-VN')}đ</span>
                                </div>
                                <div className="summary-row">
                                    <span>Giảm giá</span>
                                    <span>0đ</span>
                                </div>
                                <div className="summary-row summary-row--total">
                                    <span>Tổng thanh toán</span>
                                    <span>{totalAmount.toLocaleString('vi-VN')}đ</span>
                                </div>
                            </div>

                            <button
                                type="submit"
                                className="btn-confirm"
                                disabled={loading}
                            >
                                {loading ? 'Đang xử lý...' : 'Xác nhận đặt hàng'}
                            </button>
                            <p className="checkout-notice">
                                Bằng cách nhấn nút, bạn đồng ý với Điều khoản dịch vụ của chúng tôi.
                            </p>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CheckoutPage;
