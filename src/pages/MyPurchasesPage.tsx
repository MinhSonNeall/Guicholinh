import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Package, Clock, CheckCircle } from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import Badge from '../components/ui/Badge';
import orderApi, { type Order } from '../api/orderApi';
import { useAuth } from '../context/AuthContext';
import './MyPurchasesPage.css';

const MyPurchasesPage: React.FC = () => {
    const { currentUser } = useAuth();
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchOrders = async () => {
            if (!currentUser) {
                setOrders([]);
                setLoading(false);
                return;
            }

            try {
                setLoading(true);
                const data = await orderApi.getUserOrders(currentUser.id);
                setOrders(data);
            } catch (error) {
                console.error('Failed to fetch user orders:', error);
                setOrders([]);
            } finally {
                setLoading(false);
            }
        };

        void fetchOrders();
    }, [currentUser?.id]);

    const sortedOrders = useMemo(() => {
        return [...orders].sort((a, b) => {
            const ta = new Date(a.orderDate || a.createdAt || 0).getTime();
            const tb = new Date(b.orderDate || b.createdAt || 0).getTime();
            return tb - ta;
        });
    }, [orders]);

    const formatPrice = (price: number): string => {
        return new Intl.NumberFormat('vi-VN', {
            style: 'currency',
            currency: 'VND'
        }).format(price);
    };

    const formatDate = (dateString?: string) => {
        if (!dateString) {
            return '-';
        }

        const date = new Date(dateString);
        return date.toLocaleDateString('vi-VN', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const normalizeStatus = (status?: string): string => {
        return (status || '').toLowerCase();
    };

    const getStatusBadge = (status?: string) => {
        switch (normalizeStatus(status)) {
            case 'completed':
                return <Badge variant="success">Hoan thanh</Badge>;
            case 'processing':
                return <Badge variant="warning">Đang xử lý</Badge>;
            case 'pending':
                return <Badge variant="info">Chờ xử lý</Badge>;
            case 'cancelled':
                return <Badge variant="danger">Da huy</Badge>;
            default:
                return <Badge variant="info">{status || 'Không rõ'}</Badge>;
        }
    };

    const getStatusIcon = (status?: string) => {
        switch (normalizeStatus(status)) {
            case 'completed':
                return <CheckCircle size={20} color="#10b981" />;
            case 'processing':
                return <Clock size={20} color="#f59e0b" />;
            default:
                return <Package size={20} color="#6b7280" />;
        }
    };

    if (loading) {
        return (
            <div className="my-purchases-page">
                <div className="container">
                    <div className="purchases-empty">
                        <p>Đang tải đơn hàng...</p>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="my-purchases-page">
            <Helmet>
                <title>Tài khoản đã mua | Kho Tài Khoản</title>
            </Helmet>

            <div className="container">
                <div className="purchases-header">
                    <div className="purchases-header-icon">
                        <ShoppingBag size={36} />
                    </div>
                    <div>
                        <h1>Tài khoản đã mua</h1>
                        <p>Quản lý và theo dõi các sản phẩm bạn đã mua</p>
                    </div>
                </div>

                {sortedOrders.length === 0 ? (
                    <div className="purchases-empty">
                        <Package size={64} color="#d1d5db" />
                        <h2>Chưa có đơn hàng nào</h2>
                        <p>Bạn chưa mua sản phẩm nào. Hãy khám phá cửa hàng của chúng tôi.</p>
                        <Link to="/san-pham" className="btn-primary">
                            Khám phá sản phẩm
                        </Link>
                    </div>
                ) : (
                    <div className="purchases-list">
                        {sortedOrders.map((order) => {
                            const items = order.items || order.products || [];
                            return (
                                <div key={order.id} className="order-card">
                                    <div className="order-card-header">
                                        <div className="order-info">
                                            {getStatusIcon(order.status)}
                                            <div>
                                                <h3>Đơn hàng #{order.id}</h3>
                                                <p className="order-date">{formatDate(order.orderDate || order.createdAt)}</p>
                                            </div>
                                        </div>
                                        {getStatusBadge(order.status)}
                                    </div>

                                    <div className="order-items">
                                        {items.length === 0 ? (
                                            <div className="order-item">
                                                <div className="order-item-info">
                                                    <span className="order-item-name">Không có chi tiết sản phẩm</span>
                                                </div>
                                            </div>
                                        ) : (
                                            items.map((item, index) => (
                                                <div key={`${order.id}-${index}`} className="order-item">
                                                    <div className="order-item-info">
                                                        <span className="order-item-name">{item.productName}</span>
                                                        <span className="order-item-quantity">x{item.quantity}</span>
                                                    </div>
                                                    <span className="order-item-price">{formatPrice(item.price)}</span>
                                                </div>
                                            ))
                                        )}
                                    </div>

                                    <div className="order-card-footer">
                                        <div className="order-total">
                                            <span>Tổng cộng:</span>
                                            <strong>{formatPrice(Number(order.totalAmount || 0))}</strong>
                                        </div>
                                        <Link to={`/order/${order.id}`} className="btn-view-details">
                                            Xem chi tiết
                                        </Link>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
};

export default MyPurchasesPage;
