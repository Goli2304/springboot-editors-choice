import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, Briefcase, Heart, MessageSquare, Star, Check, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import TopNavBar from '../components/TopNavBar';
import { useAuth } from '../context/AuthContext';
import { getNotifications, markNotificationRead, updateNotification, createNotification, getGigApplications, updateGigApplication } from '../services/api';

export default function Notifications() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (user) {
            fetchNotifications();
        }
    }, [user]);

    const fetchNotifications = async () => {
        try {
            const res = await getNotifications(user.id);
            setNotifications(res.data);
        } catch (err) {
            console.error('Failed to fetch notifications:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleMarkAllRead = async () => {
        const unread = notifications.filter(n => !n.read);
        for (const n of unread) {
            try {
                await markNotificationRead(n.id);
            } catch (err) {
                console.error(err);
            }
        }
        setNotifications(notifications.map(n => ({ ...n, read: true })));
    };

    const handleGigAction = async (e, n, action) => {
        e.stopPropagation(); // prevent card click
        try {
            // Update local state first for snap feedback
            setNotifications(prev => prev.map(notif => notif.id === n.id ? { ...notif, actionTaken: action } : notif));

            // Mark the notification as actionable-taken in the backend
            await updateNotification(n.id, { actionTaken: action });

            // Update the gig application status
            const appsRes = await getGigApplications();
            const app = appsRes.data.find(a => a.gigId === n.gigId && a.creatorId === n.applicantId);
            if (app) {
                await updateGigApplication(app.id, { status: action });
            }

            // Send notification to the creator who applied
            await createNotification({
                userId: n.applicantId,
                type: 'briefcase',
                title: `Your application for "${n.gigTitle}" was ${action}ed.`,
                actionLink: `/gigs`
            });

        } catch (err) {
            console.error("Failed to process gig action:", err);
            // Revert state on error if needed
        }
    };

    const getIcon = (type) => {
        switch (type) {
            case 'hire': return <Briefcase className="w-5 h-5 text-blue-400" />;
            case 'message': return <MessageSquare className="w-5 h-5 text-green-400" />;
            case 'review': return <Star className="w-5 h-5 text-yellow-400" />;
            case 'like': return <Heart className="w-5 h-5 text-pink-400" />;
            default: return <Bell className="w-5 h-5 text-lavender" />;
        }
    };

    const getBg = (type) => {
        switch (type) {
            case 'hire': return 'bg-blue-400/10';
            case 'message': return 'bg-green-400/10';
            case 'review': return 'bg-yellow-400/10';
            case 'like': return 'bg-pink-400/10';
            default: return 'bg-lavender/10';
        }
    };

    return (
        <div className="min-h-screen bg-theme-bg text-theme-text font-inter transition-colors duration-300">
            <TopNavBar />
            <main className="max-w-[800px] mx-auto px-4 pt-24 pb-12">
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex justify-between items-end mb-8">
                    <div>
                        <h1 className="text-3xl font-bold font-poppins mb-2 text-white flex items-center gap-3">
                            <Bell className="w-8 h-8 text-lavender" /> Notifications
                        </h1>
                        <p className="text-gray-400">Stay updated on your gigs, messages, and profile activity.</p>
                    </div>
                    {notifications.length > 0 && notifications.some(n => !n.read) && (
                        <button
                            onClick={handleMarkAllRead}
                            className="text-sm font-semibold text-lavender hover:text-lavender-light transition-colors flex items-center gap-1 bg-white/5 px-4 py-2 rounded-lg border border-white/10"
                        >
                            <Check className="w-4 h-4" /> Mark all read
                        </button>
                    )}
                </motion.div>

                <div className="space-y-4">
                    {loading ? (
                        <div className="text-center text-gray-500 py-10">Loading notifications...</div>
                    ) : notifications.length === 0 ? (
                        <div className="text-center text-gray-500 py-10 glass-effect rounded-2xl border border-white/5">
                            You have no notifications yet.
                        </div>
                    ) : (
                        <AnimatePresence>
                            {notifications.map((n, i) => (
                                <motion.div
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: i * 0.1 }}
                                    key={n.id}
                                    onClick={() => {
                                        if (!n.read) {
                                            markNotificationRead(n.id).catch(console.error);
                                            setNotifications(prev => prev.map(notif => notif.id === n.id ? { ...notif, read: true } : notif));
                                        }
                                        if (n.actionLink) navigate(n.actionLink);
                                    }}
                                    className={`glass-effect rounded-2xl p-5 border transition-all flex items-center justify-between cursor-pointer group ${n.read ? 'border-white/5 opacity-70' : 'border-lavender/30 bg-lavender/5'}`}
                                >
                                    <div className="flex items-center gap-4 flex-1">
                                        <div className={`w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 ${getBg(n.type)}`}>
                                            {getIcon(n.type)}
                                        </div>
                                        <div>
                                            <h3 className={`text-md font-semibold transition-colors ${n.read ? 'text-gray-400' : 'text-white group-hover:text-lavender'}`}>{n.title}</h3>
                                            <p className="text-sm text-gray-500 mt-1">{new Date(n.createdAt).toLocaleString()}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        {n.notificationType === 'gig_application' && !n.actionTaken && (
                                            <div className="flex items-center gap-2">
                                                <button
                                                    onClick={(e) => handleGigAction(e, n, 'accept')}
                                                    className="bg-green-500/10 text-green-500 hover:bg-green-500 hover:text-white px-3 py-1.5 rounded-lg font-bold text-xs transition-colors flex items-center gap-1 border border-green-500/20"
                                                >
                                                    <Check className="w-3 h-3" /> Accept
                                                </button>
                                                <button
                                                    onClick={(e) => handleGigAction(e, n, 'reject')}
                                                    className="bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white px-3 py-1.5 rounded-lg font-bold text-xs transition-colors flex items-center gap-1 border border-red-500/20"
                                                >
                                                    <X className="w-3 h-3" /> Reject
                                                </button>
                                            </div>
                                        )}
                                        {n.notificationType === 'gig_application' && n.actionTaken && (
                                            <span className={`text-xs font-bold px-2 py-1 rounded ${n.actionTaken === 'accept' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                                                {n.actionTaken.charAt(0).toUpperCase() + n.actionTaken.slice(1)}ed
                                            </span>
                                        )}
                                        {!n.read && <div className="w-2.5 h-2.5 bg-lavender rounded-full shadow-[0_0_10px_rgba(200,162,200,0.8)]"></div>}
                                    </div>
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    )}
                </div>
            </main>
        </div>
    );
}
