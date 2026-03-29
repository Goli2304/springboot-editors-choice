import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    LogOut, MessageSquare, BookOpen, Trophy, Activity, Loader2, Info, Home,
    BarChart3, Users, Layout, ShieldCheck, Trash2, Briefcase
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
    getUsers, updateUser, deleteUser,
    getPortfolios, deletePortfolio,
    getReflections, updateReflection, deleteReflection,
    getPosts, deletePost,
    getMasterclasses, deleteMasterclass, getChallenges, getActivityLogs,
    getCommentsByPost, getAllComments, deleteComment,
    getSettings, updateSettings,
    getGigs, deleteGig,
    getContactMessages, updateContactMessage, createNotification,
    getConversations, createConversation, sendMessage
} from '../../services/api';
import { useAdminSync } from '../../hooks/useAdminSync';
import { toast } from 'react-hot-toast';
import { confirmAction } from '../../utils/toastUtils';

const AdminDashboard = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('analytics');
    const [replyMsg, setReplyMsg] = useState({});

    const [loading, setLoading] = useState(true);
    const [dbData, setDbData] = useState({
        users: [],
        portfolios: [],
        reflections: [],
        posts: [], // New category
        comments: [], // New category
        masterclasses: [],
        challenges: [],
        activityLogs: [],
        gigs: [],
        contactMessages: [],
        settings: { maintenanceMode: false }
    });

    const refreshData = async () => {
        try {
            const [uRes, pRes, rRes, mRes, cRes, aRes, postsRes, commentsRes, sRes, gigsRes, contactRes] = await Promise.all([
                getUsers().catch(() => ({ data: [] })),
                getPortfolios().catch(() => ({ data: [] })),
                getReflections().catch(() => ({ data: [] })),
                getMasterclasses().catch(() => ({ data: [] })),
                getChallenges().catch(() => ({ data: [] })),
                getActivityLogs().catch(() => ({ data: [] })),
                getPosts().catch(() => ({ data: [] })),
                getAllComments().catch(() => ({ data: [] })),
                getSettings().catch(() => ({ data: { maintenanceMode: false } })),
                getGigs().catch(() => ({ data: [] })),
                getContactMessages().catch(() => ({ data: [] }))
            ]);

            setDbData({
                users: uRes.data,
                portfolios: pRes.data,
                reflections: rRes.data,
                posts: postsRes.data,
                comments: commentsRes.data,
                masterclasses: mRes.data,
                challenges: cRes.data,
                activityLogs: aRes.data,
                gigs: Array.isArray(gigsRes?.data) ? gigsRes.data : [],
                contactMessages: Array.isArray(contactRes?.data) ? contactRes.data : [],
                settings: Array.isArray(sRes.data) ? sRes.data[0] : sRes.data
            });
        } catch (err) {
            console.error("Failed to load admin data", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        refreshData();
    }, []);

    // Sync admin data if any deletion occurs (even from other tabs)
    useAdminSync(refreshData);

    const handleLogout = () => {
        logout();
        navigate('/admin/login');
    };

    // --- Users ---
    const handleDeleteUser = async (id) => {
        const confirmed = await confirmAction("Delete this user?");
        if (!confirmed) return;
        try {
            await deleteUser(id);
            toast.success("User deleted successfully");
            refreshData();
        } catch (err) { 
            console.error(err); 
            toast.error("Failed to delete user");
        }
    };

    const handleVerifyUser = async (id) => {
        try {
            await updateUser(id, { verified: true });
            refreshData();
        } catch (err) { console.error(err); }
    };

    const handleToggleEnable = async (u) => {
        try {
            await updateUser(u.id, { isEnabled: u.isEnabled === false ? true : false });
            refreshData();
        } catch (err) { console.error(err); }
    };

    // --- Actions ---
    const handleDeleteItem = async (entity, id, apiFunc) => {
        const confirmed = await confirmAction(`Delete this ${entity}?`);
        if (!confirmed) return;
        try {
            await apiFunc(id);
            toast.success(`${entity.charAt(0).toUpperCase() + entity.slice(1)} deleted successfully`);
            refreshData();
        } catch (err) { 
            console.error(err); 
            toast.error(`Failed to delete ${entity}`);
        }
    };

    const handleToggleMaintenance = async () => {
        try {
            const newValue = !dbData.settings.maintenanceMode;
            await updateSettings({ maintenanceMode: newValue });
            setDbData(prev => ({
                ...prev,
                settings: { ...prev.settings, maintenanceMode: newValue }
            }));
        } catch (err) {
            console.error("Failed to update maintenance mode", err);
        }
    };

    const handleSendReply = async (msg) => {
        if (!replyMsg[msg.id]?.trim()) return;
        try {
            await updateContactMessage(msg.id, { 
                status: 'replied', 
                adminReply: replyMsg[msg.id],
                repliedAt: new Date().toISOString()
            });

            // 1) Find existing conversation with Admin (id: 1)
            let convId = null;
            if (msg.userId) {
                const convRes = await getConversations(msg.userId);
                const existing = convRes.data.find(c => c.participantIds.includes(1) && c.participantIds.includes(msg.userId));
                
                if (existing) {
                    convId = existing.id;
                } else {
                    // 2) Create conversation if it doesn't exist
                    const newConv = await createConversation({
                        participantIds: [1, msg.userId],
                        lastMessage: "Support Reply",
                        lastTimestamp: new Date().toISOString()
                    });
                    convId = newConv.data.id;
                }

                // 3) Push the admin's reply into this conversation chat
                await sendMessage({
                    conversationId: convId,
                    senderId: 1, // The admin / Editor's Choice Identity
                    receiverId: msg.userId,
                    content: replyMsg[msg.id]
                });
            }

            await createNotification({
                userId: msg.userId,
                type: 'heart',
                title: `Editor's Choice replied to your ${msg.category || 'ticket'}`,
                message: replyMsg[msg.id],
                actionLink: msg.userId ? `/messages?userId=1` : `/contact-us`,
                notificationType: 'contact_reply'
            });

            toast.success("Reply sent & added to user chat!");
            setReplyMsg(prev => ({ ...prev, [msg.id]: '' }));
            refreshData();
        } catch (err) {
            console.error("Failed to send reply", err);
            toast.error("Failed to send reply");
        }
    };

    const tabs = [
        { id: 'analytics', label: 'Analytics', icon: BarChart3 },
        { id: 'users', label: 'Users', icon: Users },
        { id: 'posts', label: 'Posts', icon: Activity }, // New tab
        { id: 'portfolios', label: 'Portfolios', icon: Layout },
        { id: 'reflections', label: 'Reflections', icon: MessageSquare },
        { id: 'comments', label: 'Comments', icon: MessageSquare }, // Reusing MessageSquare icon
        { id: 'masterclasses', label: 'Masterclasses', icon: BookOpen },
        { id: 'challenges', label: 'Challenges', icon: Trophy },
        { id: 'activity', label: 'Activity Logs', icon: Activity },
        { id: 'gigs', label: 'Gigs', icon: Briefcase },
        { id: 'contact', label: 'Contact Us', icon: Info },
    ];

    if (loading) return <div className="min-h-screen bg-theme-bg flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-lavender" /></div>;

    const totalCreators = dbData.users.filter(u => u.roles?.includes('CREATOR') || u.role === 'CREATOR').length;
    const totalClients = dbData.users.filter(u => u.roles?.includes('CLIENT') || u.role === 'CLIENT').length;

    return (
        <div className="min-h-screen bg-theme-bg text-theme-text flex font-inter">
            {/* Sidebar */}
            <aside className="w-64 bg-theme-surface border-r border-theme-border flex flex-col hidden md:flex">
                <div className="p-6 border-b border-theme-border text-center">
                    <h1 className="text-2xl font-bold bg-gradient-to-r from-lavender to-lavender-dark bg-clip-text text-transparent mb-1">
                        Admin Portal
                    </h1>
                </div>
                <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
                    {tabs.map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === tab.id
                                ? 'bg-lavender/20 text-lavender font-bold'
                                : 'text-theme-muted hover:text-theme-text hover:bg-theme-surface-hover'
                                }`}
                        >
                            <tab.icon className="w-5 h-5" />
                            {tab.label}
                        </button>
                    ))}
                </nav>
                <div className="p-4 border-t border-theme-border space-y-2">
                    <button
                        onClick={() => navigate('/dashboard')}
                        className="w-full flex items-center gap-3 px-4 py-3 text-lavender hover:bg-lavender/10 rounded-xl transition-colors font-semibold"
                    >
                        <Home className="w-5 h-5" /> Back to Home
                    </button>
                    <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-4 py-3 text-red-500 hover:bg-red-500/10 rounded-xl transition-colors font-semibold"
                    >
                        <LogOut className="w-5 h-5" /> Sign Out
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 overflow-x-hidden w-full flex flex-col h-screen">
                <header className="glass-effect p-6 border-b border-theme-border flex justify-between items-center sticky top-0 z-10">
                    <h2 className="text-2xl font-bold font-poppins capitalize">{tabs.find(t => t.id === activeTab)?.label}</h2>
                    <div className="flex items-center gap-6">
                        <div className="flex items-center gap-3 bg-theme-surface border border-theme-border px-4 py-2 rounded-xl">
                            <ShieldCheck className={`w-5 h-5 ${dbData.settings.maintenanceMode ? 'text-red-500' : 'text-emerald-500'}`} />
                            <div className="flex flex-col">
                                <span className="text-[10px] uppercase font-bold text-theme-muted">Maintenance</span>
                                <button
                                    onClick={handleToggleMaintenance}
                                    className={`text-xs font-black uppercase transition-colors ${dbData.settings.maintenanceMode ? 'text-red-500' : 'text-emerald-500'}`}
                                >
                                    {dbData.settings.maintenanceMode ? 'Enabled' : 'Disabled'}
                                </button>
                            </div>
                        </div>

                        <div className="flex items-center gap-3">
                            <img src={user?.profileImage || `https://ui-avatars.com/api/?name=Admin&background=random`} alt="Admin" className="w-10 h-10 rounded-full border border-theme-border" />
                            <div>
                                <p className="text-sm font-bold leading-tight">{user?.firstName || 'Super'}</p>
                                <p className="text-[10px] text-lavender font-bold uppercase mt-0.5">Administrator</p>
                            </div>
                        </div>
                    </div>
                </header>

                <div className="p-6 max-w-7xl mx-auto w-full flex-1 overflow-y-auto">
                    {activeTab === 'analytics' && (
                        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                            <StatCard title="Total Users" value={dbData.users.length} icon={Users} color="text-blue-500 bg-blue-500/10" onClick={() => setActiveTab('users')} />
                            <StatCard title="Total Posts" value={dbData.posts.length} icon={Activity} color="text-orange-500 bg-orange-500/10" onClick={() => setActiveTab('posts')} />
                            <StatCard title="Total Portfolios" value={dbData.portfolios.length} icon={Layout} color="text-purple-500 bg-purple-500/10" onClick={() => setActiveTab('portfolios')} />
                            <StatCard title="Total Gigs" value={dbData.gigs?.length || 0} icon={Briefcase} color="text-emerald-500 bg-emerald-500/10" onClick={() => setActiveTab('gigs')} />
                            <StatCard title="Total Comments" value={dbData.comments.length} icon={MessageSquare} color="text-pink-500 bg-pink-500/10" onClick={() => setActiveTab('comments')} />
                            <StatCard title="Total Masterclasses" value={dbData.masterclasses.length} icon={BookOpen} color="text-indigo-500 bg-indigo-500/10" onClick={() => setActiveTab('masterclasses')} />
                            <StatCard title="Total Challenges" value={dbData.challenges.length} icon={Trophy} color="text-yellow-500 bg-yellow-500/10" onClick={() => setActiveTab('challenges')} />
                        </motion.div>
                    )}

                    {activeTab === 'users' && (
                        <TableWrapper>
                            <thead className="bg-theme-surface border-b border-theme-border text-xs uppercase font-bold text-theme-muted">
                                <tr>
                                    <th className="px-6 py-4">User</th>
                                    <th className="px-6 py-4">Roles</th>
                                    <th className="px-6 py-4">Status</th>
                                    <th className="px-6 py-4 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {dbData.users.map(u => {
                                    const displayName = u.name || `${u.firstName || ''} ${u.lastName || ''}`.trim() || u.username || `User #${u.id}`;
                                    return (
                                        <tr key={u.id} className="border-b border-theme-border hover:bg-theme-surface-hover">
                                            <td className="px-6 py-4 flex items-center gap-4">
                                                <img src={u.profileImage || `https://ui-avatars.com/api/?name=${u.firstName || u.name || 'U'}&background=random`} className="w-10 h-10 rounded-full" alt="" />
                                                <div>
                                                    <p className="font-bold">{displayName}</p>
                                                    <p className="text-sm text-theme-muted">{u.email}</p>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className="px-3 py-1 bg-theme-surface border border-theme-border rounded text-[10px] uppercase">{u.role || u.roles?.join(', ')}</span>
                                            </td>
                                            <td className="px-6 py-4">
                                                {u.verified ? <span className="text-emerald-500 font-bold text-xs flex items-center gap-1"><ShieldCheck className="w-4 h-4" /> Verified</span> : <span className="text-theme-muted text-xs font-bold">Unverified</span>}
                                                <div className="mt-1 text-[10px] font-bold">
                                                    {u.isEnabled === false ? <span className="text-red-500">Disabled</span> : <span className="text-emerald-500">Active</span>}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 flex justify-end gap-2 items-center h-full">
                                                {(u.id !== user?.id && u.role?.toUpperCase() !== 'ADMIN' && !u.roles?.includes('ADMIN')) ? (
                                                    <>
                                                        {!u.verified && <button onClick={() => handleVerifyUser(u.id)} className="px-3 py-1 bg-lavender text-white rounded text-xs font-bold">Verify</button>}
                                                        <button onClick={() => handleToggleEnable(u)} className={`px-3 py-1 rounded text-xs font-bold border ${u.isEnabled === false ? 'border-emerald-500 text-emerald-500' : 'border-red-500 text-red-500'}`}>
                                                            {u.isEnabled === false ? 'Enable' : 'Disable'}
                                                        </button>
                                                        <button onClick={() => handleDeleteUser(u.id)} className="p-1.5 text-theme-muted hover:text-red-500 transition-colors"><Trash2 className="w-4 h-4" /></button>
                                                    </>
                                                ) : (
                                                    <span className="text-[10px] text-theme-muted font-bold tracking-widest uppercase bg-theme-surface border border-theme-border px-3 py-1 rounded">Protected</span>
                                                )}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </TableWrapper>
                    )}

                    {activeTab === 'posts' && (
                        <TableWrapper>
                            <thead className="bg-theme-surface border-b border-theme-border text-xs uppercase font-bold text-theme-muted">
                                <tr>
                                    <th className="px-6 py-4">Author</th>
                                    <th className="px-6 py-4">Title</th>
                                    <th className="px-6 py-4">Category</th>
                                    <th className="px-6 py-4 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {dbData.posts?.map(p => {
                                    const u = dbData.users.find(user => user.id === p.userId);
                                    const displayName = u ? (u.name || `${u.firstName || ''} ${u.lastName || ''}`.trim() || u.username) : `User #${p.userId}`;
                                    return (
                                        <tr key={p.id} className="border-b border-theme-border hover:bg-theme-surface-hover">
                                            <td className="px-6 py-4 font-bold">{displayName}</td>
                                            <td className="px-6 py-4 text-theme-muted">
                                                {p.title && p.title.trim() !== "" ? p.title : p.category}
                                            </td>
                                            <td className="px-6 py-4"><span className="px-2 py-0.5 bg-lavender/10 text-lavender rounded text-[10px] font-bold uppercase">{p.category}</span></td>
                                            <td className="px-6 py-4 text-right">
                                                <button onClick={() => handleDeleteItem('Post', p.id, deletePost)} className="p-2 text-theme-muted hover:text-red-500"><Trash2 className="w-4 h-4" /></button>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </TableWrapper>
                    )}

                    {activeTab === 'portfolios' && (
                        <TableWrapper>
                            <thead className="bg-theme-surface border-b border-theme-border text-xs uppercase font-bold text-theme-muted">
                                <tr>
                                    <th className="px-6 py-4">Creator</th>
                                    <th className="px-6 py-4">Title</th>
                                    <th className="px-6 py-4">Views</th>
                                    <th className="px-6 py-4 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {dbData.portfolios.map(p => {
                                    const u = dbData.users.find(user => user.id === p.userId);
                                    const displayName = u ? (u.name || `${u.firstName || ''} ${u.lastName || ''}`.trim() || u.username) : `User #${p.userId}`;
                                    return (
                                        <tr key={p.id} className="border-b border-theme-border hover:bg-theme-surface-hover">
                                            <td className="px-6 py-4 font-bold">{displayName}</td>
                                            <td className="px-6 py-4 text-theme-muted">{p.basicInfo?.fullName} - {p.basicInfo?.professionalTitle}</td>
                                            <td className="px-6 py-4 font-bold">{p.stats?.views || 0}</td>
                                            <td className="px-6 py-4 text-right">
                                                <button onClick={() => handleDeleteItem('Portfolio', p.id, deletePortfolio)} className="p-2 text-theme-muted hover:text-red-500"><Trash2 className="w-4 h-4" /></button>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </TableWrapper>
                    )}

                    {activeTab === 'reflections' && (
                        <TableWrapper>
                            <thead className="bg-theme-surface border-b border-theme-border text-xs uppercase font-bold text-theme-muted">
                                <tr>
                                    <th className="px-6 py-4">Author</th>
                                    <th className="px-6 py-4">Content Snippet</th>
                                    <th className="px-6 py-4">Date</th>
                                    <th className="px-6 py-4 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {dbData.reflections.map(r => {
                                    const u = dbData.users.find(user => user.id === r.userId);
                                    const displayName = u ? (u.name || `${u.firstName || ''} ${u.lastName || ''}`.trim() || u.username) : `User #${r.userId}`;
                                    return (
                                        <tr key={r.id} className="border-b border-theme-border hover:bg-theme-surface-hover">
                                            <td className="px-6 py-4 font-bold">{displayName}</td>
                                            <td className="px-6 py-4 text-sm truncate max-w-xs">{r.content || ''}</td>
                                            <td className="px-6 py-4 text-xs text-theme-muted">{new Date(r.createdAt).toLocaleDateString()}</td>
                                            <td className="px-6 py-4 flex justify-end items-center gap-3">
                                                <button onClick={() => handleFlagReflection(r)} className={`text-xs font-bold px-3 py-1 rounded border ${r.flagged ? 'bg-red-500/10 text-red-500 border-red-500/20' : 'text-theme-muted border-theme-border hover:text-orange-500 hover:border-orange-500'}`}>
                                                    {r.flagged ? 'Flagged' : 'Flag'}
                                                </button>
                                                <button onClick={() => handleDeleteItem('Reflection', r.id, deleteReflection)} className="p-2 text-theme-muted hover:text-red-500"><Trash2 className="w-4 h-4" /></button>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </TableWrapper>
                    )}

                    {activeTab === 'comments' && (
                        <TableWrapper>
                            <thead className="bg-theme-surface border-b border-theme-border text-xs uppercase font-bold text-theme-muted">
                                <tr>
                                    <th className="px-6 py-4">Author</th>
                                    <th className="px-6 py-4">Post ID</th>
                                    <th className="px-6 py-4">Comment</th>
                                    <th className="px-6 py-4">Date</th>
                                    <th className="px-6 py-4 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {dbData.comments?.map(c => {
                                    const u = dbData.users.find(user => user.id === c.userId);
                                    const displayName = u ? (u.name || `${u.firstName || ''} ${u.lastName || ''}`.trim() || u.username) : `User #${c.userId}`;
                                    return (
                                        <tr key={c.id} className="border-b border-theme-border hover:bg-theme-surface-hover">
                                            <td className="px-6 py-4 font-bold">{displayName}</td>
                                            <td className="px-6 py-4 text-xs font-mono">{c.postId}</td>
                                            <td className="px-6 py-4 text-sm truncate max-w-xs">{c.content}</td>
                                            <td className="px-6 py-4 text-[10px] text-theme-muted">{new Date(c.createdAt).toLocaleString()}</td>
                                            <td className="px-6 py-4 text-right">
                                                <button onClick={() => handleDeleteItem('Comment', c.id, deleteComment)} className="p-2 text-theme-muted hover:text-red-500"><Trash2 className="w-4 h-4" /></button>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </TableWrapper>
                    )}

                    {activeTab === 'challenges' && (
                        <TableWrapper>
                            <thead className="bg-theme-surface border-b border-theme-border text-xs uppercase font-bold text-theme-muted">
                                <tr>
                                    <th className="px-6 py-4">Challenge</th>
                                    <th className="px-6 py-4">Reward</th>
                                    <th className="px-6 py-4">Participants</th>
                                    <th className="px-6 py-4">Deadline</th>
                                    <th className="px-6 py-4 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {dbData.challenges?.map(c => (
                                    <tr key={c.id} className="border-b border-theme-border hover:bg-theme-surface-hover">
                                        <td className="px-6 py-4">
                                            <p className="font-bold">{c.title}</p>
                                            <p className="text-xs text-theme-muted line-clamp-1">{c.description}</p>
                                        </td>
                                        <td className="px-6 py-4 font-bold text-lavender">{c.reward}</td>
                                        <td className="px-6 py-4 font-medium">{c.participants || 0}</td>
                                        <td className="px-6 py-4 text-xs font-mono">{c.deadline || 'No Deadline'}</td>
                                        <td className="px-6 py-4 text-right">
                                            <button className="p-2 text-theme-muted hover:text-red-500"><Trash2 className="w-4 h-4" /></button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </TableWrapper>
                    )}

                    {activeTab === 'gigs' && (
                        <TableWrapper>
                            <thead className="bg-theme-surface border-b border-theme-border text-xs uppercase font-bold text-theme-muted">
                                <tr>
                                    <th className="px-6 py-4">Client</th>
                                    <th className="px-6 py-4">Title</th>
                                    <th className="px-6 py-4">Budget</th>
                                    <th className="px-6 py-4">Applications</th>
                                    <th className="px-6 py-4 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {dbData.gigs?.map(g => {
                                    const u = dbData.users.find(user => user.id === g.userId);
                                    return (
                                        <tr key={g.id} className="border-b border-theme-border hover:bg-theme-surface-hover">
                                            <td className="px-6 py-4 font-bold">{u ? `${u.firstName} ${u.lastName}` : `User #${g.userId}`}</td>
                                            <td className="px-6 py-4">
                                                <p className="font-bold">{g.title}</p>
                                                <p className="text-xs text-theme-muted">{g.category}</p>
                                            </td>
                                            <td className="px-6 py-4 font-bold text-emerald-500">₹{g.budget || g.price}</td>
                                            <td className="px-6 py-4">{g.applicationsCount || 0}</td>
                                            <td className="px-6 py-4 text-right">
                                                <button onClick={() => handleDeleteItem('Gig', g.id, deleteGig)} className="p-2 text-theme-muted hover:text-red-500"><Trash2 className="w-4 h-4" /></button>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </TableWrapper>
                    )}

                    {activeTab === 'activity' && (
                        <TableWrapper>
                            <thead className="bg-theme-surface border-b border-theme-border text-xs uppercase font-bold text-theme-muted">
                                <tr>
                                    <th className="px-6 py-4">User</th>
                                    <th className="px-6 py-4">Action</th>
                                    <th className="px-6 py-4">Target</th>
                                    <th className="px-6 py-4">Timestamp</th>
                                </tr>
                            </thead>
                            <tbody>
                                {dbData.activityLogs?.map(log => {
                                    const u = dbData.users.find(user => user.id === log.userId);
                                    const displayName = u ? (u.name || `${u.firstName || ''} ${u.lastName || ''}`.trim() || u.username) : `User #${log.userId}`;
                                    const isCritical = ['LOGIN', 'LOGOUT'].includes(log.action);

                                    return (
                                        <tr key={log.id} className="border-b border-theme-border hover:bg-theme-surface-hover">
                                            <td className="px-6 py-4 flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-full bg-theme-border flex items-center justify-center text-[10px] font-bold">
                                                    {displayName.substring(0, 2).toUpperCase()}
                                                </div>
                                                <span className="font-bold text-sm">{displayName}</span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${log.action === 'LOGIN' ? 'bg-emerald-500/10 text-emerald-500' :
                                                    log.action === 'LOGOUT' ? 'bg-orange-500/10 text-orange-500' :
                                                        'bg-blue-500/10 text-blue-500'
                                                    }`}>
                                                    {log.action}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-xs font-medium text-theme-muted">{log.target}</td>
                                            <td className="px-6 py-4 text-[10px] font-mono whitespace-nowrap">{new Date(log.timestamp).toLocaleString()}</td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </TableWrapper>
                    )}

                    {activeTab === 'masterclasses' && (
                        <TableWrapper>
                            <thead className="bg-theme-surface border-b border-theme-border text-xs uppercase font-bold text-theme-muted">
                                <tr>
                                    <th className="px-6 py-4">Title</th>
                                    <th className="px-6 py-4">Author</th>
                                    <th className="px-6 py-4">Duration</th>
                                    <th className="px-6 py-4 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {dbData.masterclasses?.map(mc => (
                                    <tr key={mc.id} className="border-b border-theme-border hover:bg-theme-surface-hover">
                                        <td className="px-6 py-4 font-bold">{mc.title}</td>
                                        <td className="px-6 py-4">{mc.author}</td>
                                        <td className="px-6 py-4 text-xs font-mono">{mc.duration}</td>
                                        <td className="px-6 py-4 text-right">
                                            <button onClick={() => handleDeleteItem('Masterclass', mc.id, deleteMasterclass)} className="p-2 text-theme-muted hover:text-red-500"><Trash2 className="w-4 h-4" /></button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </TableWrapper>
                    )}

                    {activeTab === 'contact' && (
                        <div className="space-y-4">
                            {dbData.contactMessages?.map(msg => (
                                <div key={msg.id} className="glass-effect p-6 rounded-2xl border border-theme-border flex flex-col gap-4">
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <div className="flex items-center gap-2 mb-1">
                                                <h4 className="font-bold text-lg">{msg.subject}</h4>
                                                <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                                                    msg.category === 'Query' ? 'bg-blue-500/10 text-blue-400' :
                                                    msg.category === 'Feedback' ? 'bg-green-500/10 text-green-400' :
                                                    'bg-red-500/10 text-red-400'
                                                }`}>
                                                    {msg.category}
                                                </span>
                                                <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                                                    msg.status === 'replied' ? 'bg-theme-surface text-theme-muted border border-theme-border' :
                                                    'bg-lavender/10 text-lavender'
                                                }`}>
                                                    {msg.status === 'replied' ? 'Resolved' : 'Pending'}
                                                </span>
                                            </div>
                                            <p className="text-xs text-theme-muted font-medium mb-3">From: {msg.userName} ({msg.userRole}) • {new Date(msg.createdAt).toLocaleString()}</p>
                                        </div>
                                    </div>
                                    <div className="text-sm bg-black/40 p-4 rounded-xl border border-white/5 whitespace-pre-wrap">
                                        {msg.message}
                                    </div>
                                    
                                    {msg.status === 'replied' ? (
                                        <div className="mt-2 bg-theme-surface-hover p-4 rounded-xl border border-theme-border">
                                            <p className="text-xs font-bold text-lavender mb-2 uppercase tracking-wider">Your Reply</p>
                                            <p className="text-sm">{msg.adminReply}</p>
                                            <p className="text-[10px] text-theme-muted mt-2">{new Date(msg.repliedAt).toLocaleString()}</p>
                                        </div>
                                    ) : (
                                        <div className="mt-2 flex gap-3">
                                            <textarea 
                                                value={replyMsg[msg.id] || ''}
                                                onChange={(e) => setReplyMsg({...replyMsg, [msg.id]: e.target.value})}
                                                placeholder="Type your reply to this user..."
                                                className="flex-1 bg-theme-bg border border-theme-border rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-lavender resize-none h-16"
                                            />
                                            <button 
                                                onClick={() => handleSendReply(msg)}
                                                disabled={!replyMsg[msg.id]?.trim()}
                                                className="bg-lavender text-white px-6 rounded-xl font-bold hover:bg-lavender-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                            >
                                                Send Reply
                                            </button>
                                        </div>
                                    )}
                                </div>
                            ))}
                            {dbData.contactMessages?.length === 0 && (
                                <div className="text-center text-theme-muted py-12">No contact messages received yet.</div>
                            )}
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
};

// Utils
const StatCard = ({ title, value, icon: Icon, color, onClick }) => (
    <div onClick={onClick} className={`glass-effect p-6 rounded-2xl border border-theme-border flex items-center gap-4 hover:-translate-y-1 transition-transform ${onClick ? 'cursor-pointer hover:border-lavender/50' : ''}`}>
        <div className={`p-4 rounded-xl ${color}`}>
            <Icon className="w-7 h-7" />
        </div>
        <div>
            <p className="text-[10px] tracking-widest uppercase font-bold text-theme-muted">{title}</p>
            <h3 className="text-3xl font-bold font-poppins">{value}</h3>
        </div>
    </div>
);

const TableWrapper = ({ children }) => (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-effect rounded-2xl border border-theme-border overflow-x-auto shadow-lg">
        <table className="w-full text-left min-w-[800px]">
            {children}
        </table>
    </motion.div>
);

export default AdminDashboard;
