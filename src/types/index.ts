// Product types matching backend entities
export interface Product {
    id: number;
    sku: string;
    name: string;
    description: string;
    price: number;
    imageUrl: string;
    stockQuantity: number;
    categoryId: number;
    category?: Category;
    status: ProductStatus;
    createdAt: string;
    updatedAt: string;
    discountPercent?: number; // For UI display
    detailedDescription?: string; // HTML content for rich description
}

export interface Category {
    id: number;
    name: string;
    description: string;
    products?: Product[];
    icon?: string; // For UI display
}

export const UserRole = {
    Admin: 'Admin',
    Customer: 'Customer'
} as const;

export type UserRole = typeof UserRole[keyof typeof UserRole];

export interface User {
    id: number;
    fullName: string;
    email: string;
    phone?: string;
    userName: string;
    roleId: number;
    role?: Role;
    roleName?: UserRole; // For direct role access
    status: UserStatus;
    createdAt: string;
    avatar?: string; // Profile picture URL
    emailConfirmed?: boolean;
    profileCompleted?: boolean;
}

export interface Role {
    id: number;
    name: string;
}

export interface CartItem {
    id: number;
    productId: number;
    product: Product;
    quantity: number;
    price: number;
}

export interface Cart {
    id: number;
    userId: number;
    cartItems: CartItem[];
    createdAt: string;
    updatedAt: string;
}

export interface Order {
    id: number;
    userId: number;
    totalAmount: number;
    note?: string;
    status: OrderStatus;
    orderItems: OrderItem[];
    orderDate: string;
    createdAt: string;
}

export interface OrderItem {
    id: number;
    orderId: number;
    productId: number;
    product: Product;
    quantity: number;
    price: number;
}

// Enums matching backend
export const ProductStatus = {
    Active: 'Active',
    Inactive: 'Inactive',
    OutOfStock: 'OutOfStock'
} as const;

export type ProductStatus = typeof ProductStatus[keyof typeof ProductStatus];

export const UserStatus = {
    Active: 'Active',
    Inactive: 'Inactive',
    Banned: 'Banned'
} as const;

export type UserStatus = typeof UserStatus[keyof typeof UserStatus];

export const OrderStatus = {
    Pending: 'Pending',
    Processing: 'Processing',
    Completed: 'Completed',
    Cancelled: 'Cancelled'
} as const;

export type OrderStatus = typeof OrderStatus[keyof typeof OrderStatus];

// Chat types
export interface ChatUser {
    id: number;
    name: string;
    avatar?: string;
    role: 'Admin' | 'Customer';
}

export interface Message {
    id: number;
    conversationId: number;
    senderId: number;
    sender: ChatUser;
    content: string;
    timestamp: string;
    isRead: boolean;
}

export interface Conversation {
    id: number;
    userId: number;
    adminId?: number;
    messages: Message[];
    lastMessageAt: string;
    unreadCount: number;
}

export interface ConversationSummary {
    conversationId: number;
    otherUser: ChatUser;
    lastMessage?: Message;
    lastMessageAt: string;
    unreadCount: number;
}

// Blog types
export interface BlogPost {
    id: number;
    title: string;
    slug: string;
    content: string;
    thumbnailUrl?: string;
    status: BlogPostStatus;
    isDeleted: boolean;
    authorId: number;
    author?: User;
    createdAt: string;
    updatedAt: string;
    blogPostProducts?: BlogPostProduct[];
    comments?: BlogComment[];
}

export interface BlogComment {
    id: number;
    blogPostId: number;
    userId: number;
    user?: User;
    content: string;
    isApproved: boolean;
    createdAt: string;
    updatedAt?: string;
    parentCommentId?: number;
    replies?: BlogComment[];
}

export interface BlogPostProduct {
    id: number;
    blogPostId: number;
    productId: number;
    product?: Product;
}

export const BlogPostStatus = {
    Draft: 'Draft',
    Published: 'Published'
} as const;
export type BlogPostStatus = typeof BlogPostStatus[keyof typeof BlogPostStatus];

export interface PaginatedResponse<T> {
    items: T[];
    totalCount: number;
    page: number;
    pageSize: number;
}

