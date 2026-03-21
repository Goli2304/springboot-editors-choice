import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, MapPin, Star, Filter, CheckCircle, Video, Briefcase, ChevronRight, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import debounce from 'lodash.debounce';

import TopNavBar from '../components/TopNavBar';
import { useAuth } from '../context/AuthContext';
import { staggerContainer, cardVariants, mobileMenuVariants, buttonInteraction } from '../utils/animations';
import { getUsers, followUser, getPortfolios, createHireRequest, createNotification, getRatings } from '../services/api';
import { toast } from 'react-hot-toast';

export default function Creators() {
    const { user, activeRole } = useAuth();
    const navigate = useNavigate();

    const [creators, setCreators] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');

    // Drawer/Filter State
    const [isFilterOpen, setIsFilterOpen] = useState(false);
    const [sortBy, setSortBy] = useState('all_rating');
    const [filters, setFilters] = useState({
        skill: '',
        experience: '',
        city: '',
        verifiedOnly: false
    });

    const SKILLS = ['Video Editor', 'Motion Designer', 'Graphic Designer', 'Script Writer', 'Thumbnail Artist'];
    const CITIES = ['Mumbai', 'Delhi', 'Bangalore', 'Hyderabad', 'Chennai', 'Pune'];
    const EXPERIENCE_RANGES = ['0-1 YRS', '1-3 YRS', '3-5 YRS', '5+ YRS'];

    useEffect(() => {
        fetchCreators();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const fetchCreators = async () => {
        setLoading(true);
        try {
            const [usersRes, portfoliosRes, ratingsRes] = await Promise.all([
                getUsers().catch(() => ({ data: [] })),
                getPortfolios().catch(() => ({ data: [] })),
                getRatings().catch(() => ({ data: [] }))
            ]);

            const portfoliosMap = {};
            portfoliosRes.data.forEach(p => portfoliosMap[p.userId] = p.id);

            const creatorUsers = usersRes.data.filter(u =>
                (u.role === 'CREATOR' || u.role === 'creator') && u.enabled !== false
            );

            const transformedCreators = creatorUsers.map(u => {
                const userRatings = ratingsRes.data.filter(r => r.creatorId === u.id);
                const avgRating = userRatings.length > 0
                    ? parseFloat((userRatings.reduce((acc, r) => acc + r.rating, 0) / userRatings.length).toFixed(1))
                    : 0.0;

                // Sync hourlyRate from Portfolio
                // In db.json, portfolios collection has userId and basicInfo.hourlyRate
                const userPortfolio = portfoliosRes.data.find(p => p.userId === u.id);
                let startingPrice = 50; // Default
                if (userPortfolio && userPortfolio.basicInfo && userPortfolio.basicInfo.hourlyRate) {
                    const rateStr = userPortfolio.basicInfo.hourlyRate;
                    // Extract numeric value from strings like "$1500/hr" or "1500"
                    const match = rateStr.match(/\d+/);
                    if (match) startingPrice = parseInt(match[0]);
                }

                return {
                    id: u.id,
                    userId: u.id,
                    name: u.name || `${u.firstName || ''} ${u.lastName || ''}`.trim() || 'Creator',
                    city: u.country || 'India',
                    country: u.country || 'India',
                    skills: u.skills || ['Content Creator'],
                    experienceYears: 'Flexible',
                    rating: avgRating,
                    completedProjects: 0,
                    startingPrice: startingPrice,
                    verified: !!u.verified,
                    availabilityStatus: u.availability ? 'AVAILABLE' : 'BUSY',
                    avatar: u.profileImage || `https://ui-avatars.com/api/?name=${u.name || (u.firstName + '+' + u.lastName)}&background=random`,
                    portfolioId: userPortfolio ? userPortfolio.id : null
                };
            });

            let filtered = transformedCreators;
            if (searchQuery) {
                const q = searchQuery.toLowerCase();
                filtered = filtered.filter(c => c.name.toLowerCase().includes(q) || c.skills.some(s => s.toLowerCase().includes(q)));
            }
            if (filters.skill) {
                filtered = filtered.filter(c => c.skills.some(s => s.toLowerCase() === filters.skill.toLowerCase()));
            }
            if (filters.city) filtered = filtered.filter(c => c.city === filters.city);
            if (filters.verifiedOnly) filtered = filtered.filter(c => c.verified);

            // Experience Filtering
            if (filters.experience) {
                filtered = filtered.filter(c => {
                    if (filters.experience === '0-1 YRS') return c.experienceYears === 'Flexible' || parseInt(c.experienceYears) <= 1;
                    if (filters.experience === '1-3 YRS') return parseInt(c.experienceYears) >= 1 && parseInt(c.experienceYears) <= 3;
                    if (filters.experience === '3-5 YRS') return parseInt(c.experienceYears) >= 3 && parseInt(c.experienceYears) <= 5;
                    if (filters.experience === '5+ YRS') return parseInt(c.experienceYears) >= 5;
                    return true;
                });
            }

            if (sortBy === 'rating') {
                // If sorting by rating, also treat it as a filter if there are ratings
                const maxRating = Math.max(...filtered.map(c => parseFloat(c.rating)));
                if (maxRating > 0) {
                    filtered = filtered.filter(c => parseFloat(c.rating) === maxRating);
                }
                filtered.sort((a, b) => b.rating - a.rating);
            } else if (sortBy === 'all_rating') {
                // Just sort by rating without filtering only top ones
                filtered.sort((a, b) => b.rating - a.rating);
            }
            if (sortBy === 'price_low' || sortBy === 'price_asc') filtered.sort((a, b) => a.startingPrice - b.startingPrice);
            if (sortBy === 'price_high' || sortBy === 'price_desc') filtered.sort((a, b) => b.startingPrice - a.startingPrice);
            if (sortBy === 'projects') filtered.sort((a, b) => b.completedProjects - a.completedProjects);

            setCreators(filtered);
        } catch (error) {
            console.error('API Error:', error);
            simulateOfflineData();
        } finally {
            setLoading(false);
        }
    };

    const simulateOfflineData = () => {
        setCreators([]);
    };

    const debouncedSearch = useMemo(
        () => debounce(async (query) => {
            fetchCreators();
        }, 300),
        [filters, sortBy]
    );

    const applyAdvancedFilters = async () => {
        setIsFilterOpen(false);
        fetchCreators();
    };

    const handleResetFilters = () => {
        setFilters({
            skill: '',
            experience: '',
            city: '',
            verifiedOnly: false
        });
        setSortBy('all_rating');
        setSearchQuery('');
        // This will trigger the useEffect to fetchCreators
    };

    // Use effect to re-fetch when filters/search/sort change for real-time feel if needed, 
    // but the user asked for "click on reset then it should be reset" and filters were already manual.
    // Let's make reset trigger a fetch.
    useEffect(() => {
        if (!isFilterOpen) fetchCreators();
    }, [filters, sortBy, searchQuery]);

    const handleFollow = async (id) => {
        try {
            if (activeRole?.toUpperCase() === 'CREATOR' && user?.id === id) return toast.error("You cannot follow yourself.");
            if (!user) return navigate('/login');
            await followUser(user.id, id);
            toast.success(`Followed creator!`);
            
            // Notify the creator that someone followed them
            await createNotification({
                userId: id,
                type: 'follow',
                title: `${user.name || 'Someone'} started following you.`
            });
        } catch (err) {
            console.error(err);
        }
    };

    const handleHireRequest = async (e, creatorId) => {
        e.stopPropagation();
        if (activeRole?.toUpperCase() !== 'CLIENT') {
            toast.error("Only clients can hire creators.");
            return;
        }
        try {
            // Find the creator in the active list to optionally get their name
            const theCreator = creators.find(c => c.id === creatorId);
            const creatorName = theCreator ? theCreator.name : "Creator";

            // Generate notification for creator
            await createNotification({
                userId: creatorId,
                type: 'hire',
                title: `You have been hired by ${user.name}`
            });

            // Generate notification for client
            await createNotification({
                userId: user.id,
                type: 'hire',
                title: `You hired ${creatorName}`
            });

            toast.success("Hire request sent successfully!");
        } catch (err) {
            console.error(err);
        }
    };

    return (
        <div className="min-h-screen bg-theme-bg text-theme-text font-inter overflow-x-hidden transition-colors duration-300">
            <TopNavBar />

            <main className={`transition-all duration-300 ${isFilterOpen ? 'pr-0 md:pr-80' : ''} max-w-[1400px] mx-auto px-4 pt-24 pb-12`}>

                {/* Header Options */}
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-10">
                    <div>
                        <h1 className="text-4xl md:text-5xl font-bold font-poppins mb-3 tracking-tight text-theme-text">Top Indian Creators</h1>
                        <p className="text-theme-muted text-lg">Hire the best editors and content creators across India.</p>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-theme-muted" />
                            <input
                                type="text"
                                placeholder="Search names or skills..."
                                value={searchQuery}
                                onChange={(e) => { setSearchQuery(e.target.value); debouncedSearch(e.target.value); }}
                                className="w-full sm:w-64 bg-theme-surface border border-theme-border rounded-xl py-3 pl-10 pr-4 focus:outline-none focus:border-lavender transition-colors text-theme-text"
                            />
                        </div>
                        <motion.button
                            variants={buttonInteraction}
                            whileHover="hover"
                            whileTap="tap"
                            onClick={() => setIsFilterOpen(true)}
                            className="flex items-center justify-center gap-2 bg-theme-surface border border-theme-border hover:bg-theme-surface-hover text-theme-text font-semibold py-3 px-6 rounded-xl transition-colors whitespace-nowrap"
                        >
                            <Filter className="w-4 h-4" /> Advanced Filters
                        </motion.button>
                    </div>
                </motion.div>

                {/* Creator Grid */}
                {loading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {[1, 2, 3, 4, 5, 6].map(i => <div key={i} className="h-64 bg-theme-surface animate-pulse rounded-2xl border border-theme-border"></div>)}
                    </div>
                ) : (
                    <motion.div
                        variants={staggerContainer}
                        initial="hidden"
                        whileInView="show"
                        viewport={{ once: true, margin: "-50px" }}
                        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
                    >
                        <AnimatePresence>
                            {creators.map((c, i) => (
                                <motion.div
                                    layout
                                    variants={cardVariants}
                                    key={c.id}
                                    onClick={() => navigate(`/profile/${c.userId}`)}
                                    whileHover={{ y: -5, scale: 1.02 }}
                                    transition={{ duration: 0.3, ease: 'easeInOut' }}
                                    className="glass-effect rounded-2xl p-6 border border-theme-border group cursor-pointer hover:shadow-[0_15px_40px_-15px_rgba(200,162,200,0.4)] relative overflow-hidden"
                                >
                                    {/* Verification & Availability Status */}
                                    <div className="absolute top-4 right-4 flex items-center gap-2">
                                        {c.verified && <CheckCircle className="w-5 h-5 text-blue-400 fill-blue-400/20" title="Verified Creator" />}
                                        <div className="relative flex items-center justify-center w-6 h-6" title={c.availabilityStatus}>
                                            {c.availabilityStatus === 'AVAILABLE' ? (
                                                <>
                                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-30"></span>
                                                    <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
                                                </>
                                            ) : (
                                                <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
                                            )}
                                        </div>
                                    </div>

                                    {/* Profile Info */}
                                    <div className="flex flex-col items-center text-center mt-2 mb-4">
                                        <div className="w-20 h-20 rounded-full bg-theme-surface overflow-hidden mb-3 border-2 border-transparent group-hover:border-lavender transition-colors shadow-lg">
                                            <img src={c.avatar} alt={c.name} className="w-full h-full object-cover" />
                                        </div>
                                        <h2 className="text-xl font-bold font-poppins text-theme-text">{c.name}</h2>
                                        <p className="text-xs text-theme-muted font-semibold flex items-center gap-1 mt-1 justify-center">
                                            <MapPin className="w-3 h-3 text-red-400" /> {c.city}, IN
                                        </p>
                                    </div>

                                    {/* Skills */}
                                    <div className="flex flex-wrap justify-center gap-1.5 mb-5">
                                        {c.skills.slice(0, 3).map(skill => (
                                            <span key={skill} className="bg-theme-surface-hover border border-theme-border px-2 py-1 rounded text-[10px] uppercase tracking-wider font-bold text-theme-muted">
                                                {skill}
                                            </span>
                                        ))}
                                        {c.skills.length > 3 && <span className="bg-theme-surface-hover px-2 py-1 rounded text-[10px] font-bold text-theme-muted">+{c.skills.length - 3}</span>}
                                    </div>

                                    {/* Stats Grid */}
                                    <div className="grid grid-cols-3 gap-2 py-3 border-y border-theme-border mb-5">
                                        <div className="text-center">
                                            <p className="text-[10px] text-theme-muted uppercase tracking-widest font-semibold mb-1">Rating</p>
                                            <p className="text-sm font-bold text-theme-text flex items-center justify-center gap-1"><Star className="w-3 h-3 fill-yellow-500 text-yellow-500" /> {c.rating}</p>
                                        </div>
                                        <div className="text-center border-x border-theme-border">
                                            <p className="text-[10px] text-theme-muted uppercase tracking-widest font-semibold mb-1">Projects</p>
                                            <p className="text-sm font-bold text-theme-text">{c.completedProjects}</p>
                                        </div>
                                        <div className="text-center">
                                            <p className="text-[10px] text-theme-muted uppercase tracking-widest font-semibold mb-1">Starts</p>
                                            <p className="text-sm font-bold text-green-400">₹{c.startingPrice}<span className="text-[10px] text-theme-muted">/hr</span></p>
                                        </div>
                                    </div>

                                    {/* Actions */}
                                    <div className="flex flex-col gap-2">
                                        <div className="flex gap-2">
                                            <motion.button
                                                variants={buttonInteraction}
                                                whileHover="hover"
                                                whileTap="tap"
                                                onClick={(e) => { e.stopPropagation(); handleFollow(c.userId); }}
                                                className="flex-1 bg-theme-surface border border-theme-border hover:bg-theme-surface-hover text-theme-text font-bold py-2.5 rounded-lg transition-colors text-sm"
                                            >
                                                Follow
                                            </motion.button>
                                            <motion.button
                                                variants={buttonInteraction}
                                                whileHover="hover"
                                                whileTap="tap"
                                                onClick={(e) => handleHireRequest(e, c.userId)}
                                                className="flex-1 bg-lavender hover:bg-lavender-dark text-white font-bold py-2.5 rounded-lg transition-colors shadow-lg shadow-lavender/20 text-sm"
                                            >
                                                Hire Now
                                            </motion.button>
                                        </div>
                                        {c.portfolioId && (
                                            <motion.button
                                                variants={buttonInteraction}
                                                whileHover="hover"
                                                whileTap="tap"
                                                onClick={(e) => { e.stopPropagation(); navigate(`/portfolio/${c.portfolioId}`); }}
                                                className="w-full bg-theme-surface border border-lavender/30 text-lavender hover:bg-lavender/10 font-bold py-2 rounded-lg transition-colors shadow-sm text-sm flex items-center justify-center gap-1"
                                            >
                                                <Briefcase className="w-4 h-4" /> View Portfolio
                                            </motion.button>
                                        )}
                                    </div>
                                </motion.div>
                            ))}
                        </AnimatePresence>

                        {!loading && creators.length === 0 && (
                            <div className="col-span-full py-20 text-center text-theme-muted">
                                No Indian creators found matching these filters. Try adjusting your search.
                            </div>
                        )}
                    </motion.div>
                )}
            </main>

            {/* Advanced Filter Side Drawer */}
            <AnimatePresence>
                {isFilterOpen && (
                    <>
                        {/* Backdrop overlay */}
                        <motion.div
                            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                            onClick={() => setIsFilterOpen(false)}
                            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 transition-opacity md:hidden"
                        />

                        {/* Drawer */}
                        <motion.div
                            variants={mobileMenuVariants}
                            initial="initial"
                            animate="animate"
                            exit="exit"
                            className="fixed top-0 right-0 h-full w-full md:w-80 bg-theme-surface border-l border-theme-border z-50 shadow-2xl flex flex-col pt-20"
                        >
                            <div className="p-6 border-b border-theme-border flex justify-between items-center bg-theme-surface-hover">
                                <h2 className="text-xl font-bold font-poppins text-theme-text">Advanced Filters</h2>
                                <button onClick={() => setIsFilterOpen(false)} className="text-theme-muted hover:text-theme-text p-2 rounded-full hover:bg-theme-surface transition-colors">
                                    <X className="w-5 h-5" />
                                </button>
                            </div>

                            <div className="flex-1 overflow-y-auto p-6 space-y-6">

                                {/* Sort By */}
                                <div>
                                    <label className="block text-xs uppercase tracking-widest font-semibold text-theme-muted mb-2">Sort By</label>
                                    <select
                                        value={sortBy} onChange={(e) => setSortBy(e.target.value)}
                                        className="w-full bg-theme-bg border border-theme-border rounded-xl py-3 px-4 text-sm text-theme-text focus:outline-none focus:border-lavender appearance-none"
                                    >
                                        <option value="rating">Highest Rated</option>
                                        <option value="all_rating">All Creators</option>
                                        <option value="projects">Most Projects</option>
                                        <option value="price_asc">Lowest Price</option>
                                        <option value="price_desc">Highest Price</option>
                                    </select>
                                </div>

                                {/* Verification Toggle */}
                                <div className="flex items-center justify-between bg-theme-bg border border-theme-border p-4 rounded-xl">
                                    <div className="flex items-center gap-2">
                                        <CheckCircle className="w-5 h-5 text-blue-400" />
                                        <span className="text-sm font-semibold text-theme-text">Verified Only</span>
                                    </div>
                                    <label className="relative inline-flex items-center cursor-pointer">
                                        <input type="checkbox" checked={filters.verifiedOnly} onChange={(e) => setFilters({ ...filters, verifiedOnly: e.target.checked })} className="sr-only peer" />
                                        <div className="w-11 h-6 bg-theme-border peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-lavender"></div>
                                    </label>
                                </div>

                                {/* Skills */}
                                <div>
                                    <label className="block text-xs uppercase tracking-widest font-semibold text-theme-muted mb-2">Core Skill</label>
                                    <select
                                        value={filters.skill} onChange={(e) => setFilters({ ...filters, skill: e.target.value })}
                                        className="w-full bg-theme-bg border border-theme-border rounded-xl py-3 px-4 text-sm text-theme-text focus:outline-none focus:border-lavender appearance-none"
                                    >
                                        <option value="">All Skills</option>
                                        {SKILLS.map(s => <option key={s} value={s}>{s}</option>)}
                                    </select>
                                </div>

                                {/* Location */}
                                <div>
                                    <label className="block text-xs uppercase tracking-widest font-semibold text-theme-muted mb-2">Location (India)</label>
                                    <select
                                        value={filters.city} onChange={(e) => setFilters({ ...filters, city: e.target.value })}
                                        className="w-full bg-theme-bg border border-theme-border rounded-xl py-3 px-4 text-sm text-theme-text focus:outline-none focus:border-lavender appearance-none"
                                    >
                                        <option value="">All Cities</option>
                                        {CITIES.map(c => <option key={c} value={c}>{c}</option>)}
                                    </select>
                                </div>

                                {/* Experience */}
                                <div>
                                    <label className="block text-xs uppercase tracking-widest font-semibold text-theme-muted mb-2">Experience</label>
                                    <div className="grid grid-cols-2 gap-2">
                                        {EXPERIENCE_RANGES.map(exp => (
                                            <button
                                                key={exp}
                                                onClick={() => setFilters({ ...filters, experience: filters.experience === exp ? '' : exp })}
                                                className={`py-2 px-3 text-xs font-semibold rounded-lg border transition-colors ${filters.experience === exp ? 'bg-lavender/20 border-lavender text-lavender' : 'bg-theme-bg border-theme-border text-theme-muted hover:text-theme-text'}`}
                                            >
                                                {exp}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                            </div>

                            {/* Drawer Footer Actions */}
                            <div className="p-6 border-t border-theme-border bg-theme-bg flex gap-3">
                                <motion.button
                                    variants={buttonInteraction}
                                    whileHover="hover"
                                    whileTap="tap"
                                    onClick={handleResetFilters}
                                    className="flex-1 bg-transparent border border-theme-border text-theme-muted hover:text-theme-text font-bold py-3 rounded-xl transition-colors text-sm"
                                >
                                    Reset
                                </motion.button>
                                <motion.button
                                    variants={buttonInteraction}
                                    whileHover="hover"
                                    whileTap="tap"
                                    onClick={applyAdvancedFilters}
                                    className="flex-[2] bg-lavender hover:bg-lavender-dark text-white font-bold py-3 rounded-xl transition-colors shadow-lg shadow-lavender/20 text-sm"
                                >
                                    Apply Filters
                                </motion.button>
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>

        </div>
    );
}
