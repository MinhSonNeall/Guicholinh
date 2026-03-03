import React, { useState, useEffect } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import AdminHeader from './AdminHeader';
import FloatingChatButton from '../common/FloatingChatButton';
import ChatboxWidget from '../common/ChatboxWidget';
import './AdminLayout.css';

interface AdminLayoutProps {
    children?: React.ReactNode;
}

const AdminLayout: React.FC<AdminLayoutProps> = ({ children }) => {
    const { isAuthenticated, isAdmin, loading } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [isChatboxOpen, setIsChatboxOpen] = useState(false);
    const shouldShowFloatingChat = location.pathname !== '/admin/messages';

    useEffect(() => {
        if (!loading) {
            if (!isAuthenticated) {
                navigate('/login');
            } else if (!isAdmin) {
                navigate('/');
            }
        }
    }, [isAuthenticated, isAdmin, loading, navigate]);

    if (loading) {
        return <div>Loading...</div>; // Or use a proper loading spinner
    }

    if (!isAuthenticated || !isAdmin) {
        return null;
    }

    return (
        <div className="admin-layout">
            <AdminHeader />

            <main className="admin-layout__content">
                {children || <Outlet />}
            </main>

            {shouldShowFloatingChat && (
                <>
                    {/* Floating chat button */}
                    <FloatingChatButton onClick={() => setIsChatboxOpen(!isChatboxOpen)} />

                    {/* Chatbox Widget */}
                    <ChatboxWidget isOpen={isChatboxOpen} onClose={() => setIsChatboxOpen(false)} />
                </>
            )}
        </div>
    );
};

export default AdminLayout;
