import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { MessageSquare, Send, Loader2, UserRound } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import chatApi from '../api/chatApi';
import type { Conversation, ConversationSummary, Message } from '../types';
import './AdminMessagesPage.css';

const sortByLastMessage = (items: ConversationSummary[]): ConversationSummary[] => {
    return [...items].sort((a, b) => {
        const ta = new Date(a.lastMessageAt).getTime();
        const tb = new Date(b.lastMessageAt).getTime();
        return tb - ta;
    });
};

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

const MAX_TRACKED_MESSAGE_IDS = 500;

const AdminMessagesPage: React.FC = () => {
    const { currentUser } = useAuth();
    const [conversationList, setConversationList] = useState<ConversationSummary[]>([]);
    const [activeConversationId, setActiveConversationId] = useState<number | null>(null);
    const [conversation, setConversation] = useState<Conversation | null>(null);
    const [messageInput, setMessageInput] = useState('');
    const [listLoading, setListLoading] = useState(true);
    const [conversationLoading, setConversationLoading] = useState(false);
    const [sending, setSending] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');
    const trackedMessageIdsRef = useRef<Set<number>>(new Set());
    const trackedMessageQueueRef = useRef<number[]>([]);

    const activeSummary = useMemo(
        () => conversationList.find((item) => item.conversationId === activeConversationId) || null,
        [conversationList, activeConversationId]
    );

    const shouldProcessIncomingMessage = (message: Message): boolean => {
        if (!message.id || message.id <= 0) {
            return true;
        }

        if (trackedMessageIdsRef.current.has(message.id)) {
            return false;
        }

        trackedMessageIdsRef.current.add(message.id);
        trackedMessageQueueRef.current.push(message.id);

        if (trackedMessageQueueRef.current.length > MAX_TRACKED_MESSAGE_IDS) {
            const oldestMessageId = trackedMessageQueueRef.current.shift();
            if (oldestMessageId !== undefined) {
                trackedMessageIdsRef.current.delete(oldestMessageId);
            }
        }

        return true;
    };

    const fetchConversationList = async () => {
        try {
            setListLoading(true);
            const list = await chatApi.getAdminConversations();
            const sorted = sortByLastMessage(list);
            setConversationList(sorted);

            if (sorted.length === 0) {
                setActiveConversationId(null);
                setConversation(null);
                return;
            }

            if (!activeConversationId || !sorted.some((x) => x.conversationId === activeConversationId)) {
                setActiveConversationId(sorted[0].conversationId);
            }
        } catch (error) {
            console.error('Failed to load admin conversations:', error);
            setErrorMessage('Không thể tải danh sách tin nhắn.');
        } finally {
            setListLoading(false);
        }
    };

    const loadConversationBySummary = async (summary: ConversationSummary) => {
        try {
            setConversationLoading(true);
            setErrorMessage('');
            const data = await chatApi.getConversation(summary.otherUser.id);
            setConversation(data);
            setConversationList((prev) => sortByLastMessage(prev.map((item) => (
                item.conversationId === summary.conversationId
                    ? { ...item, unreadCount: 0, lastMessageAt: data.lastMessageAt }
                    : item
            ))));
        } catch (error) {
            console.error('Failed to load conversation:', error);
            setErrorMessage('Không thể tải cuộc trò chuyện.');
        } finally {
            setConversationLoading(false);
        }
    };

    useEffect(() => {
        let active = true;

        const init = async () => {
            try {
                await chatApi.ensureConnected();
                if (active) {
                    await fetchConversationList();
                }
            } catch (error) {
                console.error('Failed to initialize admin messages page:', error);
                if (active) {
                    setErrorMessage('Không thể kết nối realtime chat.');
                    setListLoading(false);
                }
            }
        };

        init();

        return () => {
            active = false;
        };
    }, []);

    useEffect(() => {
        trackedMessageIdsRef.current.clear();
        trackedMessageQueueRef.current = [];
    }, [currentUser?.id]);

    useEffect(() => {
        if (!activeConversationId) {
            setConversation(null);
            return;
        }

        const summary = conversationList.find((item) => item.conversationId === activeConversationId);
        if (!summary) {
            return;
        }

        loadConversationBySummary(summary);
    }, [activeConversationId]);

    useEffect(() => {
        const unsubscribe = chatApi.subscribeMessages((incomingMessage) => {
            if (!shouldProcessIncomingMessage(incomingMessage)) {
                return;
            }

            const isCurrentUserSender = currentUser ? incomingMessage.senderId === currentUser.id : false;

            setConversationList((prevList) => {
                const exists = prevList.some((item) => item.conversationId === incomingMessage.conversationId);

                if (!exists) {
                    setTimeout(() => {
                        void fetchConversationList();
                    }, 0);
                    return prevList;
                }

                const updated = prevList.map((item) => {
                    if (item.conversationId !== incomingMessage.conversationId) {
                        return item;
                    }

                    const shouldIncreaseUnread =
                        !isCurrentUserSender &&
                        item.conversationId !== activeConversationId;

                    return {
                        ...item,
                        lastMessage: incomingMessage,
                        lastMessageAt: incomingMessage.timestamp,
                        unreadCount: shouldIncreaseUnread ? item.unreadCount + 1 : item.unreadCount
                    };
                });

                return sortByLastMessage(updated);
            });

            if (incomingMessage.conversationId === activeConversationId) {
                if (!isCurrentUserSender && activeConversationId) {
                    void chatApi.markConversationAsRead(activeConversationId).catch((error) => {
                        console.error('Failed to mark conversation as read:', error);
                    });
                    setConversationList((prev) => prev.map((item) => (
                        item.conversationId === activeConversationId
                            ? { ...item, unreadCount: 0 }
                            : item
                    )));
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
    }, [activeConversationId, currentUser?.id]);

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
            console.error('Failed to send admin message:', error);
            setErrorMessage('Gửi tin nhắn thất bại.');
        } finally {
            setSending(false);
        }
    };

    const isMyMessage = (message: Message) => {
        return currentUser ? message.senderId === currentUser.id : false;
    };

    return (
        <div className="admin-messages-page">
            <Helmet>
                <title>Tin nhắn khách hàng | Admin</title>
            </Helmet>

            <div className="container">
                <div className="admin-messages-page__header">
                    <h1>
                        <MessageSquare size={34} />
                        Quản lý tin nhắn khách hàng
                    </h1>
                    <p>Xem danh sách user nhắn vào và phản hồi trực tiếp theo thời gian thực.</p>
                </div>

                <div className="admin-messages">
                    <aside className="admin-messages__sidebar">
                        <div className="admin-messages__sidebar-title">Hội thoại khách hàng</div>

                        {listLoading ? (
                            <div className="admin-messages__loading">
                                <Loader2 size={22} className="spin" />
                                <span>Đang tải danh sách...</span>
                            </div>
                        ) : conversationList.length === 0 ? (
                            <div className="admin-messages__empty-list">
                                <MessageSquare size={38} />
                                <p>Chưa có cuộc trò chuyện nào.</p>
                            </div>
                        ) : (
                            <div className="admin-messages__conversation-list">
                                {conversationList.map((item) => (
                                    <button
                                        key={item.conversationId}
                                        className={`admin-messages__conversation-item ${item.conversationId === activeConversationId ? 'active' : ''}`}
                                        onClick={() => setActiveConversationId(item.conversationId)}
                                    >
                                        <div className="admin-messages__conversation-avatar">
                                            {item.otherUser.avatar ? (
                                                <img src={item.otherUser.avatar} alt={item.otherUser.name} />
                                            ) : (
                                                <UserRound size={18} />
                                            )}
                                        </div>
                                        <div className="admin-messages__conversation-main">
                                            <div className="admin-messages__conversation-head">
                                                <strong>{item.otherUser.name}</strong>
                                                <span>{formatShortTime(item.lastMessageAt)}</span>
                                            </div>
                                            <div className="admin-messages__conversation-preview">
                                                {item.lastMessage?.content || 'Chưa có tin nhắn'}
                                            </div>
                                        </div>
                                        {item.unreadCount > 0 && (
                                            <span className="admin-messages__unread-badge">
                                                {item.unreadCount > 99 ? '99+' : item.unreadCount}
                                            </span>
                                        )}
                                    </button>
                                ))}
                            </div>
                        )}
                    </aside>

                    <section className="admin-messages__panel">
                        {!activeSummary ? (
                            <div className="admin-messages__empty-panel">
                                <MessageSquare size={56} />
                                <h3>Chọn một cuộc trò chuyện</h3>
                                <p>Danh sách user ở cột trái. Chọn để xem và trả lời.</p>
                            </div>
                        ) : (
                            <>
                                <div className="admin-messages__panel-header">
                                    <div className="admin-messages__panel-user">
                                        <div className="admin-messages__panel-avatar">
                                            {activeSummary.otherUser.avatar ? (
                                                <img src={activeSummary.otherUser.avatar} alt={activeSummary.otherUser.name} />
                                            ) : (
                                                <UserRound size={20} />
                                            )}
                                        </div>
                                        <div>
                                            <h3>{activeSummary.otherUser.name}</h3>
                                            <p>ID cuộc trò chuyện: #{activeSummary.conversationId}</p>
                                        </div>
                                    </div>
                                </div>

                                {errorMessage && (
                                    <div className="admin-messages__error">{errorMessage}</div>
                                )}

                                <div className="admin-messages__messages">
                                    {conversationLoading ? (
                                        <div className="admin-messages__loading">
                                            <Loader2 size={22} className="spin" />
                                            <span>Đang tải tin nhắn...</span>
                                        </div>
                                    ) : conversation?.messages.length ? (
                                        <div className="admin-messages__message-list">
                                            {conversation.messages.map((message) => (
                                                <div
                                                    key={message.id}
                                                    className={`admin-messages__message ${isMyMessage(message) ? 'mine' : 'theirs'}`}
                                                >
                                                    <div className="admin-messages__message-bubble">
                                                        <div className="admin-messages__message-content">{message.content}</div>
                                                        <div className="admin-messages__message-time">
                                                            {formatMessageTime(message.timestamp)}
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <div className="admin-messages__empty-panel">
                                            <MessageSquare size={42} />
                                            <p>Chưa có nội dung trong cuộc trò chuyện này.</p>
                                        </div>
                                    )}
                                </div>

                                <form className="admin-messages__composer" onSubmit={handleSendMessage}>
                                    <input
                                        type="text"
                                        value={messageInput}
                                        onChange={(e) => setMessageInput(e.target.value)}
                                        placeholder="Nhập tin nhắn phản hồi cho khách hàng..."
                                        disabled={sending || conversationLoading}
                                    />
                                    <button
                                        type="submit"
                                        disabled={!messageInput.trim() || sending || conversationLoading}
                                    >
                                        {sending ? <Loader2 size={18} className="spin" /> : <Send size={18} />}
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

export default AdminMessagesPage;
