// Public blog listing page - shows all published blog posts with pagination
import React, { useState, useEffect, useCallback } from 'react';
import { Helmet } from 'react-helmet-async';
import { FileText } from 'lucide-react';
import blogApi from '../api/blog-api';
import BlogCard from '../components/blog/BlogCard';
import LoadingSpinner from '../components/common/LoadingSpinner';
import type { BlogPost } from '../types';
import './BlogListPage.css';

const PAGE_SIZE = 9;

const BlogListPage: React.FC = () => {
    const [posts, setPosts] = useState<BlogPost[]>([]);
    const [loading, setLoading] = useState(true);
    const [totalCount, setTotalCount] = useState(0);
    const [page, setPage] = useState(1);

    const fetchPosts = useCallback(async () => {
        try {
            setLoading(true);
            const data = await blogApi.getPublishedPosts(page, PAGE_SIZE);
            setPosts(data.items);
            setTotalCount(data.totalCount);
        } catch (error) {
            console.error('Error fetching blog posts:', error);
        } finally {
            setLoading(false);
        }
    }, [page]);

    useEffect(() => { fetchPosts(); }, [fetchPosts]);

    const totalPages = Math.ceil(totalCount / PAGE_SIZE);

    return (
        <div className="blog-list-page">
            <Helmet>
                <title>Blog - Kho Tài Khoản</title>
                <meta name="description" content="Tin tức, hướng dẫn và bài viết từ Kho Tài Khoản" />
            </Helmet>

            <div className="container">
                <div className="blog-list-header">
                    <h1><FileText size={32} /> Blog</h1>
                    <p>Tin tức, hướng dẫn và chia sẻ từ Kho Tài Khoản</p>
                </div>

                {loading ? (
                    <LoadingSpinner message="Đang tải bài viết..." />
                ) : posts.length === 0 ? (
                    <div className="blog-empty-state">
                        <FileText size={64} />
                        <h3>Chưa có bài viết nào</h3>
                        <p>Hãy quay lại sau nhé!</p>
                    </div>
                ) : (
                    <>
                        <div className="blog-grid">
                            {posts.map(post => (
                                <BlogCard key={post.id} post={post} />
                            ))}
                        </div>

                        {totalPages > 1 && (
                            <div className="blog-pagination">
                                <button
                                    className="btn-page"
                                    disabled={page <= 1}
                                    onClick={() => setPage(p => p - 1)}
                                >
                                    &laquo; Trước
                                </button>
                                <span className="page-info">Trang {page} / {totalPages}</span>
                                <button
                                    className="btn-page"
                                    disabled={page >= totalPages}
                                    onClick={() => setPage(p => p + 1)}
                                >
                                    Sau &raquo;
                                </button>
                            </div>
                        )}

                        <p className="blog-count">
                            Hiển thị {posts.length} / {totalCount} bài viết
                        </p>
                    </>
                )}
            </div>
        </div>
    );
};

export default BlogListPage;
