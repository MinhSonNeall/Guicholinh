// BlogCommentSection - public threaded comment section for a blog post
// Supports: view approved comments with replies, post/edit/delete own comments (auth), login prompt (guest)
import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Send } from 'lucide-react';
import blogApi from '../../api/blog-api';
import { useAuth } from '../../context/AuthContext';
import type { BlogComment } from '../../types';
import CommentItem from './blog-comment-item';
import './BlogCommentSection.css';

interface BlogCommentSectionProps {
    postId: number;
}

const PAGE_SIZE = 20;

const BlogCommentSection: React.FC<BlogCommentSectionProps> = ({ postId }) => {
    const { currentUser, isAuthenticated } = useAuth();
    const [comments, setComments] = useState<BlogComment[]>([]);
    const [totalCount, setTotalCount] = useState(0);
    const [page, setPage] = useState(1);
    const [loading, setLoading] = useState(true);

    // New top-level comment state
    const [newContent, setNewContent] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const fetchComments = useCallback(async () => {
        try {
            setLoading(true);
            const data = await blogApi.getComments(postId, page, PAGE_SIZE);
            setComments(data.items);
            setTotalCount(data.totalCount);
        } catch (error) {
            console.error('Error fetching comments:', error);
        } finally {
            setLoading(false);
        }
    }, [postId, page]);

    useEffect(() => { fetchComments(); }, [fetchComments]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newContent.trim()) return;
        try {
            setSubmitting(true);
            await blogApi.createComment(postId, newContent.trim());
            setNewContent('');
            setPage(1);
            fetchComments();
        } catch (error) {
            console.error('Error posting comment:', error);
            alert('Không thể gửi bình luận. Vui lòng thử lại.');
        } finally {
            setSubmitting(false);
        }
    };

    const totalPages = Math.ceil(totalCount / PAGE_SIZE);

    return (
        <section className="blog-comment-section">
            <h2 className="comment-section-title">
                Bình luận ({totalCount})
            </h2>

            {/* Top-level comment form */}
            {isAuthenticated ? (
                <form className="comment-form" onSubmit={handleSubmit}>
                    <textarea
                        className="comment-input"
                        placeholder="Viết bình luận của bạn..."
                        value={newContent}
                        onChange={(e) => setNewContent(e.target.value)}
                        rows={3}
                        disabled={submitting}
                    />
                    <div className="comment-form-footer">
                        <span className="comment-form-user">
                            Bình luận với tên: <strong>{currentUser?.fullName}</strong>
                        </span>
                        <button type="submit" className="btn-submit-comment" disabled={submitting || !newContent.trim()}>
                            <Send size={16} />
                            {submitting ? 'Đang gửi...' : 'Gửi bình luận'}
                        </button>
                    </div>
                </form>
            ) : (
                <div className="comment-login-prompt">
                    <Link to="/login" className="comment-login-link">Đăng nhập</Link>
                    {' '}để bình luận
                </div>
            )}

            {/* Comments list */}
            {loading ? (
                <p className="comments-loading">Đang tải bình luận...</p>
            ) : comments.length === 0 ? (
                <p className="comments-empty">Chưa có bình luận nào. Hãy là người đầu tiên!</p>
            ) : (
                <ul className="comment-list">
                    {comments.map(comment => (
                        <CommentItem
                            key={comment.id}
                            comment={comment}
                            postId={postId}
                            currentUser={currentUser}
                            isAuthenticated={isAuthenticated}
                            onRefresh={fetchComments}
                        />
                    ))}
                </ul>
            )}

            {totalPages > 1 && (
                <div className="comment-pagination">
                    <button className="btn-page" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>
                        &laquo; Trước
                    </button>
                    <span>{page} / {totalPages}</span>
                    <button className="btn-page" disabled={page >= totalPages} onClick={() => setPage(p => p + 1)}>
                        Sau &raquo;
                    </button>
                </div>
            )}
        </section>
    );
};

export default BlogCommentSection;
