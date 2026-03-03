import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Loader2, MessageCircle, Send, UserRound } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import chatApi from '../api/chatApi';
import type { Conversation, ConversationSummary, Message } from '../types';
import './ChatPage.css';

const formatShortTime = (timestamp: string): string => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const oneDay = 24 * 60 * 60 * 1000;

    if (diff < oneDay) {
        return date.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
    }

    return date.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' });
};

const formatMessageTime = (timestamp: string): string => {
    return new Date(timestamp).toLocaleString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
    });
};

const getFallbackOtherUser = (
    conversation: Conversation,
    currentUserId?: number,
    preferredOtherUser?: ConversationSummary['otherUser']
): ConversationSummary['otherUser'] => {
    if (preferredOtherUser) {
        return preferredOtherUser;
    }

    const otherSender = conversation.messages.find((message) => message.senderId !== currentUserId)?.sender;
    if (otherSender) {
        return otherSender;
    }

    return {
        id: conversation.adminId ?? 0,
        name: 'Admin Support',
        role: 'Admin'
    };
};

const ChatPage: React.FC = () => {
    const { currentUser } = useAuth();
    const navigate = useNavigate();
    const [conversationList, setConversationList] = useState<ConversationSummary[]>([]);
    const [activeConversationId, setActiveConversationId] = useState<number | null>(null);
    const [conversation, setConversation] = useState<Conversation | null>(null);
    const [messageInput, setMessageInput] = useState('');
    const [listLoading, setListLoading] = useState(true);
    const [conversationLoading, setConversationLoading] = useState(false);
    const [sending, setSending] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const isAdmin = currentUser?.roleName === 'Admin';

    const activeSummary = useMemo(
        () => conversationList.find((item) => item.conversationId === activeConversationId) || null,
        [conversationList, activeConversationId]
    );

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    const loadConversation = useCallback(async (summary?: ConversationSummary) => {
        try {
            setConversationLoading(true);
            setErrorMessage('');

            const data = await chatApi.getConversation(summary?.otherUser.id);
            setConversation(data);

            const lastMessage = data.messages.length > 0
                ? data.messages[data.messages.length - 1]
                : undefined;
            const fallbackSummary: ConversationSummary = {
                conversationId: data.id,
                otherUser: getFallbackOtherUser(data, currentUser?.id, summary?.otherUser),
                lastMessage,
                lastMessageAt: lastMessage?.timestamp ?? data.lastMessageAt ?? new Date().toISOString(),
                unreadCount: 0
            };
            const nextSummary = chatApi.getActiveConversationSummary() ?? fallbackSummary;

            setConversationList([{ ...nextSummary, unreadCount: 0 }]);
            setActiveConversationId(nextSummary.conversationId);

            if (data.id) {
                await chatApi.markConversationAsRead(data.id);
            }
        } catch (error) {
            console.error('Failed to load realtime conversation:', error);
            setErrorMessage('Không thể kết nối realtime chat.');
        } finally {
            setConversationLoading(false);
        }
    }, [currentUser?.id]);

    useEffect(() => {
        if (isAdmin) {
            navigate('/admin/messages', { replace: true });
        }
    }, [isAdmin, navigate]);

    useEffect(() => {
        if (isAdmin) {
            setConversation(null);
            setConversationList([]);
            setActiveConversationId(null);
            setListLoading(false);
            return;
        }

        if (!currentUser) {
            setConversation(null);
            setConversationList([]);
            setActiveConversationId(null);
            setListLoading(false);
            setErrorMessage('Vui lòng đăng nhập để sử dụng chat realtime.');
            return;
        }

        let active = true;

        const init = async () => {
            try {
                setListLoading(true);
                setConversation(null);
                setConversationList([]);
                setActiveConversationId(null);
                await chatApi.ensureConnected();
                if (!active) {
                    return;
                }
                await loadConversation();
            } catch (error) {
                console.error('Failed to initialize customer chat page:', error);
                if (active) {
                    setErrorMessage('Không thể kết nối realtime chat.');
                }
            } finally {
                if (active) {
                    setListLoading(false);
                }
            }
        };

        void init();

        return () => {
            active = false;
        };
    }, [currentUser?.id, isAdmin, loadConversation]);

    useEffect(() => {
        if (!currentUser || isAdmin) {
            return;
        }

        const unsubscribe = chatApi.subscribeMessages((incomingMessage) => {
            const isCurrentUserSender = currentUser ? incomingMessage.senderId === currentUser.id : false;

            setConversationList((prevList) => {
                const currentSummary = prevList[0] ?? chatApi.getActiveConversationSummary();
                if (!currentSummary || currentSummary.conversationId !== incomingMessage.conversationId) {
                    return prevList;
                }

                const shouldIncreaseUnread =
                    !isCurrentUserSender &&
                    currentSummary.conversationId !== activeConversationId;

                return [{
                    ...currentSummary,
                    lastMessage: incomingMessage,
                    lastMessageAt: incomingMessage.timestamp,
                    unreadCount: shouldIncreaseUnread ? currentSummary.unreadCount + 1 : 0
                }];
            });

            if (incomingMessage.conversationId === activeConversationId) {
                if (!isCurrentUserSender && activeConversationId) {
                    void chatApi.markConversationAsRead(activeConversationId).catch((error) => {
                        console.error('Failed to mark conversation as read:', error);
                    });
                }

                setConversation((prevConversation) => {
                    if (!prevConversation) {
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
            }
        });

        return unsubscribe;
    }, [activeConversationId, currentUser, isAdmin]);

    useEffect(() => {
        scrollToBottom();
    }, [conversation?.messages]);

    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!messageInput.trim() || sending || !activeConversationId) {
            return;
        }

        try {
            setSending(true);
            await chatApi.sendMessage(messageInput);
            setMessageInput('');
        } catch (error) {
            console.error('Failed to send message:', error);
            setErrorMessage('Gửi tin nhắn thất bại.');
        } finally {
            setSending(false);
        }
    };

    const isMyMessage = (message: Message) => {
        return currentUser ? message.senderId === currentUser.id : false;
    };

    const panelUserName = activeSummary?.otherUser.name || 'Admin Support';
    const panelUserAvatar = activeSummary?.otherUser.avatar;

    return (
        <div className="customer-messages-page">
            <Helmet>
                <title>Tin nhắn hỗ trợ | Kho Tài Khoản</title>
            </Helmet>

            <div className="container">
                <div className="customer-messages-page__header">
                    <h1>
                        <MessageCircle size={34} />
                        Chat với Admin
                    </h1>
                    <p>Trao đổi trực tiếp với bộ phận hỗ trợ khi bạn cần.</p>
                </div>

                <div className="customer-messages">
                    <aside className="customer-messages__sidebar">
                        <div className="customer-messages__sidebar-title">Hội thoại</div>

                        {listLoading ? (
                            <div className="customer-messages__loading">
                                <Loader2 size={22} className="customer-messages__spin" />
                                <span>Đang tải danh sách...</span>
                            </div>
                        ) : conversationList.length === 0 ? (
                            <div className="customer-messages__empty">
                                <MessageCircle size={36} />
                                <p>Chưa có hội thoại nào.</p>
                            </div>
                        ) : (
                            <div className="customer-messages__conversation-list">
                                {conversationList.map((item) => (
                                    <button
                                        key={item.conversationId}
                                        className={`customer-messages__conversation-item ${item.conversationId === activeConversationId ? 'active' : ''}`}
                                        onClick={() => {
                                            if (item.conversationId !== activeConversationId) {
                                                setActiveConversationId(item.conversationId);
                                                void loadConversation(item);
                                            }
                                        }}
                                    >
                                        <div className="customer-messages__conversation-avatar">
                                            {item.otherUser.avatar ? (
                                                <img src={item.otherUser.avatar} alt={item.otherUser.name} />
                                            ) : (
                                                <UserRound size={18} />
                                            )}
                                        </div>
                                        <div className="customer-messages__conversation-main">
                                            <div className="customer-messages__conversation-head">
                                                <strong>{item.otherUser.name}</strong>
                                                <span>{formatShortTime(item.lastMessageAt)}</span>
                                            </div>
                                            <div className="customer-messages__conversation-preview">
                                                {item.lastMessage?.content || 'Chưa có tin nhắn'}
                                            </div>
                                        </div>
                                        {item.unreadCount > 0 && (
                                            <span className="customer-messages__unread-badge">
                                                {item.unreadCount > 99 ? '99+' : item.unreadCount}
                                            </span>
                                        )}
                                    </button>
                                ))}
                            </div>
                        )}
                    </aside>

                    <section className="customer-messages__panel">
                        {!conversation ? (
                            <div className="customer-messages__empty-panel">
                                <MessageCircle size={56} />
                                <h3>Chọn một hội thoại</h3>
                                <p>Chọn bên trái để xem nội dung tin nhắn.</p>
                            </div>
                        ) : (
                            <>
                                <div className="customer-messages__panel-header">
                                    <div className="customer-messages__panel-user">
                                        <div className="customer-messages__panel-avatar">
                                            {panelUserAvatar ? (
                                                <img src={panelUserAvatar} alt={panelUserName} />
                                            ) : (
                                                <UserRound size={20} />
                                            )}
                                        </div>
                                        <div>
                                            <h3>{panelUserName}</h3>
                                            <p>Hỗ trợ trực tuyến</p>
                                        </div>
                                    </div>
                                </div>

                                {errorMessage && (
                                    <div className="customer-messages__error">{errorMessage}</div>
                                )}

                                <div className="customer-messages__messages">
                                    {conversationLoading ? (
                                        <div className="customer-messages__loading">
                                            <Loader2 size={22} className="customer-messages__spin" />
                                            <span>Đang tải tin nhắn...</span>
                                        </div>
                                    ) : conversation.messages.length ? (
                                        <div className="customer-messages__message-list">
                                            {conversation.messages.map((message) => (
                                                <div
                                                    key={message.id}
                                                    className={`customer-messages__message ${isMyMessage(message) ? 'mine' : 'theirs'}`}
                                                >
                                                    <div className="customer-messages__message-bubble">
                                                        <div className="customer-messages__message-content">{message.content}</div>
                                                        <div className="customer-messages__message-time">
                                                            {formatMessageTime(message.timestamp)}
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                            <div ref={messagesEndRef} />
                                        </div>
                                    ) : (
                                        <div className="customer-messages__empty-panel">
                                            <MessageCircle size={42} />
                                            <p>Hãy gửi tin nhắn đầu tiên để bắt đầu.</p>
                                        </div>
                                    )}
                                </div>

                                <form className="customer-messages__composer" onSubmit={handleSendMessage}>
                                    <input
                                        type="text"
                                        value={messageInput}
                                        onChange={(e) => setMessageInput(e.target.value)}
                                        placeholder="Nhập tin nhắn..."
                                        disabled={sending || conversationLoading}
                                    />
                                    <button
                                        type="submit"
                                        disabled={!messageInput.trim() || sending || conversationLoading}
                                    >
                                        {sending ? <Loader2 size={18} className="customer-messages__spin" /> : <Send size={18} />}
                                        <span>{sending ? 'Đang gửi' : 'Gửi'}</span>
                                    </button>
                                </form>
                            </>
                        )}
                    </section>
                </div>
            </div>
        </div>
    );
};

export default ChatPage;
