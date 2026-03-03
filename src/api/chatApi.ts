import { API_BASE_URL } from './apiConfig';
import type { ChatUser, Conversation, ConversationSummary, Message, User } from '../types';

interface HubMessagePayload {
    id?: number;
    conversationId?: number;
    senderId?: number;
    content?: string;
    timestamp?: string;
    isRead?: boolean;
    // Legacy fields from older hub payload
    fromUserId?: number;
    text?: string;
    sentAt?: string;
}

interface HubBootstrapPayload {
    conversationId: number;
    otherUser: {
        id: number;
        name?: string;
        avatar?: string;
        role?: 'Admin' | 'Customer' | string;
    };
    messages: HubMessagePayload[];
}

interface HubConversationSummaryPayload {
    conversationId: number;
    otherUser: {
        id: number;
        name?: string;
        avatar?: string;
        role?: 'Admin' | 'Customer' | string;
    };
    lastMessage?: HubMessagePayload | null;
    lastMessageAt?: string;
    unreadCount?: number;
}

interface SignalRHubConnection {
    state: number;
    start(): Promise<void>;
    stop(): Promise<void>;
    on(methodName: string, callback: (...args: unknown[]) => void): void;
    onreconnected(callback: (() => void | Promise<void>) | null): void;
    invoke<T = unknown>(methodName: string, ...args: unknown[]): Promise<T>;
}

interface SignalRHubConnectionBuilder {
    withUrl(
        url: string,
        options: {
            accessTokenFactory: () => string;
            transport?: number;
            skipNegotiation?: boolean;
        }
    ): SignalRHubConnectionBuilder;
    withAutomaticReconnect(retryDelays: number[]): SignalRHubConnectionBuilder;
    configureLogging(logLevel: number): SignalRHubConnectionBuilder;
    build(): SignalRHubConnection;
}

interface SignalRClient {
    HubConnectionBuilder: new () => SignalRHubConnectionBuilder;
    HubConnectionState: {
        Connected: number;
    };
    LogLevel: {
        Warning: number;
    };
    HttpTransportType: {
        WebSockets: number;
    };
}

declare global {
    interface Window {
        signalR?: SignalRClient;
    }
}

type MessageSubscriber = (message: Message) => void;

const ADMIN_ROLE = 'Admin';
const CUSTOMER_ROLE = 'Customer';
const SIGNALR_CDN_URL = 'https://cdnjs.cloudflare.com/ajax/libs/microsoft-signalr/8.0.7/signalr.min.js';
const LOCAL_CHAT_CONVERSATION_ID_KEY_PREFIX = 'chatConversationId';
const LOCAL_DEFAULT_SUPPORT_ID = Number(import.meta.env.VITE_SUPPORT_USER_ID || 1);

const hubBaseUrl = API_BASE_URL.replace(/\/api\/?$/, '');
const chatHubUrl = `${hubBaseUrl}/hubs/chat`;

let signalRLoadPromise: Promise<SignalRClient> | null = null;
let signalRClient: SignalRClient | null = null;
let connection: SignalRHubConnection | null = null;
let connectionStartPromise: Promise<SignalRHubConnection> | null = null;
let activeConversation: Conversation | null = null;
let currentUserCache: ChatUser | null = null;
let otherUserCache: ChatUser | null = null;
let unreadCount = 0;
let activeSessionUserId: number | null = null;
let activeSessionToken: string | null = null;

const messageSubscribers = new Set<MessageSubscriber>();

const getConversationStorageKey = (userId?: number): string => {
    if (typeof userId === 'number' && userId > 0) {
        return `${LOCAL_CHAT_CONVERSATION_ID_KEY_PREFIX}:${userId}`;
    }

    return LOCAL_CHAT_CONVERSATION_ID_KEY_PREFIX;
};

const clearConversationStorage = (): void => {
    const keysToRemove: string[] = [];

    for (let i = 0; i < localStorage.length; i += 1) {
        const key = localStorage.key(i);
        if (!key) {
            continue;
        }

        if (
            key === LOCAL_CHAT_CONVERSATION_ID_KEY_PREFIX ||
            key.startsWith(`${LOCAL_CHAT_CONVERSATION_ID_KEY_PREFIX}:`)
        ) {
            keysToRemove.push(key);
        }
    }

    keysToRemove.forEach((key) => localStorage.removeItem(key));
};

const resetRuntimeState = (): void => {
    activeConversation = null;
    currentUserCache = null;
    otherUserCache = null;
    unreadCount = 0;
    activeSessionUserId = null;
    activeSessionToken = null;
};

const resetSessionInternal = async (clearConversationCache: boolean): Promise<void> => {
    const starting = connectionStartPromise;
    connectionStartPromise = null;

    if (starting) {
        try {
            await starting;
        } catch {
            // Ignore start errors while forcing a fresh session.
        }
    }

    if (connection) {
        try {
            await connection.stop();
        } catch {
            // Ignore stop errors while forcing a fresh session.
        } finally {
            connection = null;
        }
    }

    resetRuntimeState();

    if (clearConversationCache) {
        clearConversationStorage();
    }
};

const normalizeTimestamp = (timestamp?: string): string => {
    if (!timestamp) {
        return new Date().toISOString();
    }

    const parsed = new Date(timestamp);
    return Number.isNaN(parsed.getTime()) ? new Date().toISOString() : parsed.toISOString();
};

const normalizeHubMessage = (payload: HubMessagePayload): Required<Pick<Message, 'conversationId' | 'senderId' | 'content' | 'timestamp' | 'isRead'>> & { id?: number } => {
    return {
        id: payload.id,
        conversationId: payload.conversationId ?? 0,
        senderId: payload.senderId ?? payload.fromUserId ?? 0,
        content: payload.content ?? payload.text ?? '',
        timestamp: normalizeTimestamp(payload.timestamp ?? payload.sentAt),
        isRead: Boolean(payload.isRead)
    };
};

const normalizeRole = (role?: string): 'Admin' | 'Customer' => {
    return role === ADMIN_ROLE ? ADMIN_ROLE : CUSTOMER_ROLE;
};

const loadSignalRClient = async (): Promise<SignalRClient> => {
    if (signalRClient) {
        return signalRClient;
    }

    if (window.signalR) {
        signalRClient = window.signalR;
        return signalRClient;
    }

    if (signalRLoadPromise) {
        return signalRLoadPromise;
    }

    signalRLoadPromise = new Promise<SignalRClient>((resolve, reject) => {
        const existingScript = document.querySelector(
            'script[data-signalr-client="true"]'
        ) as HTMLScriptElement | null;

        if (existingScript) {
            existingScript.addEventListener('load', () => {
                if (window.signalR) {
                    signalRClient = window.signalR;
                    resolve(signalRClient);
                } else {
                    reject(new Error('SignalR client script loaded but window.signalR is missing.'));
                }
            });
            existingScript.addEventListener('error', () => {
                reject(new Error('Failed to load SignalR client script.'));
            });
            return;
        }

        const script = document.createElement('script');
        script.src = SIGNALR_CDN_URL;
        script.async = true;
        script.defer = true;
        script.setAttribute('data-signalr-client', 'true');

        script.onload = () => {
            if (window.signalR) {
                signalRClient = window.signalR;
                resolve(signalRClient);
            } else {
                reject(new Error('SignalR client script loaded but window.signalR is missing.'));
            }
        };

        script.onerror = () => {
            reject(new Error('Failed to load SignalR client script.'));
        };

        document.head.appendChild(script);
    }).finally(() => {
        signalRLoadPromise = null;
    });

    return signalRLoadPromise;
};

const tryGetCurrentUser = (): User | null => {
    try {
        const raw = localStorage.getItem('currentUser');
        if (!raw) {
            return null;
        }
        return JSON.parse(raw) as User;
    } catch {
        return null;
    }
};

const mapCurrentUserToChatUser = (user: User | null): ChatUser => {
    if (!user) {
        return {
            id: 0,
            name: 'Bạn',
            role: CUSTOMER_ROLE
        };
    }

    return {
        id: user.id,
        name: user.fullName || user.userName || 'Bạn',
        avatar: user.avatar,
        role: user.roleName === ADMIN_ROLE ? ADMIN_ROLE : CUSTOMER_ROLE
    };
};

const buildFallbackOtherUser = (currentUser: ChatUser): ChatUser => {
    if (currentUser.role === ADMIN_ROLE) {
        return {
            id: Number(import.meta.env.VITE_DEFAULT_CUSTOMER_ID || 2),
            name: 'Khách hàng',
            role: CUSTOMER_ROLE
        };
    }

    return {
        id: LOCAL_DEFAULT_SUPPORT_ID,
        name: 'Admin Support',
        role: ADMIN_ROLE
    };
};

const getMessageSender = (senderId: number): ChatUser => {
    if (currentUserCache && senderId === currentUserCache.id) {
        return currentUserCache;
    }
    if (otherUserCache && senderId === otherUserCache.id) {
        return otherUserCache;
    }
    return {
        id: senderId,
        name: `User ${senderId}`,
        role: CUSTOMER_ROLE
    };
};

const mapHubPayloadToMessage = (payload: HubMessagePayload): Message => {
    const normalized = normalizeHubMessage(payload);

    return {
        id: normalized.id ?? Date.now(),
        conversationId: normalized.conversationId,
        senderId: normalized.senderId,
        sender: getMessageSender(normalized.senderId),
        content: normalized.content,
        timestamp: normalized.timestamp,
        isRead: normalized.isRead
    };
};

const emitMessage = (message: Message) => {
    messageSubscribers.forEach((subscriber) => subscriber(message));
};

const attachConnectionHandlers = (hubConnection: SignalRHubConnection) => {
    hubConnection.on('ReceiveMessage', (payloadRaw: unknown) => {
        const payload = payloadRaw as HubMessagePayload;
        const normalizedPayload = normalizeHubMessage(payload);
        const message = mapHubPayloadToMessage(payload);

        if (activeConversation && activeConversation.id === normalizedPayload.conversationId) {
            const alreadyExists = activeConversation.messages.some((m) => m.id === message.id);
            if (!alreadyExists) {
                activeConversation = {
                    ...activeConversation,
                    messages: [...activeConversation.messages, message],
                    lastMessageAt: message.timestamp
                };
            }
        }

        if (!currentUserCache || message.senderId !== currentUserCache.id) {
            unreadCount += 1;
        }

        emitMessage(message);
    });

    hubConnection.onreconnected(async () => {
        if (activeConversation && otherUserCache) {
            try {
                await hubConnection.invoke('JoinConversation', otherUserCache.id);
            } catch (error) {
                console.error('Failed to rejoin conversation after reconnect:', error);
            }
        }
    });
};

const buildConnection = (
    signalR: SignalRClient,
    skipNegotiation: boolean
): SignalRHubConnection => {
    return new signalR.HubConnectionBuilder()
        .withUrl(chatHubUrl, {
            accessTokenFactory: () => localStorage.getItem('accessToken') || '',
            ...(skipNegotiation
                ? {
                    transport: signalR.HttpTransportType.WebSockets,
                    skipNegotiation: true
                }
                : {})
        })
        .withAutomaticReconnect([0, 2000, 5000, 10000])
        .configureLogging(signalR.LogLevel.Warning)
        .build();
};

const ensureConnection = async (): Promise<SignalRHubConnection> => {
    const token = localStorage.getItem('accessToken');
    if (!token) {
        throw new Error('Vui lòng đăng nhập để sử dụng chat realtime.');
    }

    const currentUser = tryGetCurrentUser();
    const sessionUserId = currentUser?.id ?? null;

    const isChangedSession =
        (activeSessionToken !== null && activeSessionToken !== token) ||
        (activeSessionUserId !== null && activeSessionUserId !== sessionUserId);

    if (isChangedSession) {
        await resetSessionInternal(false);
    }

    const signalR = await loadSignalRClient();

    if (
        connection &&
        connection.state === signalR.HubConnectionState.Connected &&
        activeSessionToken === token &&
        activeSessionUserId === sessionUserId
    ) {
        return connection;
    }

    if (connectionStartPromise) {
        return connectionStartPromise;
    }

    if (!connection) {
        connection = buildConnection(signalR, true);
        attachConnectionHandlers(connection);
    }

    connectionStartPromise = connection
        .start()
        .then(() => {
            activeSessionUserId = sessionUserId;
            activeSessionToken = token;
            return connection as SignalRHubConnection;
        })
        .catch(async (error) => {
            console.warn('WebSocket-only SignalR start failed, fallback to negotiate mode:', error);

            try {
                await connection?.stop();
            } catch {
                // ignore stop errors while switching transport mode
            }

            connection = buildConnection(signalR, false);
            attachConnectionHandlers(connection);
            await connection.start();
            activeSessionUserId = sessionUserId;
            activeSessionToken = token;
            return connection;
        })
        .finally(() => {
            connectionStartPromise = null;
        });

    return connectionStartPromise;
};

const buildConversation = (
    conversationId: number,
    currentUser: ChatUser,
    otherUser: ChatUser,
    messages: Message[]
): Conversation => {
    const lastMessageAt = messages.length > 0
        ? messages[messages.length - 1].timestamp
        : new Date().toISOString();

    return {
        id: conversationId,
        userId: currentUser.id,
        adminId: otherUser.role === ADMIN_ROLE ? otherUser.id : undefined,
        messages,
        lastMessageAt,
        unreadCount
    };
};

const mapSummaryPayload = (payload: HubConversationSummaryPayload): ConversationSummary => {
    const otherUser: ChatUser = {
        id: payload.otherUser.id,
        name: payload.otherUser.name?.trim() || 'Người dùng',
        avatar: payload.otherUser.avatar,
        role: normalizeRole(payload.otherUser.role)
    };

    const normalizedLastMessage = payload.lastMessage
        ? normalizeHubMessage({
            ...payload.lastMessage,
            conversationId: payload.conversationId
        })
        : undefined;

    const mappedLastMessage = normalizedLastMessage
        ? (() => {
            const fallbackSender: ChatUser = {
                id: normalizedLastMessage.senderId,
                name: `User ${normalizedLastMessage.senderId}`,
                role: CUSTOMER_ROLE
            };

            const sender: ChatUser =
                currentUserCache && normalizedLastMessage.senderId === currentUserCache.id
                    ? currentUserCache
                    : (normalizedLastMessage.senderId === otherUser.id ? otherUser : fallbackSender);

            return {
                id: normalizedLastMessage.id ?? Date.now(),
                conversationId: payload.conversationId,
                senderId: normalizedLastMessage.senderId,
                sender,
                content: normalizedLastMessage.content,
                timestamp: normalizedLastMessage.timestamp,
                isRead: normalizedLastMessage.isRead
            };
        })()
        : undefined;

    return {
        conversationId: payload.conversationId,
        otherUser,
        lastMessage: mappedLastMessage,
        lastMessageAt: payload.lastMessageAt
            ? normalizeTimestamp(payload.lastMessageAt)
            : (mappedLastMessage?.timestamp ?? new Date().toISOString()),
        unreadCount: payload.unreadCount ?? 0
    };
};

const chatApi = {
    ensureConnected: async (): Promise<void> => {
        await ensureConnection();
    },

    subscribeMessages: (subscriber: MessageSubscriber): (() => void) => {
        messageSubscribers.add(subscriber);
        return () => {
            messageSubscribers.delete(subscriber);
        };
    },

    getConversation: async (otherUserId?: number): Promise<Conversation> => {
        const currentUser = mapCurrentUserToChatUser(tryGetCurrentUser());
        currentUserCache = currentUser;

        const hubConnection = await ensureConnection();

        try {
            const canTargetSpecificUser =
                typeof otherUserId === 'number' &&
                otherUserId > 0 &&
                otherUserId !== currentUser.id;

            const bootstrap = await hubConnection.invoke<HubBootstrapPayload>(
                'GetConversationBootstrap',
                canTargetSpecificUser ? otherUserId : null
            );

            otherUserCache = {
                id: bootstrap.otherUser.id,
                name: bootstrap.otherUser.name?.trim() || 'Người dùng',
                avatar: bootstrap.otherUser.avatar,
                role: normalizeRole(bootstrap.otherUser.role)
            };

            const mappedMessages = bootstrap.messages
                .map(mapHubPayloadToMessage)
                .filter((msg) => msg.conversationId === bootstrap.conversationId);
            activeConversation = buildConversation(
                bootstrap.conversationId,
                currentUser,
                otherUserCache,
                mappedMessages
            );

            localStorage.setItem(
                getConversationStorageKey(currentUser.id),
                String(bootstrap.conversationId)
            );
            unreadCount = 0;
            return activeConversation;
        } catch (error) {
            console.warn('Hub bootstrap not available, fallback to JoinConversation:', error);

            otherUserCache = buildFallbackOtherUser(currentUser);
            await hubConnection.invoke('JoinConversation', otherUserCache.id);

            const fallbackConversationId = Number(localStorage.getItem(getConversationStorageKey(currentUser.id)) || 1);

            activeConversation = buildConversation(
                fallbackConversationId,
                currentUser,
                otherUserCache,
                []
            );
            unreadCount = 0;
            return activeConversation;
        }
    },

    getAdminConversations: async (): Promise<ConversationSummary[]> => {
        const hubConnection = await ensureConnection();
        currentUserCache = mapCurrentUserToChatUser(tryGetCurrentUser());
        const payloads = await hubConnection.invoke<HubConversationSummaryPayload[]>('GetAdminConversationList');
        return payloads.map(mapSummaryPayload);
    },

    sendMessage: async (content: string, userId?: number): Promise<void> => {
        const trimmed = (content || '').trim();
        if (!trimmed) {
            return;
        }

        const hubConnection = await ensureConnection();

        if (!activeConversation) {
            await chatApi.getConversation(userId);
        }

        if (!activeConversation) {
            throw new Error('Không thể xác định conversation để gửi tin nhắn.');
        }

        await hubConnection.invoke(
            'SendMessageToConversation',
            activeConversation.id,
            trimmed
        );
    },

    markConversationAsRead: async (conversationId: number): Promise<void> => {
        if (!conversationId) {
            return;
        }

        const hubConnection = await ensureConnection();
        await hubConnection.invoke('MarkConversationAsRead', conversationId);
        unreadCount = 0;
    },

    markAsRead: async (_messageId: number): Promise<void> => {
        unreadCount = 0;
    },

    getUnreadCount: async (): Promise<number> => {
        return unreadCount;
    },

    getActiveConversationSummary: (): ConversationSummary | null => {
        if (!activeConversation || !otherUserCache) {
            return null;
        }

        const lastMessage = activeConversation.messages.length > 0
            ? activeConversation.messages[activeConversation.messages.length - 1]
            : undefined;

        return {
            conversationId: activeConversation.id,
            otherUser: otherUserCache,
            lastMessage,
            lastMessageAt: activeConversation.lastMessageAt,
            unreadCount
        };
    },

    resetSession: async (): Promise<void> => {
        await resetSessionInternal(true);
    }
};

export default chatApi;
