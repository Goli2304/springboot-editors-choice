import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, MessageSquare, Share2, MoreVertical, Trash2, Edit3, X, Link as LinkIcon } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { likePost, unlikePost, getPostLikes, checkUserLikedPost, deletePost, getUserById, getCommentsByPost, createComment, deleteComment } from '../services/api';
import { useNavigate } from 'react-router-dom';
import { buttonInteraction } from '../utils/animations';
import { confirmAction } from '../utils/toastUtils';
import { toast } from 'react-hot-toast';

export default function PostCard({ post, onDelete }) {
    const { user } = useAuth();
    const navigate = useNavigate();

    const [author, setAuthor] = useState(null);
    const [likesCount, setLikesCount] = useState(0);
    const [isLiked, setIsLiked] = useState(false);
    const [loadingLike, setLoadingLike] = useState(false);

    // Comments State
    const [showComments, setShowComments] = useState(false);
    const [comments, setComments] = useState([]);
    const [newComment, setNewComment] = useState('');
    const [submittingComment, setSubmittingComment] = useState(false);
    const [loadingComments, setLoadingComments] = useState(false);
    const [initialCountFetched, setInitialCountFetched] = useState(false);

    // Guard after hooks
    if (!post) {
        return null;
    }

    const isOwner = user?.id === post?.userId;

    useEffect(() => {
        if (!post?.id) return;
        const fetchData = async () => {
            try {
                // Fetch Author
                const authorRes = await getUserById(post.userId);
                setAuthor(authorRes.data);

                // Fetch Likes
                const likesRes = await getPostLikes(post.id);
                setLikesCount(likesRes.data.length);

                // Check if I liked it
                if (user) {
                    const likedRes = await checkUserLikedPost(post.id, user.id);
                    setIsLiked(likedRes.data.length > 0);
                }

                // Initial Comment Count Fetch
                const commRes = await getCommentsByPost(post.id);
                setComments(commRes.data); // Store for count purposes
                setInitialCountFetched(true);
            } catch (err) {
                console.error("Error fetching post data", err);
            }
        };
        fetchData();
    }, [post?.id, post?.userId, user]);

    const handleLike = async () => {
        if (!user || loadingLike) return;
        setLoadingLike(true);
        try {
            if (isLiked) {
                await unlikePost(post.id, user.id);
                setLikesCount(prev => prev - 1);
                setIsLiked(false);
            } else {
                await likePost(post.id, user.id);
                setLikesCount(prev => prev + 1);
                setIsLiked(true);
            }
        } catch (err) {
            console.error("Error toggling like", err);
        }
        setLoadingLike(false);
    };

    const handleDelete = async () => {
        const confirmed = await confirmAction("Delete this post permanently?");
        if (!confirmed) return;
        try {
            await deletePost(post.id);
            if (onDelete) onDelete(post.id);
            toast.success("Post deleted");
        } catch (err) {
            console.error("Failed to delete post", err);
            toast.error("Failed to delete post");
        }
    };

    const fetchComments = async () => {
        setLoadingComments(true);
        try {
            const res = await getCommentsByPost(post.id);
            // Fetch author details for each comment
            const commentsWithAuthors = await Promise.all(
                res.data.map(async (c) => {
                    try {
                        const uRes = await getUserById(c.userId);
                        return { ...c, author: uRes.data };
                    } catch (e) {
                        return { ...c, author: { name: 'Deleted User' } };
                    }
                })
            );
            setComments(commentsWithAuthors);
        } catch (err) {
            console.error("Failed to load comments", err);
        }
        setLoadingComments(false);
    };

    const handleCommentSubmit = async (e) => {
        e.preventDefault();
        if (!user || !newComment.trim() || submittingComment) return;
        setSubmittingComment(true);
        try {
            const res = await createComment({
                postId: post.id,
                userId: user.id,
                content: newComment
            });
            setComments([{ ...res.data, author: user }, ...comments]);
            setNewComment('');
        } catch (err) {
            console.error("Failed to post comment", err);
        }
        setSubmittingComment(false);
    };

    const handleDeleteComment = async (commentId) => {
        const confirmed = await confirmAction("Delete this comment?");
        if (!confirmed) return;
        try {
            await deleteComment(commentId);
            setComments(comments.filter(c => c.id !== commentId));
            toast.success("Comment deleted");
        } catch (err) {
            console.error("Failed to delete comment", err);
            toast.error("Failed to delete comment");
        }
    };

    useEffect(() => {
        if (showComments) {
            fetchComments();
        }
    }, [showComments, post.id]);

    if (!author) return <div className="h-40 glass-effect rounded-2xl animate-pulse"></div>;

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="glass-effect rounded-2xl border border-white/5 overflow-hidden transition-all hover:border-white/10"
        >
            {/* Post Header */}
            <div className="flex items-center justify-between p-4 border-b border-white/5">
                <div
                    className="flex items-center gap-3 cursor-pointer group"
                    onClick={() => navigate(`/profile/${author.id}`)}
                >
                    <div className="w-10 h-10 rounded-full bg-theme-surface overflow-hidden border border-white/10">
                        <img src={author.profileImage || `https://ui-avatars.com/api/?name=${author.name}&background=random`} alt={author.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform" />
                    </div>
                    <div>
                        <div className="flex items-center gap-2">
                            <h4 className="font-semibold text-sm group-hover:text-lavender transition-colors">{author.name}</h4>
                            {new Date() - new Date(post.createdAt) < 2 * 60 * 60 * 1000 && (
                                <span className="w-2 h-2 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.8)] animate-pulse" title="New post"></span>
                            )}
                        </div>
                        <p className="text-xs text-gray-500">{new Date(post.createdAt).toLocaleDateString()} • {post.category}</p>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    {/* Mock Edit for MVP */}
                    {isOwner && (
                        <button className="p-2 text-gray-400 hover:text-white transition-colors rounded-lg hover:bg-white/5">
                            <Edit3 className="w-4 h-4" />
                        </button>
                    )}
                    {(isOwner || user?.role === 'ADMIN') && (
                        <button
                            onClick={handleDelete}
                            className="p-2 text-gray-400 hover:text-red-400 transition-colors rounded-lg hover:bg-red-500/10"
                        >
                            <Trash2 className="w-4 h-4" />
                        </button>
                    )}
                </div>
            </div>

            {/* Post Content */}
            <div className="p-4 space-y-3">
                {post.title && post.title.trim() !== "" && (
                    <h2 className="text-lg font-bold text-white leading-tight">{post.title}</h2>
                )}
                <p className="text-sm text-gray-300 leading-relaxed whitespace-pre-line">{post.description}</p>
                
                {post.portfolioLink && (
                    <a href={post.portfolioLink} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-sm text-lavender hover:text-lavender-dark transition-colors mt-2 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10">
                        <LinkIcon className="w-4 h-4" /> {post.portfolioLink.replace(/^https?:\/\//, '')}
                    </a>
                )}

                {post.tags && post.tags.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-1">
                        {post.tags.map(tag => (
                            <span key={tag} className="text-[10px] font-semibold tracking-wider uppercase bg-white/5 text-lavender px-2 py-1 rounded-md">
                                #{tag}
                            </span>
                        ))}
                    </div>
                )}
            </div>

            {/* Post Image */}
            {post.image && (
                <div className="w-full aspect-video bg-theme-surface relative overflow-hidden">
                    <img src={post.image} alt={post.title} className="w-full h-full object-contain" />
                </div>
            )}

            {/* Post Actions */}
            <div className="flex items-center gap-6 p-4 border-t border-white/5">
                <motion.button
                    variants={buttonInteraction}
                    whileHover="hover"
                    whileTap="tap"
                    onClick={handleLike}
                    disabled={loadingLike}
                    className={`flex items-center gap-2 text-sm font-medium transition-colors ${isLiked ? 'text-pink-500' : 'text-gray-400 hover:text-pink-400'}`}
                >
                    <Heart className={`w-5 h-5 ${isLiked ? 'fill-pink-500' : ''}`} />
                    {likesCount}
                </motion.button>

                <button
                    onClick={() => setShowComments(!showComments)}
                    className={`flex items-center gap-2 text-sm font-medium transition-colors ${showComments ? 'text-blue-500' : 'text-gray-400 hover:text-blue-400'}`}
                >
                    <MessageSquare className="w-5 h-5" />
                    {comments.length > 0 ? comments.length : 'Comment'}
                </button>

                <button className="flex items-center gap-2 text-sm font-medium text-gray-400 hover:text-green-400 transition-colors ml-auto">
                    <Share2 className="w-5 h-5" />
                </button>
            </div>
            {/* Comments Section */}
            <AnimatePresence>
                {showComments && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="border-t border-white/5 bg-black/10 overflow-hidden"
                    >
                        <div className="p-4 space-y-4">
                            {/* Comment Input */}
                            {user ? (
                                <form onSubmit={handleCommentSubmit} className="flex gap-3">
                                    <div className="w-8 h-8 rounded-full bg-theme-surface overflow-hidden border border-white/10 shrink-0">
                                        <img src={user.profileImage || `https://ui-avatars.com/api/?name=${user.name || user.firstName}&background=random`} alt="" className="w-full h-full object-cover" />
                                    </div>
                                    <div className="flex-1 flex gap-2">
                                        <input
                                            type="text"
                                            value={newComment}
                                            onChange={(e) => setNewComment(e.target.value)}
                                            placeholder="Write a comment..."
                                            className="flex-1 bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-lavender"
                                        />
                                        <button
                                            type="submit"
                                            disabled={!newComment.trim() || submittingComment}
                                            className="bg-lavender text-white px-4 py-1.5 rounded-lg text-xs font-bold hover:bg-lavender-dark transition-colors disabled:opacity-50"
                                        >
                                            Post
                                        </button>
                                    </div>
                                </form>
                            ) : (
                                <p className="text-xs text-center text-gray-500 py-2">Sign in to join the conversation.</p>
                            )}

                            {/* Comment List */}
                            <div className="space-y-3 max-h-60 overflow-y-auto pr-1 custom-scrollbar">
                                {loadingComments ? (
                                    <div className="flex justify-center py-4"><div className="w-5 h-5 border-2 border-lavender border-t-transparent rounded-full animate-spin"></div></div>
                                ) : comments.length > 0 ? (
                                    comments.map(comment => (
                                        <div key={comment.id} className="group flex gap-3 animate-in fade-in slide-in-from-top-1 duration-300">
                                            <div className="w-8 h-8 rounded-full bg-theme-surface overflow-hidden border border-white/10 shrink-0">
                                                <img src={comment.author?.profileImage || `https://ui-avatars.com/api/?name=${comment.author?.name || comment.author?.firstName}&background=random`} alt="" className="w-full h-full object-cover" />
                                            </div>
                                            <div className="flex-1 bg-white/5 rounded-2xl p-3 relative">
                                                <div className="flex justify-between items-start mb-0.5">
                                                    <h5 className="font-bold text-xs text-white">
                                                        {comment.author?.name || `${comment.author?.firstName || ''} ${comment.author?.lastName || ''}`.trim()}
                                                    </h5>
                                                    <span className="text-[10px] text-gray-500">{new Date(comment.createdAt).toLocaleDateString()}</span>
                                                </div>
                                                <p className="text-xs text-gray-300 leading-normal">{comment.content}</p>

                                                {/* Delete Comment (Admin or Owner) */}
                                                {(user?.role === 'ADMIN' || user?.id === post.userId || user?.id === comment.userId) && (
                                                    <button
                                                        onClick={() => handleDeleteComment(comment.id)}
                                                        className="absolute -right-1 -top-1 p-1 bg-red-500 rounded-full text-white opacity-0 group-hover:opacity-100 transition-opacity hover:scale-110"
                                                        title="Delete comment"
                                                    >
                                                        <X className="w-3 h-3" />
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <p className="text-center text-xs text-gray-500 py-4 italic">No comments yet. Be the first to share your thoughts!</p>
                                )}
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
}
