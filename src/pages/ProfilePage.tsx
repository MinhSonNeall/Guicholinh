import React from 'react';
import { useAuth } from '../context/AuthContext';
import { User, Mail, Phone, Shield, Calendar } from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import './ProfilePage.css';

const ProfilePage: React.FC = () => {
    const { currentUser } = useAuth();

    if (!currentUser) {
        return null;
    }

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('vi-VN', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
        });
    };

    return (
        <div className="profile-page">
            <Helmet>
                <title>Thông tin cá nhân | Kho Tài Khoản</title>
            </Helmet>

            <div className="profile-page__header">
                <h1 className="profile-page__title">Thông tin cá nhân</h1>
                <p className="profile-page__subtitle">Quản lý thông tin tài khoản của bạn</p>
            </div>

            <div className="profile-card">
                <div className="profile-card__header">
                    <img
                        src={currentUser.avatar || 'https://ui-avatars.com/api/?name=' + encodeURIComponent(currentUser.fullName)}
                        alt={currentUser.fullName}
                        className="profile-avatar"
                    />
                    <h2 className="profile-card__name">{currentUser.fullName}</h2>
                    <p className="profile-card__email">{currentUser.email}</p>
                </div>

                <div className="profile-card__body">
                    <h3 className="profile-section-title">Thông tin tài khoản</h3>

                    <div className="profile-info-grid">
                        <div className="profile-info-item">
                            <div className="profile-info-icon">
                                <User size={20} />
                            </div>
                            <div className="profile-info-text">
                                <label>Tên đăng nhập</label>
                                <div className="profile-info-value">{currentUser.userName}</div>
                            </div>
                        </div>

                        <div className="profile-info-item">
                            <div className="profile-info-icon">
                                <Mail size={20} />
                            </div>
                            <div className="profile-info-text">
                                <label>Email</label>
                                <div className="profile-info-value">{currentUser.email}</div>
                            </div>
                        </div>

                        {currentUser.phone && (
                            <div className="profile-info-item">
                                <div className="profile-info-icon">
                                    <Phone size={20} />
                                </div>
                                <div className="profile-info-text">
                                    <label>Số điện thoại</label>
                                    <div className="profile-info-value">{currentUser.phone}</div>
                                </div>
                            </div>
                        )}

                        <div className="profile-info-item">
                            <div className="profile-info-icon">
                                <Shield size={20} />
                            </div>
                            <div className="profile-info-text">
                                <label>Vai trò</label>
                                <div className="profile-info-value">
                                    <span className={`profile-role-badge profile-role-badge--${currentUser.roleName?.toLowerCase()}`}>
                                        {currentUser.roleName === 'Admin' ? 'Quản trị viên' : 'Khách hàng'}
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className="profile-info-item">
                            <div className="profile-info-icon">
                                <Calendar size={20} />
                            </div>
                            <div className="profile-info-text">
                                <label>Ngày tham gia</label>
                                <div className="profile-info-value">{formatDate(currentUser.createdAt)}</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProfilePage;
