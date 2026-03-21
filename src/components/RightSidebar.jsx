import { useState, useEffect } from 'react';
import { TrendingUp, Target, PlayCircle, Star } from 'lucide-react';
import { getUsers, getMasterclasses, getChallenges, getRatings } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function RightSidebar() {
    const { user } = useAuth();
    const [creators, setCreators] = useState([]);
    const [masterclasses, setMasterclasses] = useState([]);
    const [challenges, setChallenges] = useState([]);
    const [activeMasterclassIndex, setActiveMasterclassIndex] = useState(0);
    const [activeChallengeIndex, setActiveChallengeIndex] = useState(0);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [creatorsRes, mcRes, chRes, ratingsRes] = await Promise.all([
                    getUsers().catch(() => ({ data: [] })),
                    getMasterclasses().catch(() => ({ data: [] })),
                    getChallenges().catch(() => ({ data: [] })),
                    getRatings().catch(() => ({ data: [] }))
                ]);

                const allRatings = ratingsRes.data || [];

                // Trending Creators with average ratings
                const trendCreators = creatorsRes.data
                    .filter(u => u.role?.toLowerCase() === 'creator')
                    .map(c => {
                        const cRatings = allRatings.filter(r => r.creatorId === c.id || r.creatorId === Number(c.id));
                        const avg = cRatings.length > 0
                            ? (cRatings.reduce((acc, r) => acc + r.rating, 0) / cRatings.length).toFixed(1)
                            : "0.0";
                        return { ...c, avgRating: avg, ratingCount: cRatings.length };
                    })
                    .sort((a, b) => Number(b.avgRating) - Number(a.avgRating))
                    .slice(0, 3);

                setCreators(trendCreators);

                // Masterclasses
                setMasterclasses(mcRes.data || []);

                // Challenges (Active)
                setChallenges(chRes.data || []);
            } catch (err) {
                console.error("Failed to fetch sidebar data", err);
            }
        };
        fetchData();
    }, []);

    // Auto-sliding masterclass logic
    useEffect(() => {
        if (masterclasses.length <= 1) return;
        const interval = setInterval(() => {
            setActiveMasterclassIndex((prev) => (prev + 1) % masterclasses.length);
        }, 5000); // 5 seconds per slide
        return () => clearInterval(interval);
    }, [masterclasses.length]);

    // Auto-sliding challenge logic
    useEffect(() => {
        if (challenges.length <= 1) return;
        const interval = setInterval(() => {
            setActiveChallengeIndex((prev) => (prev + 1) % challenges.length);
        }, 6000); // 6 seconds per slide
        return () => clearInterval(interval);
    }, [challenges.length]);

    const activeMC = masterclasses[activeMasterclassIndex];
    const activeChallenge = challenges[activeChallengeIndex];

    return (
        <div className="sticky top-24 space-y-6">

            {/* Trending Creators Panel */}
            <div className="glass-effect rounded-2xl p-5 border border-white/10">
                <div className="flex items-center gap-2 mb-4">
                    <TrendingUp className="w-5 h-5 text-lavender" />
                    <h3 className="font-bold text-white font-poppins">Trending Creators</h3>
                </div>

                <div className="space-y-4">
                    {creators.length > 0 ? creators.map((creator) => (
                        <div
                            key={creator.id}
                            onClick={() => navigate(`/profile/${creator.id}`)}
                            className="flex items-center justify-between group cursor-pointer"
                        >
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full overflow-hidden bg-theme-surface border border-white/10">
                                    <img src={creator.profileImage || `https://ui-avatars.com/api/?name=${creator.name}&background=random`} alt={creator.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform" />
                                </div>
                                <div className="max-w-[120px]">
                                    <h4 className="text-sm font-semibold text-white group-hover:text-lavender transition-colors truncate">{creator.name}</h4>
                                    <p className="text-xs text-gray-400 truncate">{creator.bio || 'Creator'}</p>
                                </div>
                            </div>
                            {creator.ratingCount > 0 && (
                                <div className="text-xs font-semibold text-yellow-500 bg-yellow-500/10 px-2 py-0.5 rounded-full whitespace-nowrap flex items-center gap-1">
                                    <Star className="w-3 h-3 fill-yellow-500" />
                                    {creator.avgRating}
                                </div>
                            )}
                        </div>
                    )) : (
                        <p className="text-sm text-gray-500 text-center py-4">No creators found.</p>
                    )}
                </div>

                {creators.length > 0 && (
                    <button
                        onClick={() => navigate('/creators')}
                        className="w-full mt-5 text-sm font-semibold text-lavender hover:text-lavender-light transition-colors py-2 border border-white/5 rounded-lg hover:bg-white/5"
                    >
                        View All Creators
                    </button>
                )}
            </div>

            {/* Recommended Masterclasses */}
            <div className="glass-effect rounded-2xl p-5 border border-white/10 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full blur-[40px] pointer-events-none"></div>
                <div className="flex items-center gap-2 mb-4 relative z-10">
                    <PlayCircle className="w-5 h-5 text-blue-400" />
                    <h3 className="font-bold text-white font-poppins">Masterclasses</h3>
                </div>
                <div className="space-y-4 relative z-10">
                    {activeMC ? (
                        <div
                            className="group cursor-pointer"
                            onClick={() => navigate(`/masterclass/${activeMC.id}`)}
                        >
                            <div className="w-full h-24 rounded-lg bg-theme-surface mb-3 overflow-hidden relative">
                                <img
                                    src={activeMC.image || "https://images.unsplash.com/photo-1536240478700-b869070f9279?w=400&q=80"}
                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                    alt={activeMC.title}
                                />
                                <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                                    <PlayCircle className="w-8 h-8 text-white/80 group-hover:text-white group-hover:scale-110 transition-all" />
                                </div>
                            </div>
                            <h4 className="text-sm font-semibold text-white group-hover:text-blue-400 transition-colors line-clamp-1">{activeMC.title}</h4>
                            <div className="flex justify-between items-center mt-1">
                                <p className="text-xs text-gray-400">By {activeMC.author} • {activeMC.duration}</p>
                                {activeMC.enrolled && (
                                    <span className="text-[10px] font-bold text-green-400 uppercase tracking-wider">Enrolled</span>
                                )}
                            </div>

                            {activeMC.enrolled && activeMC.progress !== undefined && (
                                <div className="mt-3">
                                    <div className="flex justify-between text-[10px] text-gray-400 mb-1 font-bold">
                                        <span>PROGRESS</span>
                                        <span>{activeMC.progress}%</span>
                                    </div>
                                    <div className="w-full h-1 bg-white/10 rounded-full overflow-hidden">
                                        <div
                                            className="h-full bg-blue-500 transition-all duration-1000"
                                            style={{ width: `${activeMC.progress}%` }}
                                        ></div>
                                    </div>
                                </div>
                            )}
                        </div>
                    ) : (
                        <p className="text-sm text-gray-500 text-center py-4">No masterclasses available.</p>
                    )}
                </div>

                {/* Simple Dot Indicators for Masterclasses */}
                {masterclasses.length > 1 && (
                    <div className="flex justify-center gap-1.5 mt-4 relative z-10">
                        {masterclasses.map((_, idx) => (
                            <div
                                key={idx}
                                className={`w-1 h-1 rounded-full transition-all duration-300 ${activeMasterclassIndex === idx ? 'bg-blue-400 w-3' : 'bg-gray-600'}`}
                            />
                        ))}
                    </div>
                )}
            </div>

            {/* Active Challenges */}
            <div className="glass-effect rounded-2xl p-5 border border-white/10 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/10 rounded-full blur-[40px] pointer-events-none"></div>
                <div className="flex items-center justify-between mb-4 relative z-10">
                    <div className="flex items-center gap-2">
                        <Target className="w-5 h-5 text-orange-400" />
                        <h3 className="font-bold text-white font-poppins">Active Challenges</h3>
                    </div>
                </div>
                <div className="space-y-3 relative z-10">
                    {activeChallenge ? (
                        <div
                            onClick={() => navigate('/challenges')}
                            className="p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-all cursor-pointer border border-white/5 group transform hover:-translate-y-1"
                        >
                            <h4 className="text-sm font-semibold text-white mb-2 group-hover:text-orange-400 transition-colors uppercase tracking-tight">{activeChallenge.title}</h4>
                            <p className="text-xs text-gray-400 mb-4 line-clamp-2 leading-relaxed">{activeChallenge.description}</p>
                            <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-widest pt-3 border-t border-white/5">
                                <span className="text-gray-500">{activeChallenge.sponsor}</span>
                                <span className="text-orange-400 bg-orange-400/10 px-2 py-0.5 rounded-full">{activeChallenge.prizes}</span>
                            </div>
                        </div>
                    ) : (
                        <p className="text-sm text-gray-500 text-center py-4">No active challenges.</p>
                    )}
                </div>

                {/* Simple Dot Indicators */}
                {challenges.length > 1 && (
                    <div className="flex justify-center gap-1.5 mt-4">
                        {challenges.map((_, idx) => (
                            <div
                                key={idx}
                                className={`w-1 h-1 rounded-full transition-all duration-300 ${activeChallengeIndex === idx ? 'bg-orange-400 w-3' : 'bg-gray-600'}`}
                            />
                        ))}
                    </div>
                )}
            </div>

        </div>
    );
}
