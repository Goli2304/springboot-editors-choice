import { useState, useEffect, useRef } from 'react';
import { Video, Link as LinkIcon, Send, Image as ImageIcon, X } from 'lucide-react';
import { getPosts, createPost, getTrendingPortfolios } from '../services/api';
import PostCard from './PostCard';
import PortfolioCard from './PortfolioCard';
import { motion } from 'framer-motion';
import { useAdminSync } from '../hooks/useAdminSync';

export default function CenterFeed({ user }) {
    const [postContent, setPostContent] = useState('');
    const [posts, setPosts] = useState([]);
    const [trendingPortfolios, setTrendingPortfolios] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    const [selectedImage, setSelectedImage] = useState('');
    const [portfolioLink, setPortfolioLink] = useState('');
    const [showLinkInput, setShowLinkInput] = useState(false);
    const fileInputRef = useRef(null);

    const loadFeedData = async () => {
        setLoading(true);
        try {
            const [postsRes, portfoliosRes] = await Promise.all([
                getPosts(),
                getTrendingPortfolios()
            ]);
            setPosts(postsRes.data);
            setTrendingPortfolios(portfoliosRes.data);
        } catch (err) {
            console.error("Failed to load feed", err);
        }
        setLoading(false);
    };

    useEffect(() => {
        loadFeedData();
    }, []);

    // Sync feed if admin deletes something
    useAdminSync(loadFeedData);

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setSelectedImage(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleCreatePost = async () => {
        if (!postContent.trim() || submitting || !user) return;
        setSubmitting(true);
        try {
            const newPost = {
                userId: user.id,
                title: "", // Removed hardcoded "New Update" as requested
                description: postContent,
                category: "Insight", // Default category now that type selector is removed
                image: selectedImage, // Attaching the base64 image if exists
                portfolioLink: showLinkInput && portfolioLink.trim() !== '' ? portfolioLink.trim() : null,
                tags: []
            };
            const res = await createPost(newPost);
            setPosts([res.data, ...posts]);
            setPostContent('');
            setSelectedImage('');
            setPortfolioLink('');
            setShowLinkInput(false);
        } catch (err) {
            console.error("Failed to post", err);
        }
        setSubmitting(false);
    };

    return (
        <div className="space-y-6">

            {/* Trending Portfolios Horizontal Strip */}
            {!loading && trendingPortfolios.length > 0 && (
                <div className="mb-6">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-lg font-bold font-poppins text-theme-text flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-lavender animate-pulse"></span>
                            Trending Portfolios
                        </h2>
                    </div>
                    <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide py-2 px-1">
                        {trendingPortfolios.map(p => (
                            <div key={p.id} className="w-[280px] shrink-0">
                                <PortfolioCard portfolio={p} />
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Create Post Section */}
            <div className="glass-effect rounded-2xl p-5 border border-white/10">
                <div className="flex gap-4">
                    <div className="w-10 h-10 shrink-0 rounded-full bg-theme-surface overflow-hidden border border-white/10">
                        <img src={user?.profileImage || `https://ui-avatars.com/api/?name=${user?.name || 'User'}&background=C8A2C8&color=fff`} alt="Profile" className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1">
                        <input
                            type="text"
                            placeholder="What are you working on today?"
                            value={postContent}
                            onChange={(e) => setPostContent(e.target.value)}
                            onKeyDown={e => e.key === 'Enter' && handleCreatePost()}
                            className="w-full bg-transparent border-none text-white placeholder-gray-400 focus:outline-none focus:ring-0 text-lg mt-1"
                        />
                        {showLinkInput && (
                            <motion.input
                                initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
                                type="url"
                                placeholder="Paste your portfolio or video link here..."
                                value={portfolioLink}
                                onChange={(e) => setPortfolioLink(e.target.value)}
                                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-sm text-white focus:outline-none focus:border-purple-500 mt-3 transition-colors"
                            />
                        )}
                        {selectedImage && (
                            <div className="relative mt-4 w-max">
                                <img src={selectedImage} alt="Preview" className="h-32 rounded-lg object-cover border border-white/10 shadow-lg" />
                                <button
                                    onClick={() => setSelectedImage('')}
                                    className="absolute -top-2 -right-2 bg-theme-bg text-gray-400 hover:text-white hover:bg-red-500 rounded-full p-1 border border-white/10 transition-colors shadow-sm"
                                >
                                    <X className="w-3.5 h-3.5" />
                                </button>
                            </div>
                        )}
                    </div>
                </div>

                <div className="mt-4 pt-4 border-t border-white/5 flex flex-wrap gap-2 items-center">
                    <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleImageChange}
                        accept="image/*"
                        className="hidden"
                    />
                    <button onClick={() => fileInputRef.current?.click()} className="flex items-center gap-2 px-4 py-2 bg-white/5 rounded-full hover:bg-white/10 text-sm text-gray-300 hover:text-white transition-colors border border-white/5 whitespace-nowrap">
                        <ImageIcon className="w-4 h-4 text-pink-400" /> Photo
                    </button>
                    <button 
                        onClick={() => setShowLinkInput(!showLinkInput)}
                        className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm transition-colors border whitespace-nowrap ${showLinkInput ? 'bg-purple-500/20 text-purple-300 border-purple-500/30' : 'bg-white/5 text-gray-300 hover:bg-white/10 hover:text-white border-white/5'}`}
                    >
                        <Video className="w-4 h-4 text-purple-400" /> Portfolio Link
                    </button>

                    <button
                        onClick={handleCreatePost}
                        disabled={!postContent.trim() || submitting}
                        className="ml-auto px-6 py-2 bg-lavender rounded-full text-white text-sm font-semibold hover:bg-lavender-dark disabled:opacity-50 transition-colors shadow-lg shadow-lavender/20 flex items-center gap-2"
                    >
                        {submitting ? 'Posting...' : 'Post'} <Send className="w-3 h-3" />
                    </button>
                </div>
            </div>

            {/* Dynamic Feed */}
            {loading ? (
                <div className="flex justify-center py-12">
                    <div className="w-8 h-8 border-4 border-lavender border-t-transparent rounded-full animate-spin"></div>
                </div>
            ) : posts.length > 0 ? (
                <div className="space-y-6">
                    {posts.map(post => (
                        <PostCard
                            key={post.id}
                            post={post}
                            onDelete={(id) => setPosts(posts.filter(p => p.id !== id))}
                        />
                    ))}
                </div>
            ) : (
                <div className="text-center py-12 text-gray-500 glass-effect rounded-2xl border border-white/5">
                    <p>No posts to show right now. Be the first to post!</p>
                </div>
            )}
        </div>
    );
}
