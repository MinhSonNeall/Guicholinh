// blog-comment-item - renders a single comment with inline reply/edit/delete actions
import React, { useState } from 'react';
import { Edit2, Trash2, X, Check, CornerDownRight } from 'lucide-react';
import blogApi from '../../api/blog-api';
import type { BlogComment, User } from '../../types';

interface CommentItemProps {
    comment: BlogComment;
    postId: number;
    currentUser: User | null;
    isAuthenticated: boolean;
    /** Called after any mutation so parent can re-fetch */
    onRefresh: () => void;
    isReply?: boolean;
}

const formatDate = (dateStr: string) => new Date(dateStr).toLocaleString('vi-VN');

const CommentItem: React.FC<CommentItemProps> = ({
    comment, postId, currentUser, isAuthenticated, onRefresh, isReply = false
}) => {
    const [editingId, setEditingId] = useState<number | null>(null);
    const [editContent, setEditContent] = useState('');
    const [replyOpen, setReplyOpen] = useState(false);
    const [replyContent, setReplyContent] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const isOwner = currentUser?.id === comment.userId;

    const handleSaveEdit = async () => {
        if (!editContent.trim()) return;
        try {
            await blogApi.updateComment(comment.id, editContent.trim());
            onRefresh();
            setEditingId(null);
        } catch {
            alert('Không thể cập nhật bình luận.');
        }
    };

    const handleDelete = async () => {
        if (!window.confirm('Bạn có chắc muốn xóa bình luận này?')) return;
        try {
            await blogApi.deleteComment(comment.id);
            onRefresh();
        } catch {
            alert('Không thể xóa bình luận.');
        }
    };

    const handleReplySubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!replyContent.trim()) return;
        try {
            setSubmitting(true);
            // Replies always attach to the top-level comment (1 level of nesting)
            const parentId = comment.parentCommentId ?? comment.id;
            await blogApi.createComment(postId, replyContent.trim(), parentId);
            setReplyContent('');
            setReplyOpen(false);
            onRefresh();
        } catch {
            alert('Không thể gửi trả lời. Vui lòng thử lại.');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <li className={`comment-item ${isReply ? 'comment-reply' : ''}`}>
            <div className="comment-header">
                <span className="comment-author">
                    {comment.user?.fullName ?? `Người dùng #${comment.userId}`}
                </span>
                <span className="comment-date">{formatDate(comment.createdAt)}</span>
            </div>

            {editingId === comment.id ? (
                <div className="comment-edit-form">
                    <textarea
                        className="comment-input"
                        value={editContent}
                        onChange={(e) => setEditContent(e.target.value)}
                        rows={3}
                    />
                    <div className="comment-edit-actions">
                        <button type="button" className="btn-save-edit" onClick={handleSaveEdit}>
                            <Check size={15} /> Lưu
                        </button>
                        <button type="button" className="btn-cancel-edit" onClick={() => setEditingId(null)}>
                            <X size={15} /> Hủy
                        </button>
                    </div>
                </div>
            ) : (
                <p className="comment-body">{comment.content}</p>
            )}

            {/* Action bar: reply + edit/delete */}
            <div className="comment-actions">
                {isAuthenticated && editingId !== comment.id && (
                    <button type="button" className="btn-reply" onClick={() => setReplyOpen(v => !v)}>
                        <CornerDownRight size={13} /> Trả lời
                    </button>
                )}
                {isOwner && editingId !== comment.id && (
                    <>
                        <button type="button" className="btn-edit-comment" onClick={() => { setEditingId(comment.id); setEditContent(comment.content); }}>
                            <Edit2 size={14} /> Sửa
                        </button>
                        <button type="button" className="btn-delete-comment" onClick={handleDelete}>
                            <Trash2 size={14} /> Xóa
                        </button>
                    </>
                )}
            </div>

            {/* Inline reply form */}
            {replyOpen && (
                <form className="reply-form" onSubmit={handleReplySubmit}>
                    <textarea
                        className="comment-input"
                        placeholder={`Trả lời ${comment.user?.fullName ?? 'bình luận'}...`}
                        value={replyContent}
                        onChange={(e) => setReplyContent(e.target.value)}
                        rows={2}
                        disabled={submitting}
                    />
                    <div className="comment-edit-actions">
                        <button type="submit" className="btn-save-edit" disabled={submitting || !replyContent.trim()}>
                            <Check size={15} /> {submitting ? 'Đang gửi...' : 'Gửi'}
                        </button>
                        <button type="button" className="btn-cancel-edit" onClick={() => setReplyOpen(false)}>
                            <X size={15} /> Hủy
                        </button>
                    </div>
                </form>
            )}

            {/* Nested replies */}
            {!isReply && comment.replies && comment.replies.length > 0 && (
                <ul className="comment-replies">
                    {comment.replies.map(reply => (
                        <CommentItem
                            key={reply.id}
                            comment={reply}
                            postId={postId}
                            currentUser={currentUser}
                            isAuthenticated={isAuthenticated}
                            onRefresh={onRefresh}
                            isReply
                        />
                    ))}
                </ul>
            )}
        </li>
    );
};

export default CommentItem;
