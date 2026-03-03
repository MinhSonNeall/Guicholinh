import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import authApi from '../api/authApi';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import Button from '../components/ui/Button';
import './VerifyEmailPage.css';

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

const VerifyEmailPage: React.FC = () => {
    const [email, setEmail] = useState('');
    const [code, setCode] = useState('');
    const [verifying, setVerifying] = useState(false);
    const [sendingCode, setSendingCode] = useState(false);
    const { applyTokens } = useAuth();
    const { showNotification } = useNotification();
    const navigate = useNavigate();
    const location = useLocation();

    useEffect(() => {
        const emailFromState = (location.state as { email?: string } | null)?.email;
        if (emailFromState) {
            const normalizedEmail = emailFromState.trim().toLowerCase();
            setEmail(normalizedEmail);
            localStorage.setItem('pendingVerifyEmail', normalizedEmail);
            return;
        }

        const emailFromStorage = localStorage.getItem('pendingVerifyEmail');
        if (emailFromStorage) {
            setEmail(emailFromStorage);
        }
    }, [location.state]);

    const handleVerify = async (e: React.FormEvent) => {
        e.preventDefault();
        const normalizedEmail = email.trim().toLowerCase();
        const normalizedCode = code.replace(/\D/g, '').slice(0, 6);

        if (!normalizedEmail) {
            showNotification('error', 'Vui lòng nhập email.');
            return;
        }

        if (normalizedCode.length !== 6) {
            showNotification('error', 'Vui lòng nhập mã xác minh 6 chữ số.');
            return;
        }

        try {
            setVerifying(true);
            const res = await authApi.verifyEmail({
                email: normalizedEmail,
                code: normalizedCode
            });

            localStorage.setItem('pendingVerifyEmail', normalizedEmail);

            if (res.accessToken && res.refreshToken) {
                await applyTokens(res.accessToken, res.refreshToken);
                localStorage.removeItem('pendingVerifyEmail');
                if (res.needsProfile) {
                    navigate('/complete-profile', { replace: true });
                } else {
                    navigate('/', { replace: true });
                }
                showNotification('success', 'Xác minh email thành công!');
            }
        } catch (error) {
            const message = getErrorMessage(error) || 'Mã xác minh không đúng hoặc đã hết hạn.';
            showNotification('error', message);
        } finally {
            setVerifying(false);
        }
    };

    const handleResend = async () => {
        const normalizedEmail = email.trim().toLowerCase();
        if (!normalizedEmail) {
            showNotification('error', 'Vui lòng nhập email để gửi lại mã.');
            return;
        }

        try {
            setSendingCode(true);
            await authApi.sendVerifyEmail(normalizedEmail);
            localStorage.setItem('pendingVerifyEmail', normalizedEmail);
            showNotification('success', 'Đã gửi mã xác minh 6 chữ số. Vui lòng kiểm tra email.');
        } catch (error) {
            const message = getErrorMessage(error) || 'Không thể gửi mã xác minh.';
            showNotification('error', message);
        } finally {
            setSendingCode(false);
        }
    };

    return (
        <>
            <Helmet>
                <title>Xác minh email | Kho Tài Khoản</title>
            </Helmet>
            <div className="verify-email-page">
                <div className="verify-email-card">
                    <h1>Xác minh email</h1>
                    <p>Nhập email và mã xác minh 6 chữ số vừa nhận để hoàn tất xác minh.</p>

                    <form onSubmit={handleVerify} className="verify-email-form">
                        <input
                            type="email"
                            placeholder="Nhập email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            disabled={verifying || sendingCode}
                        />
                        <input
                            type="text"
                            inputMode="numeric"
                            pattern="[0-9]{6}"
                            maxLength={6}
                            autoComplete="one-time-code"
                            placeholder="Nhập mã 6 chữ số"
                            value={code}
                            onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                            disabled={verifying || sendingCode}
                        />
                        <Button type="submit" variant="primary" disabled={verifying || sendingCode}>
                            {verifying ? 'Đang xác minh...' : 'Xác minh'}
                        </Button>
                    </form>

                    <Button
                        type="button"
                        variant="secondary"
                        disabled={verifying || sendingCode}
                        onClick={handleResend}
                        style={{ width: '100%', marginTop: '0.75rem' }}
                    >
                        {sendingCode ? 'Đang gửi mã...' : 'Gửi lại mã'}
                    </Button>
                </div>
            </div>
        </>
    );
};

export default VerifyEmailPage;
