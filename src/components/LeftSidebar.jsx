import { useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { Edit3, Eye, FileText, Star, Trophy, IndianRupee, Briefcase, BadgeCheck, Users, Layout, Target, BookOpen } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
    getGigs, getGigApplications, getParticipationsByUserId, getFollowers, getPortfolioByUserId,
    getUsers, getPortfolios, getChallenges, getMasterclasses, getRatingsByCreator
} from '../services/api';

export default function LeftSidebar({ user }) {
    const { activeRole } = useAuth();
    const isCreator = activeRole === 'CREATOR';
    const navigate = useNavigate();

    const isAdmin = activeRole === 'ADMIN';

    const [stats, setStats] = useState({
        projectsCompleted: 0,
        availableGigs: 0,
        challengesWon: 0,
        followers: 0,
        views: 0,
        // Admin specific system stats
        totalUsers: 0,
        totalPortfolios: 0,
        totalChallenges: 0,
        totalMasterclasses: 0,
        totalGigs: 0
    });

    useEffect(() => {
        const fetchStats = async () => {
            if (!user?.id) return;
            try {
                let projectsCompletedCount = 0;
                let availableGigsCount = 0;
                let challengesWonCount = 0;
                let followerCount = 0;
                let userRating = 0;

                // 1. Fetch Platform Stats (for Admin section)
                let uRes = { data: [] };
                let pRes = { data: [] };
                let cRes = { data: [] };
                let mRes = { data: [] };
                let allGigsRes = { data: [] };
                
                if (isAdmin) {
                    [uRes, pRes, cRes, mRes, allGigsRes] = await Promise.all([
                        getUsers().catch(() => ({ data: [] })),
                        getPortfolios().catch(() => ({ data: [] })),
                        getChallenges().catch(() => ({ data: [] })),
                        getMasterclasses().catch(() => ({ data: [] })),
                        getGigs().catch(() => ({ data: [] }))
                    ]);
                } else {
                    allGigsRes = await getGigs().catch(() => ({ data: [] }));
                }

                // 2. Fetch Personal Stats (if not admin)
                if (!isAdmin) {
                    const [followersRes, partRes, appsRes, ratingsRes] = await Promise.all([
                        getFollowers(user.id).catch(() => ({ data: [] })),
                        getParticipationsByUserId(user.id).catch(() => ({ data: [] })),
                        getGigApplications().catch(() => ({ data: [] })),
                        getRatingsByCreator(user.id).catch(() => ({ data: [] }))
                    ]);

                    followerCount = followersRes.data.length;
                    availableGigsCount = allGigsRes.data.length; // Shows all available platform gigs to creators/clients
                    projectsCompletedCount = appsRes.data.filter(app =>
                        app.creatorId === user.id && app.status === 'accept'
                    ).length;
                    challengesWonCount = partRes.data.filter(p => p.rank === 1).length;

                    // Calculate dynamic rating
                    if (ratingsRes.data && ratingsRes.data.length > 0) {
                        const total = ratingsRes.data.reduce((acc, r) => acc + r.rating, 0);
                        userRating = (total / ratingsRes.data.length).toFixed(1);
                    }
                }

                setStats({
                    projectsCompleted: projectsCompletedCount,
                    availableGigs: availableGigsCount,
                    challengesWon: challengesWonCount,
                    followers: followerCount,
                    rating: userRating,
                    views: user.profileViews || 0,
                    totalUsers: uRes.data.length,
                    totalPortfolios: pRes.data.length,
                    totalChallenges: cRes.data.length,
                    totalMasterclasses: mRes.data.length,
                    totalGigs: allGigsRes.data.length
                });
            } catch (err) {
                console.error("Error fetching sidebar stats:", err);
            }
        };

        fetchStats();
    }, [user?.id, isAdmin]);

    return (
        <div className="sticky top-24 space-y-6">
            {/* Profile Card */}
            <div className="glass-effect rounded-2xl overflow-hidden border border-white/10">

                {/* Cover Banner */}
                <div className="h-24 bg-gradient-to-r from-lavender to-blue-500 w-full relative overflow-hidden">
                    {user?.coverImage && (
                        <img src={user.coverImage} alt="Cover" className="w-full h-full object-cover absolute inset-0 z-0" />
                    )}
                </div>

                <div className="px-6 pb-6 relative z-10">

                    {/* Profile Image */}
                    <div className="absolute -top-10 left-6 w-20 h-20 rounded-full border-4 border-theme-bg bg-theme-surface overflow-hidden transition-colors duration-300">
                        <img src={user?.profileImage || `https://ui-avatars.com/api/?name=${user?.name || 'User'}&background=C8A2C8&color=fff&size=128`} alt="Profile" className="w-full h-full object-cover" />
                    </div>

                    {/* Edit Button */}
                    <button
                        onClick={() => navigate('/settings')}
                        className="absolute top-3 right-6 p-2 rounded-full bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition-colors"
                    >
                        <Edit3 className="w-4 h-4" />
                    </button>

                    <div className="pt-12">
                        <div className="flex items-center gap-2">
                            <h2 className="text-lg font-bold font-poppins text-white">{user?.name || 'User Profile'}</h2>
                            {user?.verified && (
                                <BadgeCheck className="w-5 h-5 text-blue-400 fill-blue-400/20" />
                            )}
                        </div>
                        <div className="flex items-center gap-2 mt-1">
                            <span className="px-2.5 py-0.5 rounded-full bg-lavender/20 text-lavender text-xs font-medium uppercase tracking-wider">
                                {activeRole || 'CREATOR'}
                            </span>
                            <div className="w-1 h-1 rounded-full bg-gray-600"></div>
                            <span className="text-gray-400 text-sm">@{user?.username || 'user'}</span>
                        </div>

                        <p className="mt-3 text-sm text-gray-300 leading-relaxed font-light">
                            {user?.bio || 'Video editor specializing in fast-paced YouTube content and aesthetic b-roll transitions.'}
                        </p>
                    </div>

                    {/* Stats Flex - Hidden for Admins */}
                    {!isAdmin && (
                        <div className="mt-5 pt-5 border-t border-white/10 flex justify-between text-center">
                            <div>
                                <p className="text-lg font-bold text-white">
                                    {stats.followers >= 1000 ? `${(stats.followers / 1000).toFixed(1)}k` : stats.followers}
                                </p>
                                <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold">Followers</p>
                            </div>
                            <div className="w-[1px] bg-white/10"></div>
                            <div>
                                <p className="text-lg font-bold text-white flex items-center justify-center gap-1">
                                    {stats.rating || '0.0'} <Star className="w-3.5 h-3.5 text-yellow-500 fill-yellow-500" />
                                </p>
                                <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold">Rating</p>
                            </div>
                            <div className="w-[1px] bg-white/10"></div>
                            <div>
                                <p className="text-lg font-bold text-white">
                                    {stats.views >= 1000 ? `${(stats.views / 1000).toFixed(1)}k` : stats.views}
                                </p>
                                <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold flex items-center gap-1 justify-center"><Eye className="w-3.5 h-3.5" /> Views</p>
                            </div>
                        </div>
                    )}

                </div>
            </div>

            {/* Quick Stats Section */}
            <div className="glass-effect rounded-2xl p-6 border border-white/10">
                <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-4 font-poppins">Quick Stats</h3>

                <div className="space-y-4">
                    {isAdmin ? (
                        <>
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3 text-gray-300">
                                    <Users className="w-5 h-5 text-blue-400" />
                                    <span className="text-sm">Total Users</span>
                                </div>
                                <span className="font-bold text-white">{stats.totalUsers}</span>
                            </div>
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3 text-gray-300">
                                    <Layout className="w-5 h-5 text-lavender" />
                                    <span className="text-sm">Portfolios</span>
                                </div>
                                <span className="font-bold text-white">{stats.totalPortfolios}</span>
                            </div>
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3 text-gray-300">
                                    <Target className="w-5 h-5 text-orange-400" />
                                    <span className="text-sm">Challenges</span>
                                </div>
                                <span className="font-bold text-white">{stats.totalChallenges}</span>
                            </div>
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3 text-gray-300">
                                    <BookOpen className="w-5 h-5 text-purple-400" />
                                    <span className="text-sm">Masterclasses</span>
                                </div>
                                <span className="font-bold text-white">{stats.totalMasterclasses}</span>
                            </div>
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3 text-gray-300">
                                    <Briefcase className="w-5 h-5 text-green-400" />
                                    <span className="text-sm">Gigs</span>
                                </div>
                                <span className="font-bold text-white">{stats.totalGigs}</span>
                            </div>
                        </>
                    ) : (
                        <>
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3 text-gray-300">
                                    <Briefcase className="w-5 h-5 text-blue-400" />
                                    <span className="text-sm">Projects Completed</span>
                                </div>
                                <span className="font-bold text-white">{stats.projectsCompleted}</span>
                            </div>

                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3 text-gray-300">
                                    <FileText className="w-5 h-5 text-orange-400" />
                                    <span className="text-sm">Available Gigs</span>
                                </div>
                                <span className="font-bold text-white">{stats.availableGigs}</span>
                            </div>

                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3 text-gray-300">
                                    <Trophy className="w-5 h-5 text-yellow-400" />
                                    <span className="text-sm">Challenges Won</span>
                                </div>
                                <span className="font-bold text-white">{stats.challengesWon}</span>
                            </div>

                            {isCreator && (
                                <div className="flex items-center justify-between border-t border-white/10 pt-4 mt-2">
                                    <div className="flex items-center gap-3 text-gray-300">
                                        <IndianRupee className="w-5 h-5 text-green-400" />
                                        <span className="text-sm">Earnings (Month)</span>
                                    </div>
                                    <span className="font-bold text-white">₹3,50,000</span>
                                </div>
                            )}
                        </>
                    )}
                </div>
            </div>

        </div>
    );
}
