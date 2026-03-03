import apiClient from './apiConfig';
import type { User } from '../types';

const userApi = {
    // Get current user (requires authentication)
    getCurrentUser: async (): Promise<User> => {
        const response = await apiClient.get<User>('/User/me');
        return response.data;
    },

    // Get user by ID (requires authentication)
    getUserById: async (id: number): Promise<User> => {
        const response = await apiClient.get<User>(`/User/GetUser${id}`);
        return response.data;
    },

    // Get all users (Admin only)
    getAllUsers: async (): Promise<User[]> => {
        const response = await apiClient.get<User[]>('/User/GetAllUser');
        return response.data;
    },

    // Update user (requires authentication)
    updateUser: async (user: User): Promise<{ message: string }> => {
        const response = await apiClient.put('/User/UpdateUser', user);
        return response.data;
    },

    completeProfile: async (data: { fullName: string; phone?: string; password: string }): Promise<{ message: string }> => {
        const response = await apiClient.put('/User/CompleteProfile', data);
        return response.data;
    },
};

export default userApi;
