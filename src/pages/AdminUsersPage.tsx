import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { Users, Search, Eye, Filter, Ban, CheckCircle } from 'lucide-react';
import LoadingSpinner from '../components/common/LoadingSpinner';
import userApi from '../api/userApi';
import type { User, UserStatus } from '../types';
import './AdminUsersPage.css';

const AdminUsersPage: React.FC = () => {
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [roleFilter, setRoleFilter] = useState('all');
    const [statusFilter, setStatusFilter] = useState('all');

    const fetchUsers = useCallback(async () => {
        try {
            setLoading(true);
            const data = await userApi.getAllUsers();
            setUsers(data);
        } catch (error) {
            console.error('Error fetching users:', error);
            setUsers([]);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        void fetchUsers();
    }, [fetchUsers]);

    const handleToggleStatus = async (user: User) => {
        try {
            const nextStatus: UserStatus = user.status === 'Banned' ? 'Active' : 'Banned';
            await userApi.updateUser({
                ...user,
                status: nextStatus
            });
            setUsers((prev) => prev.map((item) => (
                item.id === user.id ? { ...item, status: nextStatus } : item
            )));
        } catch (error) {
            console.error('Error toggling user status:', error);
        }
    };

    const filteredUsers = useMemo(() => {
        return users.filter((user) => {
            const matchesSearch =
                (user.userName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                (user.fullName || '').toLowerCase().includes(searchTerm.toLowerCase());
            const userRole = (user.roleName || '').toLowerCase();
            const userStatus = user.status === 'Banned' ? 'banned' : 'active';
            const matchesRole = roleFilter === 'all' || userRole === roleFilter;
            const matchesStatus = statusFilter === 'all' || userStatus === statusFilter;
            return matchesSearch && matchesRole && matchesStatus;
        });
    }, [users, searchTerm, roleFilter, statusFilter]);

    return (
        <div className="admin-users-page">
            <Helmet>
                <title>Quản lý Người dùng | Admin</title>
            </Helmet>

            <div className="container">
                <div className="page-header">
                    <div>
                        <h1>
                            <Users size={36} />
                            <span>Quản lý Người dùng</span>
                        </h1>
                        <p>Quản lý tài khoản người dùng và phân quyền</p>
                    </div>
                </div>

                <div className="filters-bar">
                    <div className="search-box">
                        <Search size={20} />
                        <input
                            type="text"
                            placeholder="Tìm theo tên người dùng, họ tên, email..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>

                    <div className="filter-group">
                        <Filter size={18} />
                        <select
                            value={roleFilter}
                            onChange={(e) => setRoleFilter(e.target.value)}
                        >
                            <option value="all">Tất cả vai trò</option>
                            <option value="admin">Admin</option>
                            <option value="customer">Khách hàng</option>
                        </select>

                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                        >
                            <option value="all">Tất cả trạng thái</option>
                            <option value="active">Hoạt động</option>
                            <option value="banned">Bị cấm</option>
                        </select>
                    </div>
                </div>

                <div className="users-table-wrapper">
                    {loading ? (
                        <LoadingSpinner message="Đang tải danh sách người dùng..." />
                    ) : filteredUsers.length === 0 ? (
                        <div className="empty-state">
                            <Users size={64} />
                            <h3>Không tìm thấy người dùng</h3>
                            <p>Thử thay đổi bộ lọc để xem thêm người dùng</p>
                        </div>
                    ) : (
                        <table className="users-table">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Tên đăng nhập</th>
                                    <th>Email</th>
                                    <th>Vai trò</th>
                                    <th>Ngày tạo</th>
                                    <th>Trạng thái</th>
                                    <th>Thao tác</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredUsers.map((user) => {
                                    const isActive = user.status !== 'Banned';
                                    const role = (user.roleName || '').toLowerCase();
                                    return (
                                        <tr key={user.id}>
                                            <td className="user-id">#{user.id}</td>
                                            <td className="username">{user.userName}</td>
                                            <td className="user-email">{user.email}</td>
                                            <td>
                                                <span className={`role-badge role-${role || 'customer'}`}>
                                                    {user.roleName || 'Customer'}
                                                </span>
                                            </td>
                                            <td>{new Date(user.createdAt).toLocaleDateString('vi-VN')}</td>
                                            <td>
                                                <span className={`status-badge status-${isActive ? 'active' : 'banned'}`}>
                                                    {isActive ? 'Hoạt động' : 'Bị cấm'}
                                                </span>
                                            </td>
                                            <td>
                                                <div className="action-buttons">
                                                    <Link
                                                        to={`/admin/user/${user.id}`}
                                                        className="btn-action btn-view"
                                                        title="Xem chi tiết"
                                                    >
                                                        <Eye size={16} />
                                                    </Link>
                                                    <button
                                                        className={`btn-action ${isActive ? 'btn-ban' : 'btn-unban'}`}
                                                        onClick={() => void handleToggleStatus(user)}
                                                        title={isActive ? 'Cấm người dùng' : 'Bỏ cấm'}
                                                    >
                                                        {isActive ? (
                                                            <Ban size={16} />
                                                        ) : (
                                                            <CheckCircle size={16} />
                                                        )}
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    )}
                </div>

                {!loading && (
                    <div className="table-summary">
                        Hiển thị {filteredUsers.length} / {users.length} người dùng
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminUsersPage;
