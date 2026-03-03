// BlogCard - displays a blog post summary card for the public listing page
import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, MessageCircle, FileText } from 'lucide-react';
import type { BlogPost } from '../../types';
import './BlogCard.css';

interface BlogCardProps {
    post: BlogPost;
}

// Strip HTML tags and truncate to max chars
const getExcerpt = (html: string, maxChars = 150): string => {
    const text = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    return text.length > maxChars ? text.slice(0, maxChars) + '...' : text;
};

const BlogCard: React.FC<BlogCardProps> = ({ post }) => {
    const formatDate = (dateStr: string) =>
        new Date(dateStr).toLocaleDateString('vi-VN');

    const commentCount = post.comments?.length ?? 0;

    return (
        <Link to={`/blog/${post.slug}`} className="blog-card-link">
            <article className="blog-card">
                <div className="blog-card__thumbnail">
                    {post.thumbnailUrl ? (
                        <img src={post.thumbnailUrl} alt={post.title} loading="lazy" />
                    ) : (
                        <div className="blog-card__thumbnail-placeholder">
                            <FileText size={40} />
                        </div>
                    )}
                </div>

                <div className="blog-card__body">
                    <h3 className="blog-card__title">{post.title}</h3>
                    <p className="blog-card__excerpt">{getExcerpt(post.content)}</p>

                    <div className="blog-card__meta">
                        <span className="blog-card__date">
                            <Calendar size={14} />
                            {formatDate(post.createdAt)}
                        </span>
                        <span className="blog-card__comments">
                            <MessageCircle size={14} />
                            {commentCount} bình luận
                        </span>
                    </div>
                </div>
            </article>
        </Link>
    );
};

export default BlogCard;
