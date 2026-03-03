// Admin comment moderation panel - approve or delete comments on a blog post
// Supports threaded view: parent comments with indented replies
import React, { useState, useEffect, useCallback } from 'react';
import { CheckCircle, Trash2, MessageSquare, RefreshCw } from 'lucide-react';
import blogApi from '../../api/blog-api';
import type { BlogComment } from '../../types';
import './AdminCommentModeration.css';

interface AdminCommentModerationProps {
    postId: number;
}

const formatDate = (dateStr: string) => new Date(dateStr).toLocaleString('vi-VN');

const AdminCommentModeration: React.FC<AdminCommentModerationProps> = ({ postId }) => {
    const [comments, setComments] = useState<BlogComment[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchComments = useCallback(async () => {
        try {
            setLoading(true);
            const data = await blogApi.adminGetComments(postId, 1, 50);
            setComments(data.items);
        } catch (error) {
            console.error('Error fetching comments:', error);
        } finally {
            setLoading(false);
        }
    }, [postId]);

    useEffect(() => { fetchComments(); }, [fetchComments]);

    const handleApprove = async (commentId: number) => {
        try {
            await blogApi.adminApproveComment(commentId);
            fetchComments();
        } catch (error) {
            console.error('Error approving comment:', error);
            alert('Lỗi khi duyệt bình luận!');
        }
    };

    const handleDelete = async (commentId: number) => {
        if (!window.confirm('Bạn có chắc muốn xóa bình luận này?')) return;
        try {
            await blogApi.adminDeleteComment(commentId);
            fetchComments();
        } catch (error) {
            console.error('Error deleting comment:', error);
            alert('Lỗi khi xóa bình luận!');
        }
    };

    const renderComment = (comment: BlogComment, isReply = false) => (
        <li key={comment.id} className={`comment-item ${comment.isApproved ? 'approved' : 'pending'} ${isReply ? 'comment-reply-admin' : ''}`}>
            <div className="comment-meta">
                <span className="comment-author">
                    {comment.user?.fullName ?? `Người dùng #${comment.userId}`}
                </span>
                {isReply && <span className="comment-reply-badge">Trả lời</span>}
                <span className="comment-date">{formatDate(comment.createdAt)}</span>
                <span className={`comment-status ${comment.isApproved ? 'status-approved' : 'status-pending'}`}>
                    {comment.isApproved ? 'Đã duyệt' : 'Chờ duyệt'}
                </span>
            </div>
            <p className="comment-content">{comment.content}</p>
            <div className="comment-actions">
                {!comment.isApproved && (
                    <button type="button" className="btn-approve" onClick={() => handleApprove(comment.id)} title="Duyệt bình luận">
                        <CheckCircle size={15} /> Duyệt
                    </button>
                )}
                <button type="button" className="btn-delete-comment" onClick={() => handleDelete(comment.id)} title="Xóa bình luận">
                    <Trash2 size={15} /> Xóa
                </button>
            </div>

            {/* Render replies indented below parent */}
            {!isReply && comment.replies && comment.replies.length > 0 && (
                <ul className="comment-replies-admin">
                    {comment.replies.map(reply => renderComment(reply, true))}
                </ul>
            )}
        </li>
    );

    // Count total including replies for header display
    const totalCount = comments.reduce((sum, c) => sum + 1 + (c.replies?.length ?? 0), 0);

    return (
        <div className="admin-comment-moderation">
            <div className="moderation-header">
                <h3><MessageSquare size={20} /> Quản lý bình luận ({totalCount})</h3>
                <button type="button" className="btn-refresh" onClick={fetchComments} title="Tải lại">
                    <RefreshCw size={16} />
                </button>
            </div>

            {loading ? (
                <p className="moderation-loading">Đang tải bình luận...</p>
            ) : comments.length === 0 ? (
                <p className="moderation-empty">Chưa có bình luận nào</p>
            ) : (
                <ul className="comment-list">
                    {comments.map(comment => renderComment(comment))}
                </ul>
            )}
        </div>
    );
};

export default AdminCommentModeration;
