// Blog API module - handles all blog post and comment endpoints
import apiClient from './apiConfig';
import type { BlogPost, BlogComment, PaginatedResponse } from '../types';

export interface CreateBlogPostRequest {
    title: string;
    content: string;
    thumbnailUrl?: string;
    status: string;
    relatedProductIds?: number[];
}

export interface UpdateBlogPostRequest extends CreateBlogPostRequest {
    id: number;
}

const blogApi = {
    // --- Public endpoints ---

    // Get published blog posts with pagination
    getPublishedPosts: async (page = 1, pageSize = 10): Promise<PaginatedResponse<BlogPost>> => {
        const response = await apiClient.get<PaginatedResponse<BlogPost>>('/Blog', {
            params: { page, pageSize }
        });
        return response.data;
    },

    // Get published post by slug
    getPostBySlug: async (slug: string): Promise<BlogPost> => {
        const response = await apiClient.get<BlogPost>(`/Blog/${slug}`);
        return response.data;
    },

    // Get approved comments for a post
    getComments: async (postId: number, page = 1, pageSize = 20): Promise<PaginatedResponse<BlogComment>> => {
        const response = await apiClient.get<PaginatedResponse<BlogComment>>(`/Blog/${postId}/comments`, {
            params: { page, pageSize }
        });
        return response.data;
    },

    // Post a comment or reply (requires auth)
    createComment: async (postId: number, content: string, parentCommentId?: number): Promise<{ message: string; id: number }> => {
        const response = await apiClient.post(`/Blog/${postId}/comments`, {
            content,
            ...(parentCommentId !== undefined ? { parentCommentId } : {})
        });
        return response.data;
    },

    // Edit own comment (requires auth)
    updateComment: async (commentId: number, content: string): Promise<{ message: string }> => {
        const response = await apiClient.put(`/Blog/comments/${commentId}`, { content });
        return response.data;
    },

    // Delete own comment (requires auth)
    deleteComment: async (commentId: number): Promise<{ message: string }> => {
        const response = await apiClient.delete(`/Blog/comments/${commentId}`);
        return response.data;
    },

    // --- Admin endpoints ---

    // Get all posts (admin) with optional status filter
    adminGetPosts: async (page = 1, pageSize = 10, status?: string): Promise<PaginatedResponse<BlogPost>> => {
        const response = await apiClient.get<PaginatedResponse<BlogPost>>('/Blog/admin', {
            params: { page, pageSize, ...(status ? { status } : {}) }
        });
        return response.data;
    },

    // Get single post by ID (admin)
    adminGetPostById: async (id: number): Promise<BlogPost> => {
        const response = await apiClient.get<BlogPost>(`/Blog/admin/${id}`);
        return response.data;
    },

    // Create new post (admin)
    adminCreatePost: async (data: CreateBlogPostRequest): Promise<{ message: string; id: number; slug: string }> => {
        const response = await apiClient.post('/Blog/admin', data);
        return response.data;
    },

    // Update post (admin)
    adminUpdatePost: async (id: number, data: CreateBlogPostRequest): Promise<{ message: string }> => {
        const response = await apiClient.put(`/Blog/admin/${id}`, data);
        return response.data;
    },

    // Delete post (admin)
    adminDeletePost: async (id: number): Promise<{ message: string }> => {
        const response = await apiClient.delete(`/Blog/admin/${id}`);
        return response.data;
    },

    // Get comments for a post (admin - includes unapproved)
    adminGetComments: async (postId: number, page = 1, pageSize = 20): Promise<PaginatedResponse<BlogComment>> => {
        const response = await apiClient.get<PaginatedResponse<BlogComment>>(`/Blog/admin/${postId}/comments`, {
            params: { page, pageSize }
        });
        return response.data;
    },

    // Approve a comment (admin)
    adminApproveComment: async (commentId: number): Promise<{ message: string }> => {
        const response = await apiClient.put(`/Blog/admin/comments/${commentId}/approve`);
        return response.data;
    },

    // Delete a comment (admin)
    adminDeleteComment: async (commentId: number): Promise<{ message: string }> => {
        const response = await apiClient.delete(`/Blog/admin/comments/${commentId}`);
        return response.data;
    },
};

export default blogApi;
