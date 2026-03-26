import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Camera, MapPin, Link as LinkIcon, Calendar, Edit3, Grid, Star, MessageSquare, Trophy, Medal, ArrowLeft, Zap } from 'lucide-react';
import TopNavBar from '../components/TopNavBar';
import { useAuth } from '../context/AuthContext';
import { useParams, useNavigate } from 'react-router-dom';
import { buttonInteraction } from '../utils/animations';
import { getUserById, getUsers, getPostsByUserId, getPortfolioByUserId, getFollowers, getFollowing, followUser, unfollowUser, getParticipationsByUserId, getChallenges, updateUser } from '../services/api';
import PostCard from '../components/PostCard';
import PortfolioCard from '../components/PortfolioCard';
import { useAdminSync } from '../hooks/useAdminSync';
import RatingModal from '../components/RatingModal';
import { getRatingsByCreator } from '../services/api';

export default function Profile() {
    const { user } = useAuth();
    const { id } = useParams();
    const navigate = useNavigate();

    // Use URL ID if viewing someone else, otherwise fallback to logged-in user
    // Fixed: Do not use parseInt for MongoDB Hex IDs
    const profileId = id ? id : user?.id;
    const isOwner = user?.id === profileId;

    const [profileUser, setProfileUser] = useState(null);
    const [posts, setPosts] = useState([]);
    const [portfolio, setPortfolio] = useState(null);
    const [followers, setFollowers] = useState([]);
    const [following, setFollowing] = useState([]);
    const [allUsers, setAllUsers] = useState([]);
    const [socialModal, setSocialModal] = useState({ isOpen: false, type: null });
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('posts');
    const [isFollowing, setIsFollowing] = useState(false);
    const [participations, setParticipations] = useState([]);
    const [allChallenges, setAllChallenges] = useState([]);
    const [ratings, setRatings] = useState([]);
    const [ratingModalOpen, setRatingModalOpen] = useState(false);

    // Track which profile has been counted in this specific session/mount to avoid double-counting on syncs
    const lastCountedProfileId = useRef(null);

    const fetchProfileData = useCallback(async () => {
        if (!profileId) return;
        setLoading(true);
        try {
            // Fetch User Details
            const userRes = await getUserById(profileId);
            const fetchedUser = userRes.data;
            setProfileUser(fetchedUser);

            // Increment profile views if viewing someone else's profile and haven't counted it yet this visit
            if (user && !isOwner && lastCountedProfileId.current !== profileId) {
                try {
                    await updateUser(profileId, {
                        profileViews: (fetchedUser.profileViews || 0) + 1
                    });
                    lastCountedProfileId.current = profileId; // Mark as counted
                } catch (vErr) {
                    console.error("Scale error incrementing views", vErr);
                }
            }

            // Fetch Posts
            const postsRes = await getPostsByUserId(profileId);
            setPosts(postsRes.data);

            // Fetch Portfolio (if exists)
            const portRes = await getPortfolioByUserId(profileId);
            if (portRes.data.length > 0) setPortfolio(portRes.data[0]);
            else setPortfolio(null); // Reset if it was deleted

            // Fetch Followers
            const followersRes = await getFollowers(profileId);
            setFollowers(followersRes.data);

            // Fetch Following
            const followingRes = await getFollowing(profileId);
            setFollowing(followingRes.data);

            // Fetch All Users for mapping social relations
            const usersRes = await getUsers();
            setAllUsers(usersRes.data);

            // Fetch challenge participations
            try {
                const [partRes, chRes] = await Promise.all([
                    getParticipationsByUserId(profileId),
                    getChallenges(),
                ]);
                setParticipations(partRes.data);
                setAllChallenges(chRes.data);
            } catch (_) { /* challenges optional */ }

            // Fetch Ratings
            try {
                const ratingsRes = await getRatingsByCreator(profileId);
                setRatings(ratingsRes.data || []);
            } catch (err) { console.error("Error fetching ratings", err); }

            // Check Follow Status
            if (user && !isOwner) {
                const amIFollowing = followersRes.data.some(f => f.followerId === user.id);
                setIsFollowing(amIFollowing);
            }
        } catch (err) {
            console.error("Error fetching profile", err);
            if (err.response?.status === 404) {
                // If the profile we are viewing is deleted, navigate away
                if (isOwner) {
                    // AuthContext polling will handle logout if owner is deleted, 
                    // but we can be proactive here too.
                } else {
                    navigate('/creators');
                }
            }
        }
        setLoading(false);
    }, [profileId, user, isOwner, navigate]);

    useEffect(() => {
        if (!profileId) {
            navigate('/login'); // Redirect if no auth state
            return;
        }
        fetchProfileData();
    }, [profileId, fetchProfileData, navigate]);

    // Sync profile data if admin deletes something
    useAdminSync(fetchProfileData);

    const handleFollowToggle = async () => {
        if (!user) return;
        try {
            if (isFollowing) {
                await unfollowUser(user.id, profileId);
                setFollowers(prev => prev.filter(f => f.followerId !== user.id));
                setIsFollowing(false);
            } else {
                const res = await followUser(user.id, profileId);
                setFollowers(prev => [...prev, res.data]);
                setIsFollowing(true);

                // Send notification
                await createNotification({
                    userId: profileId,
                    type: 'follow',
                    title: `${user.name || 'Someone'} started following you.`
                });
            }
        } catch (err) {
            console.error(err);
        }
    };

    return (
        <div className="min-h-screen bg-theme-bg text-theme-text font-inter transition-colors duration-300">
            <TopNavBar />
            <main className="max-w-[1200px] mx-auto px-4 pt-24 pb-12">
                <button
                    onClick={() => navigate(-1)}
                    className="group mb-8 flex items-center gap-3 px-4 py-2 rounded-xl bg-theme-surface border border-theme-border text-theme-text hover:bg-theme-surface-hover hover:border-lavender hover:text-lavender transition-all duration-300 shadow-lg shadow-black/20"
                >
                    <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
                    <span className="font-bold tracking-wide uppercase text-xs">Back to feed</span>
                </button>

                {loading && !profileUser ? (
                    <div className="min-h-[60vh] flex items-center justify-center">
                        <div className="w-12 h-12 border-4 border-lavender border-t-transparent rounded-full animate-spin"></div>
                    </div>
                ) : !profileUser ? (
                    <div className="min-h-[60vh] flex items-center justify-center text-white">Profile not found.</div>
                ) : (
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-effect rounded-3xl overflow-hidden border border-white/10 mb-8 relative">

                        {/* Cover Banner */}
                        <div
                            className={`h-48 md:h-64 w-full relative ${!profileUser.coverImage ? 'bg-gradient-to-r from-blue-600 via-lavender to-purple-600' : 'bg-black/20'}`}
                            style={profileUser.coverImage ? { backgroundImage: `url(${profileUser.coverImage})`, backgroundSize: 'cover', backgroundPosition: 'center' } : {}}
                        >
                            {isOwner && (
                                <button onClick={() => navigate('/settings')} className="absolute top-4 right-4 bg-black/40 hover:bg-black/80 text-white backdrop-blur px-4 py-2 rounded-lg text-sm font-semibold flex items-center gap-2 transition-colors border border-white/10 shadow-xl">
                                    <Edit3 className="w-4 h-4" /> Edit Cover
                                </button>
                            )}
                        </div>

                        <div className="px-6 md:px-12 pb-12 relative">

                            {/* Header Flex */}
                            <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-8">
                                <div className="flex items-end gap-6 mt-[-60px] md:mt-[-80px]">
                                    {/* Profile Image */}
                                    <div className="w-32 h-32 md:w-40 md:h-40 rounded-full border-4 border-theme-bg bg-theme-surface overflow-hidden shadow-2xl relative z-10 transition-colors">
                                        <img src={profileUser.profileImage || `https://ui-avatars.com/api/?name=${profileUser.name}&background=C8A2C8&color=fff&size=256`} alt="Profile" className="w-full h-full object-cover" />
                                    </div>

                                    <div className="mb-[-12px]"> {/* Pushed the name down more to sit clearly below the cover visual boundary */}
                                        <h1 className="text-3xl font-bold font-poppins text-white tracking-tight">{profileUser.name}</h1>
                                        <p className="text-lavender font-medium mt-0.5">{profileUser.role.toUpperCase()}</p>
                                        <div className="flex items-center gap-4 mt-2 text-sm text-gray-400">
                                            <button onClick={() => setSocialModal({ isOpen: true, type: 'followers' })} className="hover:text-white transition-colors">
                                                <strong className="text-white">{followers.length}</strong> Followers
                                            </button>
                                            <button onClick={() => setSocialModal({ isOpen: true, type: 'following' })} className="hover:text-white transition-colors">
                                                <strong className="text-white">{following.length}</strong> Following
                                            </button>
                                            {ratings.length > 0 && (
                                                <div className="flex items-center gap-1.5 text-yellow-500 font-bold bg-yellow-500/10 px-2 py-0.5 rounded-full border border-yellow-500/20 shadow-sm">
                                                    <Star className="w-3.5 h-3.5 fill-yellow-500" />
                                                    <span>{(ratings.reduce((acc, r) => acc + r.rating, 0) / ratings.length).toFixed(1)}</span>
                                                    <span className="text-gray-500 text-[10px] font-medium ml-0.5">({ratings.length})</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* Action Buttons */}
                                <div className="flex flex-wrap gap-3 w-full md:w-auto">
                                    {!isOwner ? (
                                        <>
                                            <motion.button
                                                variants={buttonInteraction}
                                                whileHover="hover"
                                                whileTap="tap"
                                                onClick={handleFollowToggle}
                                                className={`flex-1 md:flex-none font-bold px-8 py-3 rounded-xl transition-colors shadow-lg ${isFollowing ? 'bg-white/10 text-white border border-white/20 hover:bg-white/20' : 'bg-lavender text-white hover:bg-lavender-dark shadow-lavender/20'}`}
                                            >
                                                {isFollowing ? 'Following' : 'Follow'}
                                            </motion.button>
                                            <motion.button
                                                variants={buttonInteraction}
                                                whileHover="hover"
                                                whileTap="tap"
                                                onClick={() => navigate(`/messages?userId=${profileId}`)}
                                                className="hidden md:flex items-center gap-2 bg-theme-surface border border-theme-border hover:bg-theme-surface-hover text-theme-text font-bold py-2.5 px-6 rounded-xl transition-colors"
                                            >
                                                <MessageSquare className="w-4 h-4" /> Message
                                            </motion.button>
                                            {portfolio && (
                                                <motion.button
                                                    variants={buttonInteraction}
                                                    whileHover="hover"
                                                    whileTap="tap"
                                                    onClick={() => navigate(`/portfolio/${portfolio.id}`)}
                                                    className="hidden md:flex items-center gap-2 bg-theme-surface border border-lavender/30 text-lavender hover:bg-lavender/10 font-bold py-2.5 px-6 rounded-xl transition-colors shadow-sm"
                                                >
                                                    Open Portfolio
                                                </motion.button>
                                            )}
                                            {user && !isOwner && (
                                                <motion.button
                                                    variants={buttonInteraction}
                                                    whileHover="hover"
                                                    whileTap="tap"
                                                    onClick={() => setRatingModalOpen(true)}
                                                    className="flex items-center gap-2 bg-yellow-500/10 border border-yellow-500/30 text-yellow-500 hover:bg-yellow-500/20 font-bold py-2.5 px-6 rounded-xl transition-colors"
                                                >
                                                    <Star className="w-4 h-4" /> Rate Member
                                                </motion.button>
                                            )}
                                        </>
                                    ) : (
                                        <motion.button
                                            variants={buttonInteraction}
                                            whileHover="hover"
                                            whileTap="tap"
                                            onClick={() => navigate('/settings')}
                                            className="flex-1 md:flex-none bg-white/5 border border-white/10 text-white font-bold px-8 py-3 rounded-xl hover:bg-white/10 transition-colors flex items-center justify-center gap-2"
                                        >
                                            <Edit3 className="w-4 h-4" /> Edit Profile
                                        </motion.button>
                                    )}
                                </div>
                            </div>

                            {/* Content Grid */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                                {/* Left Col - Bio & Details */}
                                <div className="md:col-span-1 space-y-6">
                                    <div>
                                        <h3 className="text-sm font-semibold uppercase tracking-widest text-gray-400 mb-3">About</h3>
                                        <p className="text-gray-300 text-sm leading-relaxed font-light whitespace-pre-line">
                                            {profileUser.bio || "No bio provided."}
                                        </p>
                                    </div>

                                    <div className="space-y-3 pt-4 border-t border-white/10 text-sm text-gray-300">
                                        <div className="flex items-center gap-3"><Calendar className="w-4 h-4 text-gray-400" /> Joined {new Date(profileUser.createdAt).getFullYear()}</div>
                                        <div className="flex items-center gap-3"><MessageSquare className="w-4 h-4 text-blue-400" /> {profileUser.email}</div>
                                    </div>

                                    {portfolio && portfolio.skills && portfolio.skills.length > 0 && (
                                        <div className="pt-4 border-t border-white/10">
                                            <h3 className="text-sm font-semibold uppercase tracking-widest text-gray-400 mb-3">Skills</h3>
                                            <div className="flex flex-wrap gap-2">
                                                {portfolio.skills.map(skill => (
                                                    <span key={skill} className="bg-white/5 px-3 py-1.5 rounded-lg text-xs font-semibold text-gray-300 border border-white/5">{skill}</span>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {/* ── ACHIEVEMENTS ── */}
                                    {profileUser.role?.toLowerCase() === 'creator' && (
                                        <div className="pt-4 border-t border-white/10">
                                            <h3 className="text-sm font-semibold uppercase tracking-widest text-gray-400 mb-3 flex items-center gap-2">
                                                <Trophy className="w-4 h-4 text-yellow-400" /> Achievements
                                            </h3>
                                            {participations.length === 0 ? (
                                                <div className="flex items-center gap-3 p-3 rounded-xl border border-white/5 bg-white/3 text-xs text-gray-500">
                                                    <span className="text-lg">🎖️</span>
                                                    <p>No challenge participations yet.</p>
                                                </div>
                                            ) : (
                                                <div className="space-y-2">
                                                    {participations.map(part => {
                                                        const challenge = allChallenges.find(c => c.id === part.challengeId || String(c.id) === String(part.challengeId));
                                                        const rank = part.rank;
                                                        const isWinner = rank && rank <= 3;
                                                        const rankColors = {
                                                            1: 'text-yellow-400 border-yellow-400/30 bg-yellow-400/10',
                                                            2: 'text-gray-300 border-gray-300/30 bg-gray-300/10',
                                                            3: 'text-orange-400 border-orange-400/30 bg-orange-400/10'
                                                        };
                                                        const rankEmoji = { 1: '🥇', 2: '🥈', 3: '🥉' };
                                                        return (
                                                            <div key={part.id} className={`flex items-start gap-3 p-3 rounded-xl border text-xs font-semibold ${isWinner ? rankColors[rank] : 'bg-white/5 border-white/10 text-gray-400'}`}>
                                                                <span className="text-base leading-none mt-0.5">
                                                                    {isWinner ? rankEmoji[rank] : '🎖️'}
                                                                </span>
                                                                <div className="flex-1 min-w-0">
                                                                    <p className={`font-bold truncate ${isWinner ? '' : 'text-gray-300'}`}>
                                                                        {challenge?.title || `Challenge #${part.challengeId}`}
                                                                    </p>
                                                                    <p className="mt-0.5 opacity-80">
                                                                        {isWinner
                                                                            ? `🏆 Rank #${rank} Winner`
                                                                            : rank
                                                                                ? `Participated · Rank #${rank}`
                                                                                : 'Participated'}
                                                                    </p>
                                                                </div>
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>

                                {/* Right Col - Feed/Portfolio */}
                                <div className="md:col-span-2">
                                    <div className="flex gap-6 border-b border-white/10 mb-6 font-semibold">
                                        <button
                                            onClick={() => setActiveTab('posts')}
                                            className={`pb-4 transition-colors ${activeTab === 'posts' ? 'text-white border-b-2 border-lavender' : 'text-gray-400 hover:text-gray-200'}`}
                                        >
                                            Posts ({posts.length})
                                        </button>
                                        <button
                                            onClick={() => setActiveTab('portfolio')}
                                            className={`pb-4 transition-colors ${activeTab === 'portfolio' ? 'text-white border-b-2 border-lavender' : 'text-gray-400 hover:text-gray-200'}`}
                                        >
                                            {profileUser.role?.toLowerCase() === 'client' ? 'About' : 'Portfolio'}
                                        </button>
                                    </div>

                                    {/* Tab Content */}
                                    <AnimatePresence mode="wait">
                                        {activeTab === 'posts' && (
                                            <motion.div
                                                key="posts"
                                                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                                                className="space-y-6"
                                            >
                                                {posts.length > 0 ? (
                                                    posts.map(post => (
                                                        <PostCard key={post.id} post={post} onDelete={(id) => setPosts(posts.filter(p => p.id !== id))} />
                                                    ))
                                                ) : (
                                                    <div className="text-center py-12 text-gray-500 glass-effect rounded-2xl border border-white/5">
                                                        <MessageSquare className="w-12 h-12 mx-auto mb-3 opacity-20" />
                                                        <p>No posts yet.</p>
                                                    </div>
                                                )}
                                            </motion.div>
                                        )}

                                        {activeTab === 'portfolio' && (
                                            <motion.div
                                                key="portfolio"
                                                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                                            >
                                                {profileUser.role?.toLowerCase() === 'client' ? (
                                                    <div className="space-y-6">
                                                        <div className="glass-effect rounded-2xl border border-white/5 p-6 space-y-6">
                                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                                                <div className="space-y-2">
                                                                    <label className="text-xs font-semibold text-gray-400 uppercase tracking-widest">Company / Channel / Studio Name</label>
                                                                    <div className="bg-white/5 p-3 rounded-xl border border-white/10 text-white truncate">
                                                                        {profileUser.companyName || "Not provided"}
                                                                    </div>
                                                                </div>
                                                                <div className="space-y-2">
                                                                    <label className="text-xs font-semibold text-gray-400 uppercase tracking-widest">Type</label>
                                                                    <div className="bg-white/5 p-3 rounded-xl border border-white/10 text-white capitalize">
                                                                        {profileUser.entityType === 'Custom' ? (profileUser.customEntityType || 'Custom') : (profileUser.entityType || "Not specified")}
                                                                    </div>
                                                                </div>
                                                                <div className="space-y-2">
                                                                    <label className="text-xs font-semibold text-gray-400 uppercase tracking-widest">Mobile Number</label>
                                                                    <div className="bg-white/5 p-3 rounded-xl border border-white/10 text-white">
                                                                        {profileUser.mobileNumber || "Not provided"}
                                                                    </div>
                                                                </div>
                                                                <div className="space-y-2">
                                                                    <label className="text-xs font-semibold text-gray-400 uppercase tracking-widest">Email Address</label>
                                                                    <div className="bg-white/5 p-3 rounded-xl border border-white/10 text-white">
                                                                        {profileUser.email}
                                                                    </div>
                                                                </div>
                                                                <div className="md:col-span-2 space-y-2">
                                                                    <label className="text-xs font-semibold text-gray-400 uppercase tracking-widest">Details</label>
                                                                    <div className="bg-white/5 p-4 rounded-xl border border-white/10 text-white whitespace-pre-line text-sm leading-relaxed">
                                                                        {profileUser.aboutDetails || "No additional details provided."}
                                                                    </div>
                                                                </div>
                                                            </div>
                                                            {isOwner && (
                                                                <button
                                                                    onClick={() => navigate(`/settings`)}
                                                                    className="w-full bg-lavender/10 border border-lavender/30 hover:bg-lavender text-white font-bold py-3 px-4 rounded-xl transition-all mt-4 shadow-lg shadow-lavender/10"
                                                                >
                                                                    Edit Profile Details
                                                                </button>
                                                            )}
                                                        </div>
                                                    </div>
                                                ) : portfolio ? (
                                                    <div className="space-y-6">
                                                        <PortfolioCard portfolio={portfolio} />
                                                        {isOwner && (
                                                            <button
                                                                onClick={() => navigate(`/portfolio/edit/${portfolio.id}`)}
                                                                className="w-full bg-white/5 border border-white/10 hover:bg-white/10 text-white font-bold py-3 px-4 rounded-xl transition-colors"
                                                            >
                                                                Edit Portfolio Settings
                                                            </button>
                                                        )}
                                                    </div>
                                                ) : (
                                                    <div className="text-center py-12 text-gray-500 glass-effect rounded-2xl border border-white/5">
                                                        <Grid className="w-12 h-12 mx-auto mb-3 opacity-20" />
                                                        <p>This user hasn't created a portfolio yet.</p>
                                                        {isOwner && (
                                                            <button onClick={() => navigate('/portfolio/create')} className="mt-4 bg-lavender text-white px-6 py-2.5 rounded-xl font-bold hover:bg-lavender-dark transition-colors">Create Portfolio</button>
                                                        )}
                                                    </div>
                                                )}
                                            </motion.div>
                                        )}
                                    </AnimatePresence>

                                    {/* Persistent Reflections for Client Side */}
                                    {profileUser.role?.toLowerCase() === 'client' && (
                                        <div className="mt-12 pt-8 border-t border-white/5 space-y-6">
                                            <div className="flex items-center gap-2 px-2">
                                                <Zap className="w-5 h-5 text-lavender" />
                                                <h3 className="text-xl font-bold text-white font-poppins">Reflections</h3>
                                            </div>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                {posts.length > 0 ? (
                                                    posts.map((post) => (
                                                        <PostCard key={post.id} post={post} onDelete={(id) => setPosts(posts.filter(p => p.id !== id))} />
                                                    ))
                                                ) : (
                                                    <div className="col-span-full text-center py-12 glass-effect rounded-2xl border border-white/5">
                                                        <p className="text-gray-500">No reflections to show yet.</p>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>

                        </div>
                    </motion.div>
                )}

                {/* Social Modal */}
                <AnimatePresence>
                    {socialModal.isOpen && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
                            onClick={() => setSocialModal({ isOpen: false, type: null })}
                        >
                            <motion.div
                                initial={{ scale: 0.95, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                exit={{ scale: 0.95, opacity: 0 }}
                                onClick={e => e.stopPropagation()}
                                className="bg-theme-surface border border-theme-border rounded-2xl w-full max-w-md overflow-hidden flex flex-col max-h-[80vh]"
                            >
                                <div className="p-4 border-b border-theme-border flex justify-between items-center">
                                    <h2 className="text-xl font-bold capitalize text-white">{socialModal.type}</h2>
                                    <button onClick={() => setSocialModal({ isOpen: false, type: null })} className="text-gray-400 hover:text-white text-2xl leading-none">&times;</button>
                                </div>
                                <div className="overflow-y-auto p-4 space-y-4">
                                    {(() => {
                                        const listIds = socialModal.type === 'followers'
                                            ? followers.map(f => f.followerId)
                                            : following.map(f => f.followingId);

                                        const listUsers = allUsers.filter(u => listIds.includes(u.id));

                                        if (listUsers.length === 0) {
                                            return <div className="text-center text-gray-500 py-8">No {socialModal.type} yet.</div>;
                                        }

                                        return listUsers.map(u => (
                                            <div key={u.id} className="flex items-center justify-between bg-black/20 p-3 rounded-xl border border-white/5">
                                                <div
                                                    className="flex items-center gap-3 cursor-pointer group"
                                                    onClick={() => {
                                                        setSocialModal({ isOpen: false, type: null });
                                                        navigate(`/profile/${u.id}`);
                                                    }}
                                                >
                                                    <img
                                                        src={u.profileImage || `https://ui-avatars.com/api/?name=${u.name}&background=C8A2C8&color=fff&size=256`}
                                                        alt={u.name}
                                                        className="w-10 h-10 rounded-full object-cover border border-white/10 group-hover:border-lavender transition-colors"
                                                    />
                                                    <div>
                                                        <div className="font-semibold text-white group-hover:text-lavender transition-colors">{u.name}</div>
                                                        <div className="text-xs text-gray-400">{u.role?.toUpperCase()}</div>
                                                    </div>
                                                </div>
                                                {(!user || user.id !== u.id) && (
                                                    <button className="bg-lavender/10 text-lavender hover:bg-lavender hover:text-white transition-colors px-3 py-1.5 rounded-lg text-sm font-semibold flex items-center gap-1">
                                                        <MessageSquare className="w-3 h-3" /> Message
                                                    </button>
                                                )}
                                            </div>
                                        ));
                                    })()}
                                </div>
                            </motion.div>
                        </motion.div>
                    )}
                </AnimatePresence>
                {profileUser && (
                    <RatingModal
                        isOpen={ratingModalOpen}
                        onClose={(refresh) => {
                            setRatingModalOpen(false);
                            if (refresh) fetchProfileData();
                        }}
                        creatorId={profileId}
                        clientId={user?.id}
                        creatorName={profileUser.name}
                    />
                )}
            </main>
        </div>
    );
}
