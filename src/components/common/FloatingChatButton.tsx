import React, { useState, useEffect } from 'react';
import { MessageCircle } from 'lucide-react';
import './FloatingChatButton.css';
import chatApi from '../../api/chatApi';

interface FloatingChatButtonProps {
    onClick: () => void;
}

const FloatingChatButton: React.FC<FloatingChatButtonProps> = ({ onClick }) => {
    const [unreadCount, setUnreadCount] = useState(0);

    useEffect(() => {
        // Fetch unread message count
        const fetchUnreadCount = async () => {
            try {
                const count = await chatApi.getUnreadCount();
                setUnreadCount(count);
            } catch (error) {
                console.error('Failed to fetch unread count:', error);
            }
        };

        fetchUnreadCount();
        // Poll for new messages every 30 seconds
        const interval = setInterval(fetchUnreadCount, 30000);

        return () => clearInterval(interval);
    }, []);

    return (
        <button
            className="floating-chat-button"
            onClick={onClick}
            aria-label="Open chat"
        >
            <MessageCircle size={28} />
            {unreadCount > 0 && (
                <span className="floating-chat-button__badge">
                    {unreadCount > 99 ? '99+' : unreadCount}
                </span>
            )}
        </button>
    );
};

export default FloatingChatButton;
