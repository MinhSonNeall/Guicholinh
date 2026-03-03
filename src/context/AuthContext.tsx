import React, { createContext, useContext, useState, useEffect } from 'react';
import type { User } from '../types';
import authApi, { type LoginRequest } from '../api/authApi';
import userApi from '../api/userApi';
import chatApi from '../api/chatApi';

const getApiErrorMessage = (error: unknown): string | undefined => {
    if (!error || typeof error !== 'object') {
        return undefined;
    }

    const maybeAxiosError = error as {
        response?: {
            data?: {
                message?: string;
            };
        };
    };

    const message = maybeAxiosError.response?.data?.message;
    return typeof message === 'string' ? message : undefined;
};

interface AuthContextType {
    currentUser: User | null;
    isAuthenticated: boolean;
    isAdmin: boolean;
    loading: boolean;
    login: (username: string, password: string) => Promise<{
        success: boolean;
        needsEmailVerify?: boolean;
        needsProfile?: boolean;
        needsRegistration?: boolean;
        errorMessage?: string;
    }>;
    loginWithGoogle: (idToken: string) => Promise<{
        success: boolean;
        needsEmailVerify?: boolean;
        needsProfile?: boolean;
        needsRegistration?: boolean;
        errorMessage?: string;
    }>;
    applyTokens: (accessToken: string, refreshToken: string) => Promise<void>;
    logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [currentUser, setCurrentUser] = useState<User | null>(null);
    const [loading, setLoading] = useState<boolean>(true);

    // Load user from API on mount if token exists
    useEffect(() => {
        const loadUser = async () => {
            const accessToken = localStorage.getItem('accessToken');
            if (accessToken) {
                try {
                    // Fetch current user from API
                    const user = await userApi.getCurrentUser();
                    setCurrentUser(user);
                } catch (error) {
                    console.error('Failed to load user:', error);
                    await chatApi.resetSession();
                    // Clear invalid tokens
                    localStorage.removeItem('accessToken');
                    localStorage.removeItem('refreshToken');
                    localStorage.removeItem('currentUser');
                }
            }
            setLoading(false);
        };

        loadUser();
    }, []);

    const login = async (username: string, password: string) => {
        try {
            setLoading(true);
            await chatApi.resetSession();
            const loginData: LoginRequest = { username, password };
            const response = await authApi.login(loginData);

            if (response.needsEmailVerify) {
                setLoading(false);
                return { success: false, needsEmailVerify: true, needsProfile: response.needsProfile };
            }

            // Store tokens
            localStorage.setItem('accessToken', response.accessToken);
            localStorage.setItem('refreshToken', response.refreshToken);

            // Fetch full user details
            const user = await userApi.getCurrentUser();
            setCurrentUser(user);
            localStorage.setItem('currentUser', JSON.stringify(user));

            setLoading(false);
            return { success: true, needsProfile: response.needsProfile };
        } catch (error) {
            console.error('Login failed:', error);
            const errorMessage = getApiErrorMessage(error);
            setLoading(false);
            return { success: false, errorMessage };
        }
    };

    const loginWithGoogle = async (idToken: string) => {
        try {
            setLoading(true);
            await chatApi.resetSession();
            const response = await authApi.googleLogin(idToken);

            if (response.needsRegistration) {
                setLoading(false);
                return { success: false, needsRegistration: true };
            }

            if (response.needsEmailVerify) {
                setLoading(false);
                return { success: false, needsEmailVerify: true, needsProfile: response.needsProfile };
            }

            localStorage.setItem('accessToken', response.accessToken);
            localStorage.setItem('refreshToken', response.refreshToken);

            const user = await userApi.getCurrentUser();
            setCurrentUser(user);
            localStorage.setItem('currentUser', JSON.stringify(user));

            setLoading(false);
            return { success: true, needsProfile: response.needsProfile };
        } catch (error) {
            console.error('Google login failed:', error);
            const errorMessage = getApiErrorMessage(error);
            setLoading(false);
            return { success: false, errorMessage };
        }
    };

    const applyTokens = async (accessToken: string, refreshToken: string) => {
        await chatApi.resetSession();
        localStorage.setItem('accessToken', accessToken);
        localStorage.setItem('refreshToken', refreshToken);
        const user = await userApi.getCurrentUser();
        setCurrentUser(user);
        localStorage.setItem('currentUser', JSON.stringify(user));
    };

    const logout = async () => {
        try {
            // Revoke refresh token if exists
            const refreshToken = localStorage.getItem('refreshToken');
            if (refreshToken) {
                await authApi.revokeToken({ token: refreshToken });
            }
        } catch (error) {
            console.error('Logout error:', error);
        } finally {
            await chatApi.resetSession();
            // Clear all auth data
            setCurrentUser(null);
            localStorage.removeItem('accessToken');
            localStorage.removeItem('refreshToken');
            localStorage.removeItem('currentUser');
        }
    };

    const isAuthenticated = currentUser !== null;
    const isAdmin = currentUser?.roleName === 'Admin';

    return (
        <AuthContext.Provider value={{ currentUser, isAuthenticated, isAdmin, loading, login, loginWithGoogle, applyTokens, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
