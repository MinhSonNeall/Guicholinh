import React, { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';
import Sidebar from './Sidebar';
import FloatingChatButton from '../common/FloatingChatButton';
import ChatboxWidget from '../common/ChatboxWidget';
import './MainLayout.css';

interface MainLayoutProps {
    children?: React.ReactNode;
}

const MainLayout: React.FC<MainLayoutProps> = ({ children }) => {
    const location = useLocation();
    const [isChatboxOpen, setIsChatboxOpen] = useState(false);
    const [initialChatMessage, setInitialChatMessage] = useState('');
    const shouldShowFloatingChat = !location.pathname.startsWith('/messages');

    React.useEffect(() => {
        const handleOpenChat = (e: any) => {
            if (e.detail?.message) {
                setInitialChatMessage(e.detail.message);
                setIsChatboxOpen(true);
            }
        };

        window.addEventListener('open-chat', handleOpenChat);
        return () => window.removeEventListener('open-chat', handleOpenChat);
    }, []);

    React.useEffect(() => {
        if (!shouldShowFloatingChat && isChatboxOpen) {
            setIsChatboxOpen(false);
        }
    }, [shouldShowFloatingChat, isChatboxOpen]);

    return (
        <div className="main-layout">
            <Header />

            <div className="main-layout__body">
                {/* Sidebar only shows on desktop with hover */}
                <Sidebar />

                <main className="main-layout__content">
                    {children || <Outlet />}
                </main>
            </div>

            <Footer />

            {shouldShowFloatingChat && (
                <FloatingChatButton onClick={() => setIsChatboxOpen(!isChatboxOpen)} />
            )}

            {shouldShowFloatingChat && (
                <ChatboxWidget
                    isOpen={isChatboxOpen}
                    onClose={() => setIsChatboxOpen(false)}
                    initialMessage={initialChatMessage}
                />
            )}
        </div>
    );
};

export default MainLayout;
