import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { LogIn, Lock, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import Button from '../components/ui/Button';
import './LoginPage.css';
import { Helmet } from 'react-helmet-async';
import { GoogleLogin } from '@react-oauth/google';
import { isGoogleClientIdConfigured, parseGoogleIdToken, suggestUsernameFromGoogle } from '../config/googleAuth';

const LoginPage: React.FC = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const { login, loginWithGoogle, isAuthenticated } = useAuth();
    const { showNotification } = useNotification();
    const navigate = useNavigate();
    const location = useLocation();
    const googleLoginEnabled = isGoogleClientIdConfigured();

    React.useEffect(() => {
        if (isAuthenticated) {
            navigate('/');
        }
    }, [isAuthenticated, navigate]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!username || !password) {
            showNotification('error', 'Vui lòng nhập đầy đủ thông tin!');
            return;
        }

        setIsLoading(true);
        const result = await login(username, password);
        setIsLoading(false);

        if (result.needsEmailVerify) {
            showNotification('info', 'Vui lòng xác minh email trước khi đăng nhập.');
            const maybeEmail = username.includes('@') ? username.trim().toLowerCase() : '';
            navigate('/verify-email', {
                replace: true,
                state: maybeEmail ? { email: maybeEmail } : undefined
            });
            return;
        }

        if (result.success) {
            showNotification('success', 'Đăng nhập thành công!');
            if (result.needsProfile) {
                navigate('/complete-profile', { replace: true });
            } else {
                const from = (location.state as any)?.from?.pathname || '/';
                navigate(from, { replace: true });
            }
        } else {
            showNotification('error', result.errorMessage || 'Tên đăng nhập hoặc mật khẩu không đúng!');
        }
    };

    return (
        <>
            <Helmet>
                <title>Đăng nhập | Kho Tài Khoản</title>
            </Helmet>

            <div className="login-page">
                <div className="login-page__container">
                    <div className="login-page__header">
                        <Link to="/" className="login-page__logo">
                            KHO TÀI KHOẢN
                        </Link>
                        <h1 className="login-page__title">Đăng nhập</h1>
                        <p className="login-page__subtitle">Chào mừng bạn quay trở lại</p>
                    </div>

                    <form onSubmit={handleSubmit} className="login-form">
                        <div className="login-form__group">
                            <label htmlFor="username" className="login-form__label">
                                <User size={18} />
                                <span>Tên đăng nhập hoặc email</span>
                            </label>
                            <input
                                id="username"
                                type="text"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                placeholder="Nhập tài khoản hoặc email"
                                disabled={isLoading}
                                autoFocus
                                className="login-form__input"
                            />
                        </div>

                        <div className="login-form__group">
                            <label htmlFor="password" className="login-form__label">
                                <Lock size={18} />
                                <span>Mật khẩu</span>
                            </label>
                            <input
                                id="password"
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="Nhập mật khẩu"
                                disabled={isLoading}
                                className="login-form__input"
                            />
                        </div>

                        <Button
                            type="submit"
                            variant="primary"
                            disabled={isLoading}
                            style={{ width: '100%', marginTop: '1rem' }}
                        >
                            <LogIn size={20} />
                            {isLoading ? 'Đang đăng nhập...' : 'Đăng nhập'}
                        </Button>
                    </form>

                    <div className="login-page__divider">
                        <span>hoặc</span>
                    </div>

                    <div className="login-page__google">
                        {googleLoginEnabled ? (
                            <GoogleLogin
                                onSuccess={async (credentialResponse) => {
                                    const idToken = credentialResponse.credential;
                                    if (!idToken) {
                                        showNotification('error', 'Google login thất bại.');
                                        return;
                                    }

                                    const payload = parseGoogleIdToken(idToken);
                                    setIsLoading(true);
                                    const result = await loginWithGoogle(idToken);
                                    setIsLoading(false);

                                    if (result.needsRegistration) {
                                        showNotification('info', 'Tài khoản Google chưa tồn tại. Vui lòng hoàn tất đăng ký.');
                                        navigate('/register', {
                                            replace: true,
                                            state: {
                                                googlePrefill: {
                                                    email: payload?.email ?? '',
                                                    fullName: payload?.name ?? '',
                                                    avatarUrl: payload?.picture ?? '',
                                                    username: suggestUsernameFromGoogle(payload)
                                                }
                                            }
                                        });
                                        return;
                                    }

                                    if (result.needsEmailVerify) {
                                        showNotification('info', 'Vui lòng xác minh email trước khi đăng nhập.');
                                        navigate('/verify-email', {
                                            replace: true,
                                            state: payload?.email ? { email: payload.email.toLowerCase() } : undefined
                                        });
                                        return;
                                    }

                                    if (result.success) {
                                        showNotification('success', 'Đăng nhập thành công!');
                                        if (result.needsProfile) {
                                            navigate('/complete-profile', { replace: true });
                                        } else {
                                            const from = (location.state as any)?.from?.pathname || '/';
                                            navigate(from, { replace: true });
                                        }
                                    } else {
                                        showNotification('error', result.errorMessage || 'Google login thất bại.');
                                    }
                                }}
                                onError={() => {
                                    showNotification('error', 'Google login thất bại.');
                                }}
                            />
                        ) : (
                            <p className="login-page__google-disabled">
                                Đăng nhập Google chưa được cấu hình. Hãy đặt `VITE_GOOGLE_CLIENT_ID` hợp lệ.
                            </p>
                        )}
                    </div>

                    <p className="login-page__register-link">
                        Chưa có tài khoản? <Link to="/register">Đăng ký ngay</Link>
                    </p>
                </div>
            </div>
        </>
    );
};

export default LoginPage;
