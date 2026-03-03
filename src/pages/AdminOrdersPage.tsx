import React, { useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { ShoppingCart, Search, Eye, Filter, Calendar } from 'lucide-react';
import LoadingSpinner from '../components/common/LoadingSpinner';
import orderApi, { type Order as ApiOrder } from '../api/orderApi';
import userApi from '../api/userApi';
import type { User } from '../types';
import './AdminOrdersPage.css';

interface OrderRow {
    id: number;
    customerName: string;
    customerEmail: string;
    totalAmount: number;
    status: string;
    orderDate: string;
    itemCount: number;
}

const normalizeStatus = (status: string): string => {
    return (status || '').toLowerCase();
};

const AdminOrdersPage: React.FC = () => {
    const [orders, setOrders] = useState<OrderRow[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');

    useEffect(() => {
        const fetchOrders = async () => {
            try {
                setLoading(true);
                const [apiOrders, users] = await Promise.all([
                    orderApi.getAllOrders(),
                    userApi.getAllUsers().catch(() => [] as User[])
                ]);

                const userMap = new Map<number, User>();
                users.forEach((user) => userMap.set(user.id, user));

                const mapped = apiOrders.map((order: ApiOrder): OrderRow => {
                    const owner = userMap.get(order.userId);
                    const orderDate = order.orderDate || order.createdAt || new Date().toISOString();
                    const itemCount = order.items?.length || order.products?.length || 0;

                    return {
                        id: order.id,
                        customerName: owner?.fullName || owner?.userName || order.customerName || `User #${order.userId}`,
                        customerEmail: owner?.email || order.customerEmail || '',
                        totalAmount: Number(order.totalAmount || 0),
                        status: normalizeStatus(order.status),
                        orderDate,
                        itemCount
                    };
                });

                setOrders(mapped);
            } catch (error) {
                console.error('Error fetching orders:', error);
                setOrders([]);
            } finally {
                setLoading(false);
            }
        };

        void fetchOrders();
    }, []);

    const filteredOrders = useMemo(() => {
        return orders.filter((order) => {
            const matchesSearch =
                order.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                order.customerEmail.toLowerCase().includes(searchTerm.toLowerCase()) ||
                order.id.toString().includes(searchTerm);
            const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
            return matchesSearch && matchesStatus;
        });
    }, [orders, searchTerm, statusFilter]);

    const getStatusBadgeClass = (status: string) => {
        switch (status) {
            case 'completed': return 'status-completed';
            case 'processing': return 'status-processing';
            case 'pending': return 'status-pending';
            case 'cancelled': return 'status-cancelled';
            default: return '';
        }
    };

    const getStatusLabel = (status: string) => {
        switch (status) {
            case 'completed': return 'Hoàn thành';
            case 'processing': return 'Đang xử lý';
            case 'pending': return 'Chờ xử lý';
            case 'cancelled': return 'Đã hủy';
            default: return status || 'Không rõ';
        }
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleString('vi-VN');
    };

    return (
        <div className="admin-orders-page">
            <Helmet>
                <title>Quản lý Đơn hàng | Admin</title>
            </Helmet>

            <div className="container">
                <div className="page-header">
                    <div>
                        <h1>
                            <ShoppingCart size={36} />
                            <span>Quản lý Đơn hàng</span>
                        </h1>
                        <p>Quản lý và theo dõi các đơn hàng</p>
                    </div>
                </div>

                <div className="filters-bar">
                    <div className="search-box">
                        <Search size={20} />
                        <input
                            type="text"
                            placeholder="Tìm theo mã đơn, tên khách hàng, email..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>

                    <div className="filter-group">
                        <Filter size={18} />
                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                        >
                            <option value="all">Tất cả trạng thái</option>
                            <option value="pending">Chờ xử lý</option>
                            <option value="processing">Đang xử lý</option>
                            <option value="completed">Hoàn thành</option>
                            <option value="cancelled">Đã hủy</option>
                        </select>
                    </div>
                </div>

                <div className="orders-table-wrapper">
                    {loading ? (
                        <LoadingSpinner message="Đang tải danh sách đơn hàng..." />
                    ) : filteredOrders.length === 0 ? (
                        <div className="empty-state">
                            <ShoppingCart size={64} />
                            <h3>Không tìm thấy đơn hàng</h3>
                            <p>Thử thay đổi bộ lọc để xem thêm đơn hàng</p>
                        </div>
                    ) : (
                        <table className="orders-table">
                            <thead>
                                <tr>
                                    <th>Mã ĐH</th>
                                    <th>Khách hàng</th>
                                    <th>Email</th>
                                    <th>Số SP</th>
                                    <th>Tổng tiền</th>
                                    <th>Ngày đặt</th>
                                    <th>Trạng thái</th>
                                    <th>Thao tác</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredOrders.map((order) => (
                                    <tr key={order.id}>
                                        <td className="order-id">#{order.id}</td>
                                        <td className="customer-name">{order.customerName}</td>
                                        <td className="customer-email">{order.customerEmail || '-'}</td>
                                        <td>{order.itemCount}</td>
                                        <td className="order-amount">
                                            {order.totalAmount.toLocaleString('vi-VN')}d
                                        </td>
                                        <td>
                                            <div className="order-date">
                                                <Calendar size={14} />
                                                {formatDate(order.orderDate)}
                                            </div>
                                        </td>
                                        <td>
                                            <span className={`status-badge ${getStatusBadgeClass(order.status)}`}>
                                                {getStatusLabel(order.status)}
                                            </span>
                                        </td>
                                        <td>
                                            <Link
                                                to={`/order/${order.id}`}
                                                className="btn-action btn-view"
                                                title="Xem chi tiết"
                                            >
                                                <Eye size={16} />
                                                Chi tiết
                                            </Link>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>

                {!loading && (
                    <div className="table-summary">
                        Hiển thị {filteredOrders.length} / {orders.length} đơn hàng
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminOrdersPage;
