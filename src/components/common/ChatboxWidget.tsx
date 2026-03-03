import React, { useState, useEffect, useRef } from 'react';
import { Send, MessageCircle, Loader2, X, Minimize2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import chatApi from '../../api/chatApi';
import type { Conversation, Message } from '../../types';
import './ChatboxWidget.css';

interface ChatboxWidgetProps {
    isOpen: boolean;
    onClose: () => void;
    initialMessage?: string;
}

const ChatboxWidget: React.FC<ChatboxWidgetProps> = ({ isOpen, onClose, initialMessage }) => {
    const { currentUser } = useAuth();
    const [conversation, setConversation] = useState<Conversation | null>(null);
    const [messageInput, setMessageInput] = useState(initialMessage || '');
    const [loading, setLoading] = useState(true);
    const [sending, setSending] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');
    const [isMinimized, setIsMinimized] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    // Scroll to bottom of messages
    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        if (isOpen && initialMessage) {
            setMessageInput(initialMessage);
        }
    }, [isOpen, initialMessage]);

    // Load conversation and setup websocket on open
    useEffect(() => {
        if (!isOpen) {
            return;
        }

        if (!currentUser) {
            setConversation(null);
            setLoading(false);
            setErrorMessage('Vui lòng đăng nhập để sử dụng chat realtime.');
            return;
        }

        let active = true;

        const loadConversation = async () => {
            try {
                setLoading(true);
                setErrorMessage('');
                await chatApi.ensureConnected();
                const data = await chatApi.getConversation(currentUser.id);
                if (active) {
                    setConversation(data);
                }
            } catch (error) {
                console.error('Failed to load realtime conversation:', error);
                if (active) {
                    setErrorMessage('Không thể kết nối realtime chat.');
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        };

        loadConversation();

        return () => {
            active = false;
        };
    }, [isOpen, currentUser]);

    // Realtime receive messages
    useEffect(() => {
        if (!isOpen || !conversation) {
            return;
        }

        const unsubscribe = chatApi.subscribeMessages((incomingMessage) => {
            setConversation((prevConversation) => {
                if (!prevConversation || incomingMessage.conversationId !== prevConversation.id) {
                    return prevConversation;
                }

                const alreadyExists = prevConversation.messages.some((msg) => msg.id === incomingMessage.id);
                if (alreadyExists) {
                    return prevConversation;
                }

                return {
                    ...prevConversation,
                    messages: [...prevConversation.messages, incomingMessage],
                    lastMessageAt: incomingMessage.timestamp
                };
            });
        });

        return unsubscribe;
    }, [isOpen, conversation?.id]);

    // Scroll to bottom when messages change
    useEffect(() => {
        if (!isMinimized) {
            scrollToBottom();
        }
    }, [conversation?.messages, isMinimized]);

    // Handle send message
    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!messageInput.trim() || sending || !conversation) {
            return;
        }

        try {
            setSending(true);
            await chatApi.sendMessage(messageInput, currentUser?.id);
            setMessageInput('');
        } catch (error) {
            console.error('Failed to send message:', error);
            setErrorMessage('Gửi tin nhắn thất bại.');
        } finally {
            setSending(false);
        }
    };

    // Format timestamp
    const formatTime = (timestamp: string) => {
        const date = new Date(timestamp);
        const now = new Date();
        const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);

        if (diffInHours < 24) {
            return date.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
        } else if (diffInHours < 48) {
            return 'Hôm qua ' + date.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
        } else {
            return date.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' }) + ' ' +
                date.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
        }
    };

    // Check if message is from current user
    const isMyMessage = (message: Message) => {
        if (currentUser) {
            return message.senderId === currentUser.id;
        }
        return message.sender.role === 'Customer';
    };

    if (!isOpen) {
        return null;
    }

    return (
        <div className={`chatbox-widget ${isMinimized ? 'chatbox-widget--minimized' : ''}`}>
            {/* Header */}
            <div className="chatbox-widget__header">
                <div className="chatbox-widget__header-info">
                    <div className="chatbox-widget__header-avatar">
                        <MessageCircle size={20} />
                    </div>
                    <div className="chatbox-widget__header-text">
                        <h3>Hỗ trợ khách hàng</h3>
                        <span className="chatbox-widget__status">●  Trực tuyến</span>
                    </div>
                </div>
                <div className="chatbox-widget__header-actions">
                    <button
                        className="chatbox-widget__header-btn"
                        onClick={() => setIsMinimized(!isMinimized)}
                        aria-label="Minimize"
                    >
                        <Minimize2 size={18} />
                    </button>
                    <button
                        className="chatbox-widget__header-btn"
                        onClick={onClose}
                        aria-label="Close"
                    >
                        <X size={18} />
                    </button>
                </div>
            </div>

            {/* Messages Area */}
            {!isMinimized && (
                <>
                    <div className="chatbox-widget__messages">
                        {loading ? (
                            <div className="chatbox-widget__loading">
                                <Loader2 className="chatbox-widget__loading-icon" size={32} />
                                <p>Đang tải...</p>
                            </div>
                        ) : errorMessage ? (
                            <div className="chatbox-widget__empty">
                                <p>{errorMessage}</p>
                            </div>
                        ) : conversation?.messages.length === 0 ? (
                            <div className="chatbox-widget__empty">
                                <MessageCircle size={48} />
                                <p>Gửi tin nhắn để bắt đầu</p>
                            </div>
                        ) : (
                            <div className="chatbox-widget__messages-list">
                                {conversation?.messages.map((message) => (
                                    <div
                                        key={message.id}
                                        className={`chatbox-message ${isMyMessage(message) ? 'chatbox-message--sent' : 'chatbox-message--received'
                                            }`}
                                    >
                                        <div className="chatbox-message__avatar">
                                            {message.sender.avatar ? (
                                                <img src={message.sender.avatar} alt={message.sender.name} />
                                            ) : (
                                                <div className="chatbox-message__avatar-placeholder">
                                                    {message.sender.name.charAt(0).toUpperCase()}
                                                </div>
                                            )}
                                        </div>
                                        <div className="chatbox-message__content">
                                            <div className="chatbox-message__bubble">
                                                {message.content}
                                            </div>
                                            <span className="chatbox-message__time">
                                                {formatTime(message.timestamp)}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                                <div ref={messagesEndRef} />
                            </div>
                        )}
                    </div>

                    {/* Message Input */}
                    <div className="chatbox-widget__input-container">
                        <form className="chatbox-widget__input-form" onSubmit={handleSendMessage}>
                            <input
                                type="text"
                                className="chatbox-widget__input"
                                placeholder="Nhập tin nhắn..."
                                value={messageInput}
                                onChange={(e) => setMessageInput(e.target.value)}
                                disabled={sending || loading || !currentUser}
                            />
                            <button
                                type="submit"
                                className="chatbox-widget__send-button"
                                disabled={!messageInput.trim() || sending || loading || !currentUser}
                            >
                                {sending ? (
                                    <Loader2 className="chatbox-widget__send-icon--loading" size={18} />
                                ) : (
                                    <Send size={18} />
                                )}
                            </button>
                        </form>
                    </div>
                </>
            )}
        </div>
    );
};

export default ChatboxWidget;
