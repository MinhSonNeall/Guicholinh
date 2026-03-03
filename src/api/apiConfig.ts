import axios, { type AxiosInstance, type InternalAxiosRequestConfig, type AxiosResponse, AxiosError } from 'axios';

// Get base URL from environment variable
// Default to the backend's HTTP launchSettings port with /api prefix
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5222/api';

// Create axios instance
const apiClient: AxiosInstance = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
    timeout: 30000, // 30 seconds
});

// Request interceptor - Add JWT token to headers and trigger loading
apiClient.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
        // Dispatch loading start event
        window.dispatchEvent(new CustomEvent('loading-start'));

        const token = localStorage.getItem('accessToken');
        if (token && config.headers) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error: AxiosError) => {
        // Stop loading on error
        window.dispatchEvent(new CustomEvent('loading-stop'));
        return Promise.reject(error);
    }
);

// Response interceptor - Handle token refresh and stop loading
apiClient.interceptors.response.use(
    (response: AxiosResponse) => {
        // Stop loading on successful response
        window.dispatchEvent(new CustomEvent('loading-stop'));
        return response;
    },
    async (error: AxiosError) => {
        const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

        // If error is 401 and we haven't retried yet
        if (error.response?.status === 401 && !originalRequest._retry) {
            originalRequest._retry = true;

            try {
                const refreshToken = localStorage.getItem('refreshToken');
                if (refreshToken) {
                    // Try to refresh the token
                    const response = await axios.post(`${API_BASE_URL}/Auth/RefreshToken`, {
                        token: refreshToken
                    });

                    const { accessToken, refreshToken: newRefreshToken } = response.data;

                    // Update tokens in localStorage
                    localStorage.setItem('accessToken', accessToken);
                    localStorage.setItem('refreshToken', newRefreshToken);

                    // Update the Authorization header
                    if (originalRequest.headers) {
                        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
                    }

                    // Retry the original request
                    return apiClient(originalRequest);
                }
            } catch (refreshError) {
                // If refresh fails, clear tokens and redirect to login
                localStorage.removeItem('accessToken');
                localStorage.removeItem('refreshToken');
                localStorage.removeItem('currentUser');
                window.location.href = '/login';
                window.dispatchEvent(new CustomEvent('loading-stop'));
                return Promise.reject(refreshError);
            }
        }

        // Stop loading on error
        window.dispatchEvent(new CustomEvent('loading-stop'));
        return Promise.reject(error);
    }
);

export default apiClient;
export { API_BASE_URL };
