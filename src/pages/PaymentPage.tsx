import React, { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useParams, useNavigate } from 'react-router-dom';
import { CheckCircle, Clock, Copy, ArrowLeft, MessageSquare, ExternalLink } from 'lucide-react';
import orderApi, { type Order } from '../api/orderApi';
import paymentApi from '../api/paymentApi';
import LoadingSpinner from '../components/common/LoadingSpinner';
import './PaymentPage.css';

const PaymentPage: React.FC = () => {
    const { orderId } = useParams<{ orderId: string }>();
    const [order, setOrder] = useState<Order | null>(null);
    const [qrUrl, setQrUrl] = useState<string>('');
    const [loading, setLoading] = useState(true);
    const [confirming, setConfirming] = useState(false);
    const [timeLeft, setTimeLeft] = useState(900); // 15 minutes in seconds
    const navigate = useNavigate();

    useEffect(() => {
        const fetchOrder = async () => {
            if (!orderId) return;
            try {
                const data = await orderApi.getOrderById(orderId);
                setOrder(data);

                // Generate QR code URL
                const qr = await paymentApi.generatePaymentQR(data.totalAmount, data.id.toString());
                setQrUrl(qr);
            } catch (error) {
                console.error('Error fetching order:', error);
                navigate('/');
            } finally {
                setLoading(false);
            }
        };

        fetchOrder();
    }, [orderId, navigate]);

    useEffect(() => {
        if (timeLeft <= 0) return;
        const timer = setInterval(() => {
            setTimeLeft(prev => prev - 1);
        }, 1000);
        return () => clearInterval(timer);
    }, [timeLeft]);

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
    };

    const handleConfirmPayment = async () => {
        if (!orderId || confirming) return;
        try {
            setConfirming(true);
            await orderApi.updateOrderStatus(orderId, 'paid');
            alert('Cảm ơn bạn! Thanh toán đang được hệ thống xác nhận.');
            navigate(`/order/${orderId}`);
        } catch (error) {
            console.error('Confirmation failed:', error);
            alert('Lỗi xác nhận. Vui lòng thử lại!');
        } finally {
            setConfirming(false);
        }
    };

    const copyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text);
        alert('Đã sao chép: ' + text);
    };

    if (loading) return <LoadingSpinner fullPage message="Đang tải thông tin thanh toán..." />;
    if (!order || !qrUrl) return null;

    return (
        <div className="payment-page">
            <Helmet>
                <title>Thanh toán đơn hàng #{orderId} | Kho Tài Khoản</title>
            </Helmet>

            <div className="container container--narrow">
                <div className="payment-card">
                    <div className="payment-header">
                        <div className="status-indicator">
                            <Clock size={20} />
                            <span>Đang chờ thanh toán</span>
                        </div>
                        <h1>Quét mã VietQR để thanh toán</h1>
                        <p className="timer">Hết hạn sau: <strong>{formatTime(timeLeft)}</strong></p>
                    </div>

                    <div className="payment-body">
                        {/* QR Section */}
                        <div className="qr-section">
                            <div className="qr-container">
                                <img src={qrUrl} alt="VietQR Payment" className="qr-image" />
                                <div className="qr-overlay">
                                    <CheckCircle size={40} />
                                </div>
                            </div>
                            <div className="qr-instructions">
                                <p>Sử dụng App Ngân hàng hoặc Ví điện tử để quét mã</p>
                                <div className="bank-logos">
                                    <img src="https://img.vietqr.io/image/vcb-icon.png" alt="VCB" />
                                    <img src="https://img.vietqr.io/image/tcb-icon.png" alt="TCB" />
                                    <img src="https://img.vietqr.io/image/mbb-icon.png" alt="MB" />
                                    <span>& more</span>
                                </div>
                            </div>
                        </div>

                        {/* Info Section */}
                        <div className="info-section">
                            <div className="info-group">
                                <label>Số tiền thanh toán</label>
                                <div className="info-value info-value--amount">
                                    {order.totalAmount.toLocaleString('vi-VN')}đ
                                    <button onClick={() => copyToClipboard(order.totalAmount.toString())}>
                                        <Copy size={16} />
                                    </button>
                                </div>
                            </div>

                            <div className="info-group">
                                <label>Nội dung chuyển khoản</label>
                                <div className="info-value info-value--content">
                                    {order.id.toString()}
                                    <button onClick={() => copyToClipboard(order.id.toString())}>
                                        <Copy size={16} />
                                    </button>
                                </div>
                                <p className="warning">Quan trọng: Nhập chính xác nội dung này</p>
                            </div>

                            <div className="actions">
                                <button
                                    className="btn-primary btn-confirm"
                                    onClick={handleConfirmPayment}
                                    disabled={confirming}
                                >
                                    {confirming ? 'Đang xác nhận...' : 'Tôi đã thanh toán'}
                                </button>
                                <div className="secondary-actions">
                                    <button onClick={() => navigate('/')} className="btn-text">
                                        <ArrowLeft size={16} />
                                        Quay lại
                                    </button>
                                    <button className="btn-text">
                                        <MessageSquare size={16} />
                                        Hỗ trợ
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="payment-footer">
                    <p>Nếu gặp vấn đề trong quá trình thanh toán, vui lòng liên hệ Admin qua kênh Chat</p>
                    <div className="footer-links">
                        <button className="link-btn"><ExternalLink size={14} /> Hướng dẫn thanh toán</button>
                        <button className="link-btn"><ExternalLink size={14} /> Chính sách hoàn tiền</button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PaymentPage;
