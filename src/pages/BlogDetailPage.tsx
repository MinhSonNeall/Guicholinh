// Public blog post detail page - shows full post, related products, comments
import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Calendar, ArrowLeft, User } from 'lucide-react';
import blogApi from '../api/blog-api';
import BlogCommentSection from '../components/blog/BlogCommentSection';
import ProductCard from '../components/products/ProductCard';
import LoadingSpinner from '../components/common/LoadingSpinner';
import type { BlogPost } from '../types';
import './BlogDetailPage.css';

const BlogDetailPage: React.FC = () => {
    const { slug } = useParams<{ slug: string }>();
    const [post, setPost] = useState<BlogPost | null>(null);
    const [loading, setLoading] = useState(true);
    const [notFound, setNotFound] = useState(false);

    useEffect(() => {
        if (!slug) return;
        const fetchPost = async () => {
            try {
                setLoading(true);
                const data = await blogApi.getPostBySlug(slug);
                setPost(data);
            } catch (error: unknown) {
                const axiosError = error as { response?: { status?: number } };
                if (axiosError?.response?.status === 404) {
                    setNotFound(true);
                } else {
                    console.error('Error fetching post:', error);
                    setNotFound(true);
                }
            } finally {
                setLoading(false);
            }
        };
        fetchPost();
    }, [slug]);

    const formatDate = (dateStr: string) =>
        new Date(dateStr).toLocaleDateString('vi-VN', {
            year: 'numeric', month: 'long', day: 'numeric'
        });

    if (loading) return <LoadingSpinner fullPage message="Đang tải bài viết..." />;

    if (notFound || !post) {
        return (
            <div className="blog-detail-page">
                <div className="container blog-not-found">
                    <h2>404 - Không tìm thấy bài viết</h2>
                    <p>Bài viết này không tồn tại hoặc đã bị xóa.</p>
                    <Link to="/blog" className="btn-back-blog">
                        <ArrowLeft size={16} /> Quay lại Blog
                    </Link>
                </div>
            </div>
        );
    }

    const relatedProducts = post.blogPostProducts
        ?.map(bpp => bpp.product)
        .filter(Boolean) ?? [];

    return (
        <div className="blog-detail-page">
            <Helmet>
                <title>{post.title} - Kho Tài Khoản</title>
                <meta name="description" content={post.content.replace(/<[^>]+>/g, '').slice(0, 160)} />
            </Helmet>

            <div className="container blog-detail-container">
                <Link to="/blog" className="btn-back-blog">
                    <ArrowLeft size={16} /> Quay lại Blog
                </Link>

                <article className="blog-article">
                    {post.thumbnailUrl && (
                        <div className="blog-hero-image">
                            <img src={post.thumbnailUrl} alt={post.title} />
                        </div>
                    )}

                    <div className="blog-article-header">
                        <h1 className="blog-article-title">{post.title}</h1>
                        <div className="blog-article-meta">
                            <span className="blog-meta-item">
                                <User size={15} />
                                {post.author?.fullName ?? 'Admin'}
                            </span>
                            <span className="blog-meta-item">
                                <Calendar size={15} />
                                {formatDate(post.createdAt)}
                            </span>
                        </div>
                    </div>

                    {/* Render HTML content safely */}
                    <div
                        className="blog-article-content"
                        dangerouslySetInnerHTML={{ __html: post.content }}
                    />
                </article>

                {/* Related products */}
                {relatedProducts.length > 0 && (
                    <section className="blog-related-products">
                        <h2>Sản phẩm liên quan</h2>
                        <div className="related-products-grid">
                            {relatedProducts.map(product => product && (
                                <ProductCard key={product.id} product={product} />
                            ))}
                        </div>
                    </section>
                )}

                <BlogCommentSection postId={post.id} />
            </div>
        </div>
    );
};

export default BlogDetailPage;
