import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

interface ProtectedRouteProps {
    children: React.ReactNode;
    requireAdmin?: boolean;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, requireAdmin = false }) => {
    const { isAuthenticated, isAdmin, currentUser, loading } = useAuth();

    if (loading) {
        return (
            <div className="container" style={{ padding: '4rem 0', textAlign: 'center' }}>
                <p style={{ fontSize: '1.1rem', color: '#666' }}>Dang tai thong tin tai khoan...</p>
            </div>
        );
    }

    if (!isAuthenticated) {
        // Redirect to login if not authenticated
        return <Navigate to="/login" replace />;
    }

    if (requireAdmin && !isAdmin) {
        // Show access denied if not admin
        return (
            <div className="container" style={{ padding: '4rem 0', textAlign: 'center' }}>
                <h1>🚫 Truy cập bị từ chối</h1>
                <p style={{ fontSize: '1.2rem', color: '#666', marginTop: '1rem' }}>
                    Bạn không có quyền truy cập vào trang này.
                </p>
                <p style={{ marginTop: '2rem' }}>
                    <a href="/" style={{ color: '#4F46E5', textDecoration: 'underline' }}>
                        Quay về trang chủ
                    </a>
                </p>
            </div>
        );
    }

    if (currentUser && currentUser.profileCompleted === false) {
        return <Navigate to="/complete-profile" replace />;
    }

    return <>{children}</>;
};

export default ProtectedRoute;
