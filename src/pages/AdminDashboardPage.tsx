import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { LayoutDashboard, Package, Users, ShoppingCart, TrendingUp, DollarSign, Edit } from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import {
    LineChart,
    Line,
    BarChart,
    Bar,
    PieChart,
    Pie,
    Cell,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer
} from 'recharts';
import orderApi, { type Order } from '../api/orderApi';
import productApi from '../api/productApi';
import userApi from '../api/userApi';
import type { Product, User } from '../types';
import './AdminDashboardPage.css';

interface RevenuePoint {
    date: string;
    revenue: number;
}

interface CountPoint {
    status: string;
    count: number;
    color: string;
}

interface CategoryPoint {
    name: string;
    value: number;
    color: string;
}

const STATUS_COLOR: Record<string, string> = {
    pending: '#f59e0b',
    processing: '#3b82f6',
    completed: '#10b981',
    cancelled: '#ef4444'
};

const CHART_COLORS = ['#667eea', '#f59e0b', '#10b981', '#ec4899', '#14b8a6', '#f97316'];

const normalizeStatus = (status: string): string => (status || '').toLowerCase();

const AdminDashboardPage: React.FC = () => {
    const [orders, setOrders] = useState<Order[]>([]);
    const [products, setProducts] = useState<Product[]>([]);
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                setLoading(true);
                const [ordersData, productsData, usersData] = await Promise.all([
                    orderApi.getAllOrders(),
                    productApi.getAllProducts(),
                    userApi.getAllUsers()
                ]);

                setOrders(ordersData);
                setProducts(productsData);
                setUsers(usersData);
            } catch (error) {
                console.error('Failed to load dashboard data:', error);
                setOrders([]);
                setProducts([]);
                setUsers([]);
            } finally {
                setLoading(false);
            }
        };

        void fetchDashboardData();
    }, []);

    const currentMonthRevenue = useMemo(() => {
        const now = new Date();
        return orders
            .filter((order) => {
                const orderDate = new Date(order.orderDate || order.createdAt || now.toISOString());
                return orderDate.getMonth() === now.getMonth() && orderDate.getFullYear() === now.getFullYear();
            })
            .reduce((sum, order) => sum + Number(order.totalAmount || 0), 0);
    }, [orders]);

    const revenueData: RevenuePoint[] = useMemo(() => {
        const today = new Date();
        const points: RevenuePoint[] = [];

        for (let i = 6; i >= 0; i -= 1) {
            const day = new Date(today);
            day.setDate(today.getDate() - i);
            const dayKey = day.toISOString().slice(0, 10);
            const dailyRevenue = orders
                .filter((order) => {
                    const date = new Date(order.orderDate || order.createdAt || today.toISOString())
                        .toISOString()
                        .slice(0, 10);
                    return date === dayKey;
                })
                .reduce((sum, order) => sum + Number(order.totalAmount || 0), 0);

            points.push({
                date: day.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' }),
                revenue: dailyRevenue
            });
        }

        return points;
    }, [orders]);

    const ordersData: CountPoint[] = useMemo(() => {
        const counter = new Map<string, number>();
        orders.forEach((order) => {
            const status = normalizeStatus(String(order.status));
            counter.set(status, (counter.get(status) || 0) + 1);
        });

        return Array.from(counter.entries()).map(([status, count]) => ({
            status,
            count,
            color: STATUS_COLOR[status] || '#6b7280'
        }));
    }, [orders]);

    const categoryData: CategoryPoint[] = useMemo(() => {
        const counter = new Map<string, number>();
        products.forEach((product) => {
            const name = product.category?.name || `Danh mục ${product.categoryId || 0}`;
            counter.set(name, (counter.get(name) || 0) + 1);
        });

        return Array.from(counter.entries())
            .map(([name, value], index) => ({
                name,
                value,
                color: CHART_COLORS[index % CHART_COLORS.length]
            }))
            .sort((a, b) => b.value - a.value);
    }, [products]);

    const recentProducts = useMemo(() => {
        return [...products]
            .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
            .slice(0, 5);
    }, [products]);

    const formatCurrency = (value: number) => {
        return (value / 1000000).toFixed(1) + 'M';
    };

    const stats = [
        {
            icon: <DollarSign size={28} />,
            label: 'Doanh thu tháng',
            value: `${Math.round(currentMonthRevenue).toLocaleString('vi-VN')}đ`,
            trend: `${orders.length} đơn`,
            color: '#10b981'
        },
        {
            icon: <ShoppingCart size={28} />,
            label: 'Đơn hàng',
            value: String(orders.length),
            trend: `${ordersData.reduce((sum, item) => sum + item.count, 0)} tổng`,
            color: '#667eea'
        },
        {
            icon: <Package size={28} />,
            label: 'Sản phẩm',
            value: String(products.length),
            trend: `${categoryData.length} danh mục`,
            color: '#f59e0b'
        },
        {
            icon: <Users size={28} />,
            label: 'Khách hàng',
            value: String(users.filter((u) => u.roleName === 'Customer').length),
            trend: `${users.length} tài khoản`,
            color: '#ec4899'
        }
    ];

    return (
        <div className="admin-dashboard-page">
            <Helmet>
                <title>Admin Dashboard | Kho Tài Khoản</title>
            </Helmet>

            <div className="container">
                <div className="dashboard-header">
                    <div>
                        <h1>
                            <LayoutDashboard size={36} />
                            <span>Quản lý trang web</span>
                        </h1>
                        <p>Tổng quan dữ liệu thực tế của cửa hàng.</p>
                    </div>
                </div>

                <div className="stats-grid">
                    {stats.map((stat, index) => (
                        <div key={index} className="stat-card" style={{ borderTopColor: stat.color }}>
                            <div className="stat-icon" style={{ backgroundColor: `${stat.color}20`, color: stat.color }}>
                                {stat.icon}
                            </div>
                            <div className="stat-content">
                                <p className="stat-label">{stat.label}</p>
                                <h3 className="stat-value">{loading ? '...' : stat.value}</h3>
                                <span className="stat-trend" style={{ color: stat.color }}>
                                    <TrendingUp size={16} /> {loading ? 'Đang tải' : stat.trend}
                                </span>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="charts-section">
                    <div className="chart-grid">
                        <div className="chart-card">
                            <h3>Doanh thu 7 ngày qua</h3>
                            <ResponsiveContainer width="100%" height={300}>
                                <LineChart data={revenueData}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                                    <XAxis dataKey="date" stroke="#6b7280" />
                                    <YAxis tickFormatter={formatCurrency} stroke="#6b7280" />
                                    <Tooltip
                                        formatter={(value: number | undefined) => value ? [value.toLocaleString('vi-VN') + 'đ', 'Doanh thu'] : ['0đ', 'Doanh thu']}
                                        contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }}
                                    />
                                    <Line type="monotone" dataKey="revenue" stroke="#667eea" strokeWidth={3} dot={{ fill: '#667eea', r: 5 }} />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>

                        <div className="chart-card">
                            <h3>Đơn hàng theo trạng thái</h3>
                            <ResponsiveContainer width="100%" height={300}>
                                <BarChart data={ordersData}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                                    <XAxis dataKey="status" stroke="#6b7280" />
                                    <YAxis stroke="#6b7280" />
                                    <Tooltip contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }} />
                                    <Bar dataKey="count" radius={[8, 8, 0, 0]}>
                                        {ordersData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.color} />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    <div className="chart-card chart-card--full">
                        <h3>Phân bố sản phẩm theo danh mục</h3>
                        <ResponsiveContainer width="100%" height={300}>
                            <PieChart>
                                <Pie
                                    data={categoryData}
                                    cx="50%"
                                    cy="50%"
                                    labelLine={false}
                                    label={({ name, percent }) => `${name} (${((percent || 0) * 100).toFixed(0)}%)`}
                                    outerRadius={100}
                                    fill="#8884d8"
                                    dataKey="value"
                                >
                                    {categoryData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                    ))}
                                </Pie>
                                <Tooltip />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="dashboard-section">
                    <h2>Thao tác nhanh</h2>
                    <div className="quick-actions">
                        <Link to="/admin/products" className="action-card">
                            <Package size={32} />
                            <h3>Quản lý sản phẩm</h3>
                            <p>Thêm, sửa, xóa sản phẩm</p>
                        </Link>
                        <Link to="/admin/orders" className="action-card">
                            <ShoppingCart size={32} />
                            <h3>Quản lý đơn hàng</h3>
                            <p>Xem và xử lý đơn hàng</p>
                        </Link>
                        <Link to="/admin/users" className="action-card">
                            <Users size={32} />
                            <h3>Quản lý người dùng</h3>
                            <p>Quản lý tài khoản khách hàng</p>
                        </Link>
                    </div>
                </div>

                <div className="dashboard-section">
                    <h2>Sản phẩm gần đây</h2>
                    <div className="products-table">
                        <table>
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Tên sản phẩm</th>
                                    <th>Trạng thái</th>
                                    <th>Tồn kho</th>
                                    <th>Thao tác</th>
                                </tr>
                            </thead>
                            <tbody>
                                {recentProducts.map((product) => (
                                    <tr key={product.id}>
                                        <td>{product.id}</td>
                                        <td>{product.name}</td>
                                        <td>
                                            <span className="status-badge status-badge--active">
                                                {product.status}
                                            </span>
                                        </td>
                                        <td>{product.stockQuantity}</td>
                                        <td>
                                            <Link
                                                to={`/admin/product/${product.id}`}
                                                className="btn-edit"
                                                title="Chỉnh sửa"
                                            >
                                                <Edit size={16} />
                                            </Link>
                                        </td>
                                    </tr>
                                ))}
                                {!loading && recentProducts.length === 0 && (
                                    <tr>
                                        <td colSpan={5}>Chưa có sản phẩm nào.</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboardPage;
