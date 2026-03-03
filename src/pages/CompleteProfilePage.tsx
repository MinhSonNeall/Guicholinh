import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useNavigate } from 'react-router-dom';
import userApi from '../api/userApi';
import { useNotification } from '../context/NotificationContext';
import Button from '../components/ui/Button';
import './CompleteProfilePage.css';

const CompleteProfilePage: React.FC = () => {
    const [fullName, setFullName] = useState('');
    const [phone, setPhone] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const { showNotification } = useNotification();
    const navigate = useNavigate();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!fullName || !password) {
            showNotification('error', 'Vui lòng nhập đầy đủ họ tên và mật khẩu.');
            return;
        }

        try {
            setLoading(true);
            await userApi.completeProfile({ fullName, phone: phone || undefined, password });
            showNotification('success', 'Hoàn tất hồ sơ thành công!');
            navigate('/', { replace: true });
        } catch (e) {
            showNotification('error', 'Không thể cập nhật hồ sơ.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <Helmet>
                <title>Hoàn tất hồ sơ | Kho Tài Khoản</title>
            </Helmet>
            <div className="complete-profile-page">
                <div className="complete-profile-card">
                    <h1>Hoàn tất hồ sơ</h1>
                    <p>Vui lòng bổ sung thông tin và đặt mật khẩu.</p>

                    <form onSubmit={handleSubmit} className="complete-profile-form">
                        <input
                            type="text"
                            placeholder="Họ và tên"
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            disabled={loading}
                        />
                        <input
                            type="text"
                            placeholder="Số điện thoại (tuỳ chọn)"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            disabled={loading}
                        />
                        <input
                            type="password"
                            placeholder="Mật khẩu mới"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            disabled={loading}
                        />
                        <Button type="submit" variant="primary" disabled={loading}>
                            Hoàn tất
                        </Button>
                    </form>
                </div>
            </div>
        </>
    );
};

export default CompleteProfilePage;
