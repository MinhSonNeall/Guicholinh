import apiClient from './apiConfig';

export interface LoginRequest {
    username: string;
    password: string;
}

export interface RegisterRequest {
    username: string;
    email: string;
    password: string;
    fullName: string;
    phoneNumber?: string;
    address?: string;
}

export interface LoginResponse {
    accessToken: string;
    refreshToken: string;
    expiresAt: string;
    needsEmailVerify?: boolean;
    needsProfile?: boolean;
    needsRegistration?: boolean;
    user: {
        id: number;
        userName: string;
        role: string;
        status: number;
    };
}

export interface RefreshTokenRequest {
    token: string;
}

export interface RevokeTokenRequest {
    token: string;
}

export interface VerifyEmailRequest {
    email: string;
    code: string;
}

const authApi = {
    // Login
    login: async (data: LoginRequest): Promise<LoginResponse> => {
        const response = await apiClient.post<LoginResponse>('/Auth/Login', data);
        return response.data;
    },

    // Google Login
    googleLogin: async (idToken: string): Promise<LoginResponse> => {
        const response = await apiClient.post<LoginResponse>('/Auth/Google', { idToken });
        return response.data;
    },

    // Register (Customer only)
    register: async (data: RegisterRequest): Promise<{ message: string }> => {
        const response = await apiClient.post('/Auth/Register', data);
        return response.data;
    },

    // Send verify email
    sendVerifyEmail: async (email: string): Promise<{ message: string }> => {
        const response = await apiClient.post('/Auth/SendVerifyEmail', { email });
        return response.data;
    },

    // Verify email
    verifyEmail: async (data: VerifyEmailRequest): Promise<LoginResponse> => {
        const response = await apiClient.post<LoginResponse>('/Auth/VerifyEmail', data);
        return response.data;
    },

    // Refresh Token
    refreshToken: async (data: RefreshTokenRequest): Promise<LoginResponse> => {
        const response = await apiClient.post<LoginResponse>('/Auth/RefreshToken', data);
        return response.data;
    },

    // Revoke Token
    revokeToken: async (data: RevokeTokenRequest): Promise<{ message: string }> => {
        const response = await apiClient.post('/Auth/Revoke', data);
        return response.data;
    },
};

export default authApi;
