import apiClient from './apiConfig';

export type OrderStatus =
    | 'pending'
    | 'paid'
    | 'processing'
    | 'completed'
    | 'cancelled'
    | 'Pending'
    | 'Paid'
    | 'Processing'
    | 'Completed'
    | 'Cancelled';

export interface Order {
    id: number;
    userId: number;
    customerName?: string;
    customerEmail?: string;
    customerPhone?: string;
    totalAmount: number;
    status: OrderStatus | string;
    paymentMethod?: 'bank_transfer' | string;
    paymentContent?: string;
    createdAt?: string;
    orderDate?: string;
    note?: string;
    items?: OrderItem[];
    products?: OrderItem[];
    paidAt?: string;
}

export interface OrderItem {
    id: number;
    orderId: number;
    productId: number;
    productName: string;
    quantity: number;
    price: number;
}

export interface CreateOrderRequest {
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    products: Array<{
        productId: number;
        productName: string;
        quantity: number;
        price: number;
    }>;
    totalAmount: number;
    paymentMethod: 'bank_transfer';
    paymentContent: string;
}

const orderApi = {

    // Create new order
    createOrder: async (orderData: CreateOrderRequest): Promise<Order> => {
        const response = await apiClient.post<Order>('/Order/create', orderData);
        return response.data;
    },

    // Get order by ID
    getOrderById: async (id: string | number): Promise<Order> => {
        const response = await apiClient.get<Order>(`/Order/${id}`);
        return response.data;
    },

    // Update order status
    updateOrderStatus: async (id: string | number, status: OrderStatus): Promise<Order> => {
        const response = await apiClient.put<Order>(`/Order/${id}/status`, { status });
        return response.data;
    },

    // Get all orders
    getAllOrders: async (): Promise<Order[]> => {
        const response = await apiClient.get<Order[]>('/Order');
        return response.data;
    },

    // Get user's orders
    getUserOrders: async (userId: number): Promise<Order[]> => {
        const response = await apiClient.get<Order[]>(`/Order/user/${userId}`);
        return response.data;
    },

    // Delete order (Admin only)
    deleteOrder: async (id: number): Promise<void> => {
        await apiClient.delete(`/Order/${id}`);
    }
};

export default orderApi;
