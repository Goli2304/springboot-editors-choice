import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { portfolioStagger, portfolioItem } from '../utils/animations';
import { useAuth } from '../context/AuthContext';
import { getPortfolioById, followUser, unfollowUser, getFollowing, getReflectionsByPortfolio, createReflection, getUserById } from '../services/api';
import TopNavBar from '../components/TopNavBar';
import ProgressiveImage from '../components/ProgressiveImage';
import PortfolioDetailsSkeleton from '../components/PortfolioDetailsSkeleton';
import { useAdminSync } from '../hooks/useAdminSync';
import { MapPin, Briefcase, IndianRupee, Star, Edit, Eye, Bookmark, LayoutGrid, CheckCircle, Mail, UserPlus, UserCheck, Loader2, ArrowLeft, MessageSquare } from 'lucide-react';

export default function PortfolioDetails() {
    const { id } = useParams();
    const { user } = useAuth();
    const navigate = useNavigate();

    const [portfolio, setPortfolio] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeMediaIndex, setActiveMediaIndex] = useState(0);
    const [isFollowing, setIsFollowing] = useState(false);

    // Reflections State
    const [reflections, setReflections] = useState([]);
    const [newReflectionText, setNewReflectionText] = useState('');
    const [submittingReflection, setSubmittingReflection] = useState(false);

    const fetchPortfolioData = useCallback(async () => {
        try {
            const res = await getPortfolioById(id);
            setPortfolio(res.data);

            if (user && res.data.userId !== user.id) {
                const followingRes = await getFollowing(user.id);
                setIsFollowing(followingRes.data.some(f => f.followingId === res.data.userId));
            }

            // Fetch Reflections and their authors
            const refRes = await getReflectionsByPortfolio(id);
            // We need to fetch author details for each reflection
            const reflectionsWithAuthors = await Promise.all(
                refRes.data.map(async (ref) => {
                    try {
                        const userRes = await getUserById(ref.userId);
                        return { ...ref, author: userRes.data };
                    } catch (e) {
                        return { ...ref, author: { name: 'Unknown User' } };
                    }
                })
            );
            setReflections(reflectionsWithAuthors);
        } catch (err) {
            console.error("Failed to load portfolio", err);
            if (err.response?.status === 404) {
                // Portfolio was likely deleted by admin, redirect back
                navigate('/portfolios');
            }
        } finally {
            setLoading(false);
        }
    }, [id, user, navigate]);

    useEffect(() => {
        fetchPortfolioData();
    }, [id, fetchPortfolioData]);

    // Sync portfolio details if admin deletes something
    useAdminSync(fetchPortfolioData);

    const handleFollowToggle = async () => {
        if (!user) return navigate('/login');
        try {
            if (isFollowing) {
                await unfollowUser(user.id, portfolio.userId);
                setIsFollowing(false);
            } else {
                await followUser(user.id, portfolio.userId);
                setIsFollowing(true);
            }
        } catch (err) {
            console.error("Failed to toggle follow", err);
        }
    };

    const handleReflectionSubmit = async (e) => {
        e.preventDefault();
        if (!user) return navigate('/login');
        if (!newReflectionText.trim()) return;

        setSubmittingReflection(true);
        try {
            const res = await createReflection({
                portfolioId: id,
                userId: user.id,
                content: newReflectionText
            });
            // Instantly append with current user as author
            setReflections(prev => [{ ...res.data, author: user }, ...prev]);
            setNewReflectionText('');
        } catch (err) {
            console.error("Failed to submit reflection", err);
        } finally {
            setSubmittingReflection(false);
        }
    };

    if (loading) {
        return <PortfolioDetailsSkeleton />;
    }

    if (!portfolio) {
        return (
            <div className="min-h-screen bg-theme-bg text-theme-text flex flex-col items-center justify-center gap-4">
                <h1 className="text-2xl font-bold">Portfolio Not Found</h1>
                <Link to="/portfolios" className="text-lavender hover:underline flex items-center gap-2"><ArrowLeft className="w-4 h-4" /> Back to directory</Link>
            </div>
        );
    }

    const isOwner = user?.id === portfolio.userId;
    const { basicInfo, about, skills, media, stats, availability, theme } = portfolio;
    const activeMedia = media && media.length > 0 ? media[activeMediaIndex] : null;

    // Apply inline font styles based on theme selection
    const themeFont = theme?.font === 'font-poppins' ? 'font-poppins' :
        theme?.font === 'font-serif' ? 'font-serif' : 'font-inter';

    return (
        <div className={`min-h-screen ${themeFont} text-theme-text transition-colors duration-300 pb-20`} style={{ backgroundColor: theme?.background === 'dark' ? '#121212' : theme?.background === 'midnight' ? '#0b0f19' : 'var(--color-bg)' }}>
            <TopNavBar />

            <motion.main
                variants={portfolioStagger}
                initial="hidden"
                animate="show"
                className="max-w-[1400px] mx-auto px-4 pt-24 grid grid-cols-1 lg:grid-cols-3 gap-8 relative"
            >

                {/* Left Side: Media Gallery */}
                <motion.div variants={portfolioItem} className="lg:col-span-2 space-y-6">

                    {/* Main Preview Screen */}
                    <motion.div
                        layoutId={`portfolio-${id}`}
                        className="w-full aspect-video bg-black/5 rounded-2xl overflow-hidden border border-theme-border shadow-[0_8px_30px_rgb(0,0,0,0.12)] relative group flex items-center justify-center"
                        style={{ borderColor: theme?.themeColor ? `${theme.themeColor}30` : '' }}
                    >
                        {activeMedia ? (
                            activeMedia.type === 'image' ? (
                                <ProgressiveImage src={activeMedia.preview} alt={activeMedia.title} className="w-full h-full bg-black" />
                            ) : (
                                <div className="w-full h-full bg-black flex items-center justify-center relative">
                                    <div className="text-white text-center">
                                        <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4 backdrop-blur-sm cursor-pointer hover:scale-110 transition-transform">
                                            <div className="w-0 h-0 border-t-8 border-t-transparent border-l-[14px] border-l-white border-b-8 border-b-transparent ml-1"></div>
                                        </div>
                                        <p className="font-medium">{activeMedia.title}</p>
                                    </div>
                                </div>
                            )
                        ) : (
                            <div className="text-theme-muted font-medium">No media uploaded yet.</div>
                        )}

                        {/* Status Badges Overlay */}
                        <div className="absolute top-4 right-4 flex gap-2">
                            {availability && (
                                <span className="px-4 py-1.5 bg-green-500/90 backdrop-blur-md text-white text-xs font-bold rounded-full flex items-center gap-1.5 shadow-lg">
                                    <CheckCircle className="w-3.5 h-3.5" /> Available Now
                                </span>
                            )}
                        </div>
                    </motion.div>

                    {/* Media Thumbnails */}
                    {media && media.length > 1 && (
                        <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide py-2">
                            {media.map((item, idx) => (
                                <button
                                    key={item.id}
                                    onClick={() => setActiveMediaIndex(idx)}
                                    className={`relative flex-shrink-0 w-32 aspect-video rounded-xl overflow-hidden border-2 transition-all ${activeMediaIndex === idx ? 'border-none ring-2 ring-offset-2 bg-black' : 'border-transparent opacity-60 hover:opacity-100'} bg-theme-surface`}
                                    style={activeMediaIndex === idx ? { ringColor: theme?.themeColor || '#C8A2C8', ringOffsetColor: theme?.background === 'dark' ? '#121212' : '#ffffff' } : {}}
                                >
                                    {item.type === 'image' ? (
                                        <ProgressiveImage src={item.preview} className="w-full h-full" alt="thumbnail" />
                                    ) : (
                                        <div className="w-full h-full bg-black/80 flex items-center justify-center text-white text-[10px] p-2 text-center">
                                            Video
                                        </div>
                                    )}
                                </button>
                            ))}
                        </div>
                    )}

                    {/* Rich Details Section */}
                    <div className="glass-effect rounded-2xl p-8 mt-10">
                        <h2 className="text-2xl font-bold mb-6" style={{ color: theme?.themeColor || 'inherit' }}>About This Portfolio</h2>
                        <div className="prose prose-sm md:prose-base dark:prose-invert max-w-none text-theme-text/80 whitespace-pre-wrap leading-relaxed">
                            {about || "No description provided."}
                        </div>

                        <div className="mt-10 pt-8 border-t border-theme-border">
                            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                                <LayoutGrid className="w-5 h-5 text-theme-muted" /> Specialized Skills
                            </h3>
                            <div className="flex flex-wrap gap-2">
                                {skills && skills.length > 0 ? skills.map(skill => (
                                    <span key={skill} className="px-4 py-2 bg-theme-surface border border-theme-border rounded-xl text-sm font-semibold text-theme-text shadow-sm" style={{ borderLeftColor: theme?.themeColor, borderLeftWidth: '3px' }}>
                                        {skill}
                                    </span>
                                )) : <span className="text-theme-muted text-sm">No skills listed.</span>}
                            </div>
                        </div>
                    </div>
                </motion.div>

                {/* Right Side: Profile Card & Actions */}
                <motion.div variants={portfolioItem} className="space-y-6">
                    <motion.div
                        className="glass-effect rounded-3xl p-6 sm:p-8 sticky top-28 border border-theme-border shadow-2xl relative overflow-hidden"
                    >
                        {/* Decorative background element matching theme color */}
                        <div className="absolute top-0 left-0 w-full h-32 opacity-20" style={{ background: `linear-gradient(to bottom, ${theme?.themeColor || '#C8A2C8'}, transparent)` }}></div>

                        <div className="relative flex flex-col items-center text-center mt-4">
                            <img src={basicInfo?.profileImage || `https://ui-avatars.com/api/?name=${basicInfo?.fullName || 'User'}&background=random`} alt="Creator" className="w-28 h-28 rounded-full border-4 shadow-xl object-cover" style={{ borderColor: theme?.background === 'dark' ? '#1f1f1f' : '#ffffff' }} />

                            <h1 className="text-2xl font-bold mt-4 mb-1">{basicInfo?.fullName}</h1>
                            <p className="text-theme-muted font-medium mb-4">{basicInfo?.professionalTitle || "Creative Professional"}</p>

                            <div className="flex items-center justify-center gap-2 mb-6 text-sm font-bold bg-theme-surface/80 backdrop-blur px-4 py-1.5 rounded-full border border-theme-border">
                                <Star className="w-4 h-4 text-yellow-500 fill-current" />
                                <span>{basicInfo?.rating || "N/A"} Rating</span>
                            </div>

                            {/* Stats Widget - Positioned after Rating */}
                            <div className="w-full mb-6 flex justify-between bg-theme-surface/30 rounded-2xl p-4 border border-theme-border">
                                <div className="text-center flex-1">
                                    <div className="flex items-center justify-center gap-1.5 text-theme-muted text-[10px] font-bold uppercase tracking-wide mb-1"><Eye className="w-3.5 h-3.5" /> Views</div>
                                    <div className="text-lg font-bold">{stats?.views || 0}</div>
                                </div>
                                <div className="w-[1px] bg-theme-border mx-2"></div>
                                <div className="text-center flex-1">
                                    <div className="flex items-center justify-center gap-1.5 text-theme-muted text-[10px] font-bold uppercase tracking-wide mb-1"><Bookmark className="w-3.5 h-3.5" /> Saves</div>
                                    <div className="text-lg font-bold">{stats?.saves || 0}</div>
                                </div>
                                <div className="w-[1px] bg-theme-border mx-2"></div>
                                <div className="text-center flex-1">
                                    <div className="flex items-center justify-center gap-1.5 text-theme-muted text-[10px] font-bold uppercase tracking-wide mb-1"><LayoutGrid className="w-3.5 h-3.5" /> Projects</div>
                                    <div className="text-lg font-bold">{stats?.projectsCount || 0}</div>
                                </div>
                            </div>

                            <div className="w-full flex flex-col gap-3 py-6 border-y border-theme-border mb-6 text-sm text-left">
                                <div className="flex justify-between">
                                    <span className="text-theme-muted flex items-center gap-2"><MapPin className="w-4 h-4" /> Location</span>
                                    <span className="font-semibold">{basicInfo?.location || "Anywhere"}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-theme-muted flex items-center gap-2"><Briefcase className="w-4 h-4" /> Experience</span>
                                    <span className="font-semibold">{basicInfo?.experience || "N/A"}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-theme-muted flex items-center gap-2"><IndianRupee className="w-4 h-4" /> Rate</span>
                                    <span className="font-semibold">{portfolio.basicInfo?.hourlyRate?.replace('$', '₹') || "Negotiable"}</span>
                                </div>
                            </div>

                            {/* Actions CTA */}
                            <div className="w-full flex gap-3">
                                {isOwner ? (
                                    <button
                                        onClick={() => navigate(`/portfolio/edit/${id}`)}
                                        className="w-full py-3.5 rounded-xl font-bold transition-all shadow-md flex items-center justify-center gap-2"
                                        style={{ backgroundColor: theme?.themeColor || '#C8A2C8', color: '#fff' }}
                                    >
                                        <Edit className="w-5 h-5" /> Edit Portfolio
                                    </button>
                                ) : (
                                    <>
                                        <button
                                            className="flex-1 py-3.5 rounded-xl font-bold transition-all shadow-md flex items-center justify-center gap-2"
                                            style={{ backgroundColor: theme?.themeColor || '#C8A2C8', color: '#fff' }}
                                        >
                                            <Mail className="w-5 h-5" /> Collaborate
                                        </button>
                                        <button
                                            onClick={handleFollowToggle}
                                            className="w-14 h-14 rounded-xl flex items-center justify-center border-2 transition-colors shrink-0"
                                            style={{ borderColor: theme?.themeColor || '#C8A2C8', color: isFollowing ? (theme?.themeColor || '#C8A2C8') : 'inherit', backgroundColor: isFollowing ? `${theme?.themeColor}15` : 'transparent' }}
                                            title={isFollowing ? "Unfollow" : "Follow"}
                                        >
                                            {isFollowing ? <UserCheck className="w-5 h-5" /> : <UserPlus className="w-5 h-5" />}
                                        </button>
                                    </>
                                )}
                            </div>
                        </div>
                    </motion.div>

                </motion.div>

                {/* Reflections Section */}
                <motion.div variants={portfolioItem} className="mt-12 w-full max-w-4xl mx-auto space-y-8">
                    <div className="flex items-center gap-3 mb-6">
                        <MessageSquare className="w-6 h-6" style={{ color: theme?.themeColor || '#C8A2C8' }} />
                        <h2 className="text-2xl font-bold font-poppins">Reflections & Reviews</h2>
                        <span className="bg-theme-surface border border-theme-border text-theme-muted text-xs font-bold px-3 py-1 rounded-full">{reflections.length}</span>
                    </div>

                    {/* Reflection Input */}
                    <div className="glass-effect rounded-2xl p-6 border border-theme-border">
                        {user ? (
                            <form onSubmit={handleReflectionSubmit} className="flex gap-4">
                                <div className="w-10 h-10 rounded-full bg-theme-surface overflow-hidden shrink-0 border border-theme-border">
                                    <img src={user.profileImage || `https://ui-avatars.com/api/?name=${user.firstName}&background=random`} alt="You" />
                                </div>
                                <div className="flex-1 flex flex-col gap-3">
                                    <textarea
                                        value={newReflectionText}
                                        onChange={(e) => setNewReflectionText(e.target.value)}
                                        placeholder="Share your thoughts on this portfolio..."
                                        className="w-full bg-black/20 border border-theme-border rounded-xl p-3 text-sm focus:outline-none focus:border-lavender text-theme-text resize-none min-h-[100px]"
                                    />
                                    <div className="flex justify-end">
                                        <button
                                            type="submit"
                                            disabled={!newReflectionText.trim() || submittingReflection}
                                            className="bg-lavender text-white px-6 py-2 rounded-lg font-bold hover:bg-lavender-dark transition-colors disabled:opacity-50 text-sm"
                                        >
                                            {submittingReflection ? 'Posting...' : 'Post Reflection'}
                                        </button>
                                    </div>
                                </div>
                            </form>
                        ) : (
                            <div className="text-center py-4">
                                <p className="text-theme-muted mb-3">Sign in to leave a reflection on this portfolio.</p>
                                <button onClick={() => navigate('/login')} className="bg-theme-surface border border-theme-border text-theme-text px-6 py-2 rounded-lg font-bold hover:bg-theme-surface-hover transition-colors">Sign In</button>
                            </div>
                        )}
                    </div>

                    {/* Reflections List */}
                    <div className="space-y-4 pb-12">
                        {reflections.map(ref => (
                            <div key={ref.id} className="glass-effect rounded-2xl p-6 border border-theme-border flex gap-4">
                                <div className="w-10 h-10 rounded-full bg-theme-surface overflow-hidden shrink-0 border border-theme-border">
                                    <img src={ref.author?.profileImage || `https://ui-avatars.com/api/?name=${ref.author?.firstName}&background=random`} alt={ref.author?.firstName} />
                                </div>
                                <div>
                                    <div className="flex items-center gap-2 mb-1">
                                        <h4 className="font-bold text-sm">{ref.author?.firstName} {ref.author?.lastName}</h4>
                                        <span className="text-[10px] text-theme-muted">{new Date(ref.createdAt).toLocaleDateString()}</span>
                                    </div>
                                    <p className="text-sm text-theme-text/80 whitespace-pre-wrap">{ref.content}</p>
                                </div>
                            </div>
                        ))}
                        {reflections.length === 0 && (
                            <div className="text-center py-10 text-theme-muted italic">
                                No reflections yet. Be the first to share your thoughts!
                            </div>
                        )}
                    </div>
                </motion.div>
            </motion.main>
        </div>
    );
}
