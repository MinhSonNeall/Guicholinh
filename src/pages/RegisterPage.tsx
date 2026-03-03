import React, { useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Lock, Mail, Phone, User, UserPlus } from 'lucide-react';
import authApi from '../api/authApi';
import { useNotification } from '../context/NotificationContext';
import Button from '../components/ui/Button';
import { parseGoogleIdToken, suggestUsernameFromGoogle } from '../config/googleAuth';
import './RegisterPage.css';

interface GooglePrefillState {
    email?: string;
    fullName?: string;
    avatarUrl?: string;
    username?: string;
    idToken?: string;
}

interface RegisterLocationState {
    googlePrefill?: GooglePrefillState;
}

const getErrorMessage = (error: unknown): string | null => {
    if (!error || typeof error !== 'object') {
        return null;
    }

    const maybeAxiosError = error as {
        response?: {
            data?: {
                message?: string;
            };
        };
    };

    const message = maybeAxiosError.response?.data?.message;
    return typeof message === 'string' ? message : null;
};

const RegisterPage: React.FC = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { showNotification } = useNotification();
    const [submitting, setSubmitting] = useState(false);

    const prefill = useMemo(() => {
        const state = (location.state as RegisterLocationState | null)?.googlePrefill;
        const payload = state?.idToken ? parseGoogleIdToken(state.idToken) : null;

        const email = (state?.email || payload?.email || '').trim();
        const fullName = (state?.fullName || payload?.name || '').trim();
        const avatarUrl = (state?.avatarUrl || payload?.picture || '').trim();
        const username = (state?.username || suggestUsernameFromGoogle(payload)).trim();

        return {
            email,
            fullName,
            avatarUrl,
            username,
            fromGoogle: Boolean(email || fullName || avatarUrl)
        };
    }, [location.state]);

    const [username, setUsername] = useState(prefill.username);
    const [fullName, setFullName] = useState(prefill.fullName);
    const [email, setEmail] = useState(prefill.email);
    const [phoneNumber, setPhoneNumber] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!username || !fullName || !email || !password || !confirmPassword) {
            showNotification('error', 'Vui lòng nhập đầy đủ thông tin bắt buộc.');
            return;
        }

        if (password.length < 6) {
            showNotification('error', 'Mật khẩu phải có ít nhất 6 ký tự.');
            return;
        }

        if (password !== confirmPassword) {
            showNotification('error', 'Mật khẩu xác nhận không khớp.');
            return;
        }

        try {
            setSubmitting(true);
            await authApi.register({
                username: username.trim(),
                fullName: fullName.trim(),
                email: email.trim().toLowerCase(),
                password,
                phoneNumber: phoneNumber.trim() || undefined
            });

            showNotification('success', 'Đăng ký thành công. Mã xác minh 6 chữ số đã được gửi tới email.');
            navigate('/verify-email', {
                replace: true,
                state: { email: email.trim().toLowerCase() }
            });
        } catch (error) {
            const message = getErrorMessage(error) || 'Đăng ký thất bại.';
            showNotification('error', message);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <>
            <Helmet>
                <title>Đăng ký | Kho Tài Khoản</title>
            </Helmet>

            <div className="register-page">
                <div className="register-page__container">
                    <div className="register-page__header">
                        <Link to="/" className="register-page__logo">
                            KHO TÀI KHOẢN
                        </Link>
                        <h1 className="register-page__title">Đăng ký tài khoản</h1>
                        <p className="register-page__subtitle">Tạo tài khoản để bắt đầu mua sắm</p>
                    </div>

                    {prefill.fromGoogle && (
                        <div className="register-page__google-prefill">
                            {prefill.avatarUrl && (
                                <img
                                    src={prefill.avatarUrl}
                                    alt="Google avatar"
                                    className="register-page__google-avatar"
                                />
                            )}
                            <div>
                                <p className="register-page__google-title">Thông tin đã lấy từ Google</p>
                                <p className="register-page__google-subtitle">
                                    Bạn có thể chỉnh sửa lại trước khi hoàn tất đăng ký.
                                </p>
                            </div>
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="register-form">
                        <div className="register-form__group">
                            <label htmlFor="username" className="register-form__label">
                                <User size={18} />
                                <span>Tên đăng nhập</span>
                            </label>
                            <input
                                id="username"
                                type="text"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                placeholder="Nhập tên đăng nhập"
                                disabled={submitting}
                                className="register-form__input"
                            />
                        </div>

                        <div className="register-form__group">
                            <label htmlFor="fullname" className="register-form__label">
                                <User size={18} />
                                <span>Họ và tên</span>
                            </label>
                            <input
                                id="fullname"
                                type="text"
                                value={fullName}
                                onChange={(e) => setFullName(e.target.value)}
                                placeholder="Nhập họ và tên"
                                disabled={submitting}
                                className="register-form__input"
                            />
                        </div>

                        <div className="register-form__group">
                            <label htmlFor="email" className="register-form__label">
                                <Mail size={18} />
                                <span>Email</span>
                            </label>
                            <input
                                id="email"
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="email@example.com"
                                disabled={submitting || Boolean(prefill.email)}
                                className="register-form__input"
                            />
                        </div>

                        <div className="register-form__group">
                            <label htmlFor="phone" className="register-form__label">
                                <Phone size={18} />
                                <span>Số điện thoại (không bắt buộc)</span>
                            </label>
                            <input
                                id="phone"
                                type="tel"
                                value={phoneNumber}
                                onChange={(e) => setPhoneNumber(e.target.value)}
                                placeholder="Nhập số điện thoại"
                                disabled={submitting}
                                className="register-form__input"
                            />
                        </div>

                        <div className="register-form__group">
                            <label htmlFor="password" className="register-form__label">
                                <Lock size={18} />
                                <span>Mật khẩu</span>
                            </label>
                            <input
                                id="password"
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="Tối thiểu 6 ký tự"
                                disabled={submitting}
                                className="register-form__input"
                            />
                        </div>

                        <div className="register-form__group">
                            <label htmlFor="confirmPassword" className="register-form__label">
                                <Lock size={18} />
                                <span>Xác nhận mật khẩu</span>
                            </label>
                            <input
                                id="confirmPassword"
                                type="password"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                placeholder="Nhập lại mật khẩu"
                                disabled={submitting}
                                className="register-form__input"
                            />
                        </div>

                        <Button
                            type="submit"
                            variant="primary"
                            disabled={submitting}
                            style={{ width: '100%', marginTop: '1rem' }}
                        >
                            <UserPlus size={20} />
                            {submitting ? 'Đang xử lý...' : 'Đăng ký'}
                        </Button>
                    </form>

                    <p className="register-page__login-link">
                        Đã có tài khoản? <Link to="/login">Đăng nhập</Link>
                    </p>
                </div>
            </div>
        </>
    );
};

export default RegisterPage;
