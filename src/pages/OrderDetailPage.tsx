import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { Package, MapPin, CreditCard, ArrowLeft, CheckCircle, MessageCircle } from 'lucide-react';
import orderApi, { type Order as ApiOrder, type OrderItem as ApiOrderItem } from '../api/orderApi';
import LoadingSpinner from '../components/common/LoadingSpinner';
import Button from '../components/ui/Button';
import './OrderDetailPage.css';

type DisplayStatus = 'pending' | 'paid' | 'processing' | 'completed' | 'cancelled';

interface DisplayOrderItem {
    productName: string;
    quantity: number;
    price: number;
}

interface DisplayOrder {
    id: number;
    createdAt: string;
    status: DisplayStatus;
    totalAmount: number;
    products: DisplayOrderItem[];
    customerName: string;
    customerPhone: string;
    customerEmail: string;
    paymentMethod: string;
}

type RawOrderItem = Partial<ApiOrderItem> & {
    unitPrice?: number;
    totalPrice?: number;
};

const normalizeStatus = (status: ApiOrder['status']): DisplayStatus => {
    switch ((status ?? '').toString().toLowerCase()) {
        case 'paid':
            return 'paid';
        case 'processing':
            return 'processing';
        case 'completed':
            return 'completed';
        case 'cancelled':
            return 'cancelled';
        default:
            return 'pending';
    }
};

const mapOrderItem = (item: RawOrderItem): DisplayOrderItem => {
    const quantity = Math.max(1, Number(item.quantity ?? 1));
    const fallbackUnitPrice = Number(item.unitPrice ?? 0);
    const totalPrice = Number(item.totalPrice ?? 0);
    const price = Number(
        item.price ?? (totalPrice > 0 ? totalPrice / quantity : fallbackUnitPrice)
    );

    return {
        productName: item.productName?.trim() || `Sản phẩm #${item.productId ?? ''}`.trim(),
        quantity,
        price: Number.isFinite(price) ? price : 0
    };
};

const toDisplayOrder = (order: ApiOrder): DisplayOrder => {
    const rawItems = ((order.products?.length ? order.products : order.items) ?? []) as RawOrderItem[];
    const products = rawItems.map(mapOrderItem);
    const totalFromItems = products.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    return {
        id: order.id,
        createdAt: order.createdAt ?? order.orderDate ?? new Date().toISOString(),
        status: normalizeStatus(order.status),
        totalAmount: Number(order.totalAmount ?? totalFromItems),
        products,
        customerName: order.customerName ?? 'Khách hàng',
        customerPhone: order.customerPhone ?? 'Chưa cập nhật',
        customerEmail: order.customerEmail ?? 'Chưa cập nhật',
        paymentMethod: order.paymentMethod ?? 'Chuyển khoản ngân hàng'
    };
};

const OrderDetailPage: React.FC = () => {
    const { orderId } = useParams<{ orderId: string }>();
    const [order, setOrder] = React.useState<DisplayOrder | null>(null);
    const [loading, setLoading] = React.useState(true);

    React.useEffect(() => {
        const fetchOrder = async () => {
            if (!orderId) return;
            try {
                const data = await orderApi.getOrderById(orderId);
                setOrder(toDisplayOrder(data));
            } catch (error) {
                console.error('Error fetching order:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchOrder();
    }, [orderId]);

    const getStatusBadge = (status: DisplayStatus) => {
        const statusMap: Record<DisplayStatus, { label: string; class: string }> = {
            pending: { label: 'Chờ thanh toán', class: 'status--pending' },
            paid: { label: 'Đã thanh toán', class: 'status--paid' },
            processing: { label: 'Đang xử lý', class: 'status--processing' },
            completed: { label: 'Hoàn thành', class: 'status--completed' },
            cancelled: { label: 'Đã hủy', class: 'status--cancelled' }
        };
        return statusMap[status];
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('vi-VN', {
            style: 'currency',
            currency: 'VND',
        }).format(amount);
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('vi-VN', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    if (loading) return <LoadingSpinner fullPage message="Đang tải chi tiết đơn hàng..." />;
    if (!order) return <div className="container"><h1>Không tìm thấy đơn hàng</h1></div>;

    const statusInfo = getStatusBadge(order.status);

    const handleChatAdmin = () => {
        const chatButton = document.querySelector('.floating-chat-button') as HTMLElement;
        if (chatButton) {
            // This is a bit hacky but works since MainLayout controls the chatbox
            // We'll need to pass the initial message through a global state or broadcast
            // For now, let's just trigger the click
            window.dispatchEvent(new CustomEvent('open-chat', {
                detail: { message: `Xin chào, tôi đã thanh toán cho đơn hàng #${order.id}. Vui lòng kiểm tra và gửi tài khoản cho tôi.` }
            }));
            chatButton.click();
        }
    };

    return (
        <div className="order-detail-page">
            <div className="container">
                {/* Header */}
                <div className="order-detail__header">
                    <Link to="/" className="back-link">
                        <ArrowLeft size={20} />
                        <span>Quay lại</span>
                    </Link>
                    <h1 className="order-detail__title">Chi tiết đơn hàng #{order.id}</h1>
                </div>

                {/* Order Info */}
                <div className="order-info-card">
                    <div className="order-info-card__row">
                        <div className="order-info-card__col">
                            <span className="label">Mã đơn hàng:</span>
                            <span className="value">#{order.id}</span>
                        </div>
                        <div className="order-info-card__col">
                            <span className="label">Ngày đặt:</span>
                            <span className="value">{formatDate(order.createdAt)}</span>
                        </div>
                        <div className="order-info-card__col">
                            <span className="label">Trạng thái:</span>
                            <span className={`status-badge ${statusInfo.class}`}>
                                {order.status === 'completed' && <CheckCircle size={16} />}
                                {statusInfo.label}
                            </span>
                        </div>
                    </div>
                </div>

                <div className="order-detail__content">
                    {/* Order Items */}
                    <div className="order-section">
                        <div className="order-section__header">
                            <Package size={20} />
                            <h2>Sản phẩm đã đặt</h2>
                        </div>
                        <div className="order-items">
                            {order.products.map((item, index) => (
                                <div key={index} className="order-item">
                                    <div className="order-item__info">
                                        <h3 className="order-item__name">{item.productName}</h3>
                                        <p className="order-item__price">{formatCurrency(item.price)}</p>
                                    </div>
                                    <div className="order-item__quantity">
                                        <span>Số lượng: {item.quantity}</span>
                                    </div>
                                    <div className="order-item__total">
                                        <span className="label">Thành tiền:</span>
                                        <span className="value">{formatCurrency(item.price * item.quantity)}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Shipping Address */}
                    <div className="order-section">
                        <div className="order-section__header">
                            <MapPin size={20} />
                            <h2>Thông tin nhận hàng</h2>
                        </div>
                        <div className="info-box">
                            <p className="info-box__item">
                                <strong>Người nhận:</strong> {order.customerName}
                            </p>
                            <p className="info-box__item">
                                <strong>Số điện thoại:</strong> {order.customerPhone}
                            </p>
                            <p className="info-box__item">
                                <strong>Email:</strong> {order.customerEmail}
                            </p>
                        </div>
                    </div>

                    {/* Payment Method */}
                    <div className="order-section">
                        <div className="order-section__header">
                            <CreditCard size={20} />
                            <h2>Phương thức thanh toán</h2>
                        </div>
                        <div className="info-box">
                            <p className="info-box__item">{order.paymentMethod}</p>
                        </div>
                    </div>
                </div>

                {/* Order Summary */}
                <div className="order-summary">
                    <h2 className="order-summary__title">Tổng kết đơn hàng</h2>
                    <div className="order-summary__row">
                        <span>Tổng giá trị sản phẩm:</span>
                        <span>{formatCurrency(order.totalAmount)}</span>
                    </div>
                    <div className="order-summary__row order-summary__total">
                        <span>Tổng cộng:</span>
                        <span>{formatCurrency(order.totalAmount)}</span>
                    </div>
                </div>

                {/* Actions */}
                <div className="order-actions">
                    <Link to="/">
                        <Button variant="outline">Tiếp tục mua hàng</Button>
                    </Link>
                    {(order.status === 'paid' || order.status === 'processing') && (
                        <Button
                            variant="primary"
                            className="btn-chat-admin"
                            onClick={handleChatAdmin}
                        >
                            <MessageCircle size={20} />
                            Chat với Admin để lấy Acc
                        </Button>
                    )}
                </div>
            </div>
        </div>
    );
};

export default OrderDetailPage;
