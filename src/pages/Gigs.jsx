import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Briefcase, IndianRupee, Clock, Filter } from 'lucide-react';
import TopNavBar from '../components/TopNavBar';
import { buttonInteraction, staggerContainer, cardVariants } from '../utils/animations';
import { useAuth } from '../context/AuthContext';
import { getGigs, createGig, updateGig, deleteGig, getGigApplications, createGigApplication, deleteGigApplication, updateGigApplication, createNotification } from '../services/api';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { confirmAction } from '../utils/toastUtils';

export default function Gigs() {
    const { user, activeRole } = useAuth();
    const [activeFilter, setActiveFilter] = useState('All');
    const [gigs, setGigs] = useState([]);
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showGigForm, setShowGigForm] = useState(false);
    const [expandedGigId, setExpandedGigId] = useState(null);
    const [editingGigId, setEditingGigId] = useState(null);

    // Application Modal State
    const [showAppModal, setShowAppModal] = useState(false);
    const [selectedGig, setSelectedGig] = useState(null);
    const [appForm, setAppForm] = useState({
        creatorName: '',
        workDescription: '',
        videoUrl: ''
    });

    // New Gig Form State
    const [newGig, setNewGig] = useState({
        title: '',
        budget: '',
        type: 'Fixed',
        duration: '',
        remote: true,
        tags: '',
        description: '',
    });

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [gigsRes, appsRes] = await Promise.all([
                    getGigs(),
                    getGigApplications()
                ]);
                setGigs(gigsRes.data);
                setApplications(appsRes.data);
            } catch (err) {
                console.error("Failed to load gigs data:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const handleCreateGig = async (e) => {
        e.preventDefault();
        try {
            const gigData = {
                ...newGig,
                client: user.name || 'Client',
                clientId: user.id,
                tags: typeof newGig.tags === 'string' ? newGig.tags.split(',').map(t => t.trim()).filter(Boolean) : newGig.tags
            };

            if (editingGigId) {
                const res = await updateGig(editingGigId, gigData);
                setGigs(gigs.map(g => g.id === editingGigId ? res.data : g));
                setEditingGigId(null);
                toast.success("Gig updated successfully!");
            } else {
                const res = await createGig(gigData);
                setGigs([res.data, ...gigs]);
                toast.success("Gig posted successfully!");
            }

            setShowGigForm(false);
            setNewGig({ title: '', budget: '', type: 'Fixed', duration: '', remote: true, tags: '', description: '' });
        } catch (err) {
            console.error("Failed to save gig:", err);
            toast.error("Error saving gig");
        }
    };

    const startEditGig = (gig) => {
        setEditingGigId(gig.id);
        setNewGig({
            title: gig.title,
            budget: gig.budget,
            type: gig.type,
            duration: gig.duration,
            remote: gig.remote,
            tags: Array.isArray(gig.tags) ? gig.tags.join(', ') : gig.tags,
            description: gig.description || ''
        });
        setShowGigForm(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleDeleteGig = async (gigId) => {
        const confirmed = await confirmAction("Are you sure you want to delete this gig? This will also remove all applications associated with it.");
        if (!confirmed) return;

        try {
            await deleteGig(gigId);
            setGigs(gigs.filter(g => g.id !== gigId));
            toast.success("Gig deleted successfully.");
        } catch (err) {
            console.error("Failed to delete gig:", err);
            toast.error("Error deleting gig");
        }
    };

    const openAppModal = (gig) => {
        setSelectedGig(gig);
        setAppForm({
            creatorName: user.name || (user.firstName ? `${user.firstName} ${user.lastName || ''}`.trim() : ''),
            workDescription: '',
            videoUrl: ''
        });
        setShowAppModal(true);
    };

    const handleApply = async (e) => {
        if (e) e.preventDefault();
        try {
            const gig = selectedGig;
            const existingApp = applications.find(a => a.gigId === gig.id && a.creatorId === user.id);

            if (existingApp && existingApp.status === 'reject') {
                // Re-apply if previously rejected
                const res = await updateGigApplication(existingApp.id, {
                    status: 'pending',
                    ...appForm
                });
                setApplications(applications.map(a => a.id === existingApp.id ? res.data : a));

                if (gig.clientId) {
                    await createNotification({
                        userId: gig.clientId,
                        type: 'briefcase',
                        title: `${appForm.creatorName} re-applied for your gig: ${gig.title}`,
                        actionLink: `/profile/${user.id}`,
                        notificationType: 'gig_application',
                        gigId: gig.id,
                        applicantId: user.id,
                        gigTitle: gig.title,
                        message: appForm.workDescription
                    });
                }
                toast.success("Successfully re-applied to gig!");
                setShowAppModal(false);
                return;
            }

            const appData = {
                gigId: gig.id,
                creatorId: user.id,
                status: 'pending',
                ...appForm
            };
            const res = await createGigApplication(appData);
            setApplications([...applications, res.data]);

            // Mock SMTP Simulation
            console.log(`%c[SMTP SIMULATION] %cSending email...`, 'color: #ff00ff; font-weight: bold;', 'color: inherit;');
            console.log(`%cTo: %cmvswork17@gmail.com (Client: ${gig.client})`, 'font-weight: bold;', '');
            console.log(`%cFrom: %ckenilhlad@gmail.com (Creator: ${appForm.creatorName})`, 'font-weight: bold;', '');
            console.log(`%cSubject: %cNew Application for "${gig.title}"`, 'font-weight: bold;', '');
            console.log(`%cBody: %c${appForm.workDescription}\n\nWork Link: ${appForm.videoUrl}`, 'font-weight: bold;', '');

            if (gig.clientId) {
                // Notify gig owner
                await createNotification({
                    userId: gig.clientId,
                    type: 'briefcase',
                    title: `${appForm.creatorName} applied for your gig: ${gig.title}`,
                    actionLink: `/profile/${user.id}`,
                    notificationType: 'gig_application',
                    gigId: gig.id,
                    applicantId: user.id,
                    gigTitle: gig.title,
                    message: appForm.workDescription
                });
            }

            toast.success("Successfully applied to gig!\nNotification sent to client.");
            setShowAppModal(false);
        } catch (err) {
            console.error("Failed to apply for gig:", err);
            toast.error("Error applying to gig");
        }
    };

    const handleCancelApplication = async (gig) => {
        try {
            const app = applications.find(a => a.gigId === gig.id && a.creatorId === user.id);
            if (app) {
                await deleteGigApplication(app.id);
                setApplications(applications.filter(a => a.id !== app.id));

                if (gig.clientId) {
                    // Notify gig owner about cancellation
                    await createNotification({
                        userId: gig.clientId,
                        type: 'briefcase',
                        title: `${user.name} cancelled their application for your gig: ${gig.title}`,
                        actionLink: `/gigs`
                    });
                }

                toast.success("Application cancelled.");
            }
        } catch (err) {
            console.error("Failed to cancel application:", err);
        }
    };

    const handleAcceptApplication = async (app, gig) => {
        try {
            const res = await updateGigApplication(app.id, { status: 'accept' });
            setApplications(applications.map(a => a.id === app.id ? res.data : a));

            // Notify Creator
            await createNotification({
                userId: app.creatorId,
                type: 'briefcase',
                title: `${user.name || gig.client} accepted your application for: ${gig.title}!`,
                actionLink: `/gigs`,
                notificationType: 'gig_accepted'
            });

            toast.success("Application accepted!");
        } catch (err) {
            console.error("Failed to accept application:", err);
            toast.error("Error accepting application");
        }
    };

    const handleRejectApplication = async (app, gig) => {
        try {
            const res = await updateGigApplication(app.id, { status: 'reject' });
            setApplications(applications.map(a => a.id === app.id ? res.data : a));
            toast.success("Application rejected.");
        } catch (err) {
            console.error("Failed to reject application:", err);
            toast.error("Error rejecting application");
        }
    };

    return (
        <div className="min-h-screen bg-theme-bg text-theme-text font-inter transition-colors duration-300">
            <TopNavBar />
            <main className="max-w-[1000px] mx-auto px-4 pt-24 pb-12">
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex justify-between items-center mb-8">
                    <div>
                        <h1 className="text-3xl font-black text-theme-text mb-2">Freelance Gigs</h1>
                        <p className="text-theme-muted">Find your next video editing project.</p>
                    </div>
                    {activeRole?.toUpperCase() === 'CLIENT' && (
                        <motion.button
                            variants={buttonInteraction}
                            whileHover="hover"
                            whileTap="tap"
                            onClick={() => {
                                if (showGigForm) {
                                    setEditingGigId(null);
                                    setNewGig({ title: '', budget: '', type: 'Fixed', duration: '', remote: true, tags: '', description: '' });
                                }
                                setShowGigForm(!showGigForm);
                            }}
                            className="bg-lavender text-white font-bold py-3 px-6 rounded-xl hover:bg-lavender-dark transition-colors shadow-lg shadow-lavender/20 flex items-center gap-2"
                        >
                            <Briefcase className="w-5 h-5" /> {showGigForm ? "Cancel" : "Post a Gig"}
                        </motion.button>
                    )}
                </motion.div>

                {/* Filters */}
                <div className="flex gap-4 mb-8">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <input type="text" placeholder="Search gigs by keyword, skill, or client..." className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-10 pr-4 focus:outline-none focus:border-lavender text-white" />
                    </div>
                    <button className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-xl px-6 py-3 text-gray-300 hover:text-white transition-colors">
                        <Filter className="w-5 h-5" /> Filters
                    </button>
                </div>

                {/* Create Gig Form */}
                <AnimatePresence>
                    {showGigForm && (
                        <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className="mb-8 overflow-hidden"
                        >
                            <div className="glass-effect rounded-2xl p-6 border border-lavender/30">
                                <h2 className="text-xl font-bold text-white mb-4">{editingGigId ? 'Edit Gig' : 'Post a New Gig'}</h2>
                                <form onSubmit={handleCreateGig} className="space-y-4">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-xs text-gray-400 mb-1 uppercase tracking-wider">Title</label>
                                            <input type="text" required value={newGig.title} onChange={e => setNewGig({ ...newGig, title: e.target.value })} className="w-full bg-black/40 border border-white/10 rounded-xl py-2 px-4 text-white focus:border-lavender focus:outline-none" placeholder="e.g. Video Editor Needed" />
                                        </div>
                                        <div>
                                            <label className="block text-xs text-gray-400 mb-1 uppercase tracking-wider">Budget</label>
                                            <input type="text" required value={newGig.budget} onChange={e => setNewGig({ ...newGig, budget: e.target.value })} className="w-full bg-black/40 border border-white/10 rounded-xl py-2 px-4 text-white focus:border-lavender focus:outline-none" placeholder="e.g. ₹50,000 or ₹1,500/hr" />
                                        </div>
                                        <div>
                                            <label className="block text-xs text-gray-400 mb-1 uppercase tracking-wider">Type & Duration</label>
                                            <div className="flex gap-2">
                                                <select value={newGig.type} onChange={e => setNewGig({ ...newGig, type: e.target.value })} className="bg-black/40 border border-white/10 rounded-xl py-2 px-4 text-white focus:border-lavender focus:outline-none w-1/2">
                                                    <option>Fixed</option>
                                                    <option>Hourly</option>
                                                    <option>Contract</option>
                                                </select>
                                                <input type="text" required value={newGig.duration} onChange={e => setNewGig({ ...newGig, duration: e.target.value })} className="w-full bg-black/40 border border-white/10 rounded-xl py-2 px-4 text-white focus:border-lavender focus:outline-none w-1/2" placeholder="e.g. 2 Weeks" />
                                            </div>
                                        </div>
                                        <div>
                                            <label className="block text-xs text-gray-400 mb-1 uppercase tracking-wider">Tags (comma separated)</label>
                                            <input type="text" required value={newGig.tags} onChange={e => setNewGig({ ...newGig, tags: e.target.value })} className="w-full bg-black/40 border border-white/10 rounded-xl py-2 px-4 text-white focus:border-lavender focus:outline-none" placeholder="e.g. Premiere Pro, Vlogs" />
                                        </div>
                                        <div className="md:col-span-2">
                                            <label className="block text-xs text-gray-400 mb-1 uppercase tracking-wider">Description</label>
                                            <textarea
                                                required
                                                value={newGig.description}
                                                onChange={e => setNewGig({ ...newGig, description: e.target.value })}
                                                rows={4}
                                                className="w-full bg-black/40 border border-white/10 rounded-xl py-3 px-4 text-white focus:border-lavender focus:outline-none resize-none text-sm"
                                                placeholder="Provide detailed information about the project requirements..."
                                            />
                                        </div>
                                    </div>
                                    <div className="flex justify-end gap-2 mt-4">
                                        <button type="button" onClick={() => {
                                            setShowGigForm(false);
                                            setEditingGigId(null);
                                            setNewGig({ title: '', budget: '', type: 'Fixed', duration: '', remote: true, tags: '', description: '' });
                                        }} className="px-6 py-2 rounded-xl text-gray-400 hover:text-white hover:bg-white/5 transition-colors">Cancel</button>
                                        <button type="submit" className="bg-lavender text-white px-6 py-2 rounded-xl hover:bg-lavender-dark shadow-lg shadow-lavender/20 flex items-center gap-2">
                                            {editingGigId ? 'Save Changes' : 'Post Gig'}
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Gig List */}
                <div className="space-y-4">
                    {loading ? (
                        <div className="text-center py-12 text-gray-400">Loading gigs...</div>
                    ) : gigs.length === 0 ? (
                        <div className="text-center py-12 text-gray-400">No gigs available right now. {activeRole?.toUpperCase() === 'CLIENT' && "Be the first to post!"}</div>
                    ) : (
                        <motion.div
                            variants={staggerContainer}
                            initial="hidden"
                            whileInView="show"
                            viewport={{ once: true, margin: "-50px" }}
                            className="space-y-4"
                        >
                            {gigs.map((g, i) => (
                                <motion.div
                                    variants={cardVariants}
                                    whileHover={{ y: -5, scale: 1.01 }}
                                    key={g.id}
                                    className="glass-effect rounded-2xl p-6 border border-white/10 hover:border-lavender/50 transition-all cursor-pointer group flex flex-col md:flex-row gap-6 md:items-center justify-between"
                                >
                                    <div className="flex-1">
                                        <div className="flex items-center gap-3 mb-2">
                                            <Link to={`/profile/${g.clientId}`} className="flex items-center gap-2 group/client hover:opacity-80 transition-opacity">
                                                <div className="w-8 h-8 rounded-lg bg-lavender/20 flex items-center justify-center font-bold text-xs text-lavender border border-lavender/30 overflow-hidden">
                                                    {g.client.substring(0, 2).toUpperCase()}
                                                </div>
                                                <p className="text-sm text-gray-400 font-bold group-hover/client:text-lavender transition-colors">{g.client}</p>
                                            </Link>
                                            <span className="w-1 h-1 bg-gray-600 rounded-full"></span>
                                            <p className="text-sm text-gray-400 font-medium">{g.remote ? 'Remote' : 'On-Site'}</p>
                                        </div>
                                        <div className="flex items-start justify-between">
                                            <h2 className="text-xl font-bold font-poppins text-white mb-3 group-hover:text-lavender transition-colors">{g.title}</h2>
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    setExpandedGigId(expandedGigId === g.id ? null : g.id);
                                                }}
                                                className="p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors text-gray-400 hover:text-white"
                                            >
                                                {expandedGigId === g.id ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                                            </button>
                                        </div>

                                        <div className="flex flex-wrap gap-2 mb-4">
                                            {g.tags.map(tag => (
                                                <span key={tag} className="bg-white/5 px-3 py-1 rounded-md text-xs font-semibold text-gray-300 border border-white/5">{tag}</span>
                                            ))}
                                        </div>

                                        <div className="flex items-center gap-6 text-sm text-gray-400 mb-1">
                                            <div className="flex items-center gap-1.5"><IndianRupee className="w-4 h-4 text-green-400" /> {g.budget}</div>
                                            <div className="flex items-center gap-1.5"><Briefcase className="w-4 h-4 text-blue-400" /> {g.type}</div>
                                            <div className="flex items-center gap-1.5"><Clock className="w-4 h-4 text-orange-400" /> {g.duration}</div>
                                        </div>

                                        <AnimatePresence>
                                            {expandedGigId === g.id && (
                                                <motion.div
                                                    initial={{ opacity: 0, height: 0 }}
                                                    animate={{ opacity: 1, height: 'auto' }}
                                                    exit={{ opacity: 0, height: 0 }}
                                                    className="overflow-hidden"
                                                >
                                                    <div className="pt-4 mt-4 border-t border-white/5">
                                                        <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Project Details</h4>
                                                        <p className="text-sm text-gray-300 leading-relaxed whitespace-pre-line bg-white/3 p-4 rounded-xl border border-white/5">
                                                            {g.description || "No specific details provided for this project."}
                                                        </p>

                                                        {(activeRole?.toUpperCase() === 'CLIENT' && (g.clientId === user.id || g.clientId === user.id.toString()) || activeRole?.toUpperCase() === 'ADMIN') && (
                                                            <div className="mt-4 flex gap-3">
                                                                {(activeRole?.toUpperCase() === 'CLIENT' && (g.clientId === user.id || g.clientId === user.id.toString())) && (
                                                                    <button
                                                                        onClick={() => startEditGig(g)}
                                                                        className="flex-1 py-2.5 px-4 rounded-xl bg-lavender/10 border border-lavender/30 text-lavender font-bold text-sm hover:bg-lavender hover:text-white transition-all flex items-center justify-center gap-2"
                                                                    >
                                                                        Edit Details
                                                                    </button>
                                                                )}
                                                                <button
                                                                    onClick={() => handleDeleteGig(g.id)}
                                                                    className="flex-1 py-2.5 px-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-500 font-bold text-sm hover:bg-red-500 hover:text-white transition-all flex items-center justify-center gap-2"
                                                                >
                                                                    Delete Gig
                                                                </button>
                                                            </div>
                                                        )}

                                                        {(activeRole?.toUpperCase() === 'CLIENT' && (g.clientId === user.id || g.clientId === user.id.toString())) && (
                                                            <div className="mt-6 border-t border-white/5 pt-4">
                                                                <h4 className="text-xs font-bold text-lavender uppercase tracking-widest mb-4">Applications Received</h4>
                                                                {applications.filter(a => a.gigId === g.id).length === 0 ? (
                                                                    <p className="text-sm text-gray-500 bg-white/5 py-3 px-4 rounded-lg">No applications yet.</p>
                                                                ) : (
                                                                    <div className="space-y-3">
                                                                        {applications.filter(a => a.gigId === g.id).map(app => (
                                                                            <div key={app.id} className="bg-black/20 border border-white/5 rounded-xl p-4 flex flex-col md:flex-row gap-4 justify-between items-start md:items-center">
                                                                                <div className="flex-1">
                                                                                    <h5 className="font-bold text-white text-sm mb-1">{app.creatorName}</h5>
                                                                                    <p className="text-xs text-gray-400 mb-2 line-clamp-2">{app.workDescription}</p>
                                                                                    {app.videoUrl && (
                                                                                        <a href={app.videoUrl} target="_blank" rel="noopener noreferrer" className="text-xs text-lavender hover:underline break-all">
                                                                                            View Portfolio/Work
                                                                                        </a>
                                                                                    )}
                                                                                </div>
                                                                                <div className="flex gap-2 w-full md:w-auto mt-2 md:mt-0">
                                                                                    {app.status === 'accept' ? (
                                                                                        <span className="bg-green-500/10 text-green-500 font-bold py-1.5 px-4 rounded-lg text-xs border border-green-500/20 w-full md:w-auto text-center">Accepted</span>
                                                                                    ) : app.status === 'reject' ? (
                                                                                        <span className="bg-red-500/10 text-red-500 font-bold py-1.5 px-4 rounded-lg text-xs border border-red-500/20 w-full md:w-auto text-center">Rejected</span>
                                                                                    ) : (
                                                                                        <>
                                                                                            <button onClick={(e) => { e.stopPropagation(); handleAcceptApplication(app, g); }} className="flex-1 md:flex-none bg-green-500/10 hover:bg-green-500 hover:text-white text-green-500 transition-colors font-bold py-1.5 px-4 rounded-lg text-xs border border-green-500/20">Accept</button>
                                                                                            <button onClick={(e) => { e.stopPropagation(); handleRejectApplication(app, g); }} className="flex-1 md:flex-none bg-red-500/10 hover:bg-red-500 hover:text-white text-red-500 transition-colors font-bold py-1.5 px-4 rounded-lg text-xs border border-red-500/20">Reject</button>
                                                                                        </>
                                                                                    )}
                                                                                </div>
                                                                            </div>
                                                                        ))}
                                                                    </div>
                                                                )}
                                                            </div>
                                                        )}
                                                    </div>
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    </div>

                                    <div className="flex md:flex-col items-center gap-4 justify-between md:justify-center border-t md:border-t-0 md:border-l border-white/10 pt-4 md:pt-0 md:pl-6">
                                        {activeRole?.toUpperCase() === 'CREATOR' && (() => {
                                            const app = applications.find(a => a.gigId === g.id && a.creatorId === user.id);
                                            if (app) {
                                                if (app.status === 'accept') {
                                                    return (
                                                        <button disabled className="bg-green-500/10 text-green-500 font-bold py-2.5 px-6 rounded-lg whitespace-nowrap md:w-full border border-green-500/20 cursor-default">
                                                            Accepted
                                                        </button>
                                                    );
                                                } else if (app.status === 'reject') {
                                                    return (
                                                        <motion.button
                                                            variants={buttonInteraction}
                                                            whileHover="hover"
                                                            whileTap="tap"
                                                            onClick={() => openAppModal(g)}
                                                            className="bg-white/10 text-white font-bold py-2.5 px-6 rounded-lg hover:bg-lavender transition-colors whitespace-nowrap md:w-full border border-white/5"
                                                        >
                                                            Apply Again
                                                        </motion.button>
                                                    );
                                                } else {
                                                    // pending or undefined
                                                    return (
                                                        <motion.button
                                                            variants={buttonInteraction}
                                                            whileHover="hover"
                                                            whileTap="tap"
                                                            onClick={() => handleCancelApplication(g)}
                                                            className="bg-red-500/10 text-red-500 font-bold py-2.5 px-6 rounded-lg hover:bg-red-500 hover:text-white transition-colors whitespace-nowrap md:w-full border border-red-500/20"
                                                        >
                                                            Cancel Request
                                                        </motion.button>
                                                    );
                                                }
                                            } else {
                                                // Not applied
                                                return (
                                                    <motion.button
                                                        variants={buttonInteraction}
                                                        whileHover="hover"
                                                        whileTap="tap"
                                                        onClick={() => openAppModal(g)}
                                                        className="bg-white/10 text-white font-bold py-2.5 px-6 rounded-lg hover:bg-lavender transition-colors whitespace-nowrap md:w-full border border-white/5"
                                                    >
                                                        Apply Now
                                                    </motion.button>
                                                );
                                            }
                                        })()}
                                        {activeRole?.toUpperCase() === 'CLIENT' && (g.clientId === user.id || g.clientId === user.id.toString()) && (
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    setExpandedGigId(expandedGigId === g.id ? null : g.id);
                                                }}
                                                className={`w-full font-bold py-2.5 px-6 rounded-lg transition-all border ${expandedGigId === g.id ? 'bg-lavender text-white border-lavender' : 'bg-transparent text-gray-400 border-white/10 hover:bg-white/5'}`}
                                            >
                                                Manage
                                            </button>
                                        )}
                                    </div>
                                </motion.div>
                            ))}
                        </motion.div>
                    )}
                </div>
            </main>

            {/* Application Modal */}
            <AnimatePresence>
                {showAppModal && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setShowAppModal(false)}
                            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9, y: 20 }}
                            className="relative w-full max-w-lg bg-theme-surface border border-theme-border rounded-3xl p-8 shadow-2xl overflow-hidden"
                        >
                            <div className="absolute top-0 left-0 w-full h-1.5 bg-lavender" />

                            <h2 className="text-2xl font-black mb-1">Apply for Gig</h2>
                            <p className="text-theme-muted text-sm mb-6">{selectedGig?.title}</p>

                            <form onSubmit={handleApply} className="space-y-4">
                                <div>
                                    <label className="block text-xs font-bold text-theme-muted uppercase tracking-widest mb-2">My Full Name</label>
                                    <input
                                        type="text"
                                        required
                                        value={appForm.creatorName}
                                        onChange={e => setAppForm({ ...appForm, creatorName: e.target.value })}
                                        className="w-full bg-theme-bg border border-theme-border rounded-xl py-3 px-4 focus:border-lavender focus:outline-none text-sm transition-colors"
                                        placeholder="Enter your name"
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-theme-muted uppercase tracking-widest mb-2">My Works & Skills</label>
                                    <textarea
                                        required
                                        rows={4}
                                        value={appForm.workDescription}
                                        onChange={e => setAppForm({ ...appForm, workDescription: e.target.value })}
                                        className="w-full bg-theme-bg border border-theme-border rounded-xl py-3 px-4 focus:border-lavender focus:outline-none text-sm transition-colors resize-none"
                                        placeholder="Describe your relevant experience and why you're a good fit..."
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-theme-muted uppercase tracking-widest mb-2">Portfolio / Video Link</label>
                                    <input
                                        type="url"
                                        value={appForm.videoUrl}
                                        onChange={e => setAppForm({ ...appForm, videoUrl: e.target.value })}
                                        className="w-full bg-theme-bg border border-theme-border rounded-xl py-3 px-4 focus:border-lavender focus:outline-none text-sm transition-colors"
                                        placeholder="https://..."
                                    />
                                </div>

                                <div className="flex gap-3 pt-4">
                                    <button
                                        type="button"
                                        onClick={() => setShowAppModal(false)}
                                        className="flex-1 py-3 px-6 rounded-xl font-bold text-theme-muted hover:bg-theme-surface-hover transition-colors"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="flex-[2] py-3 px-6 rounded-xl font-bold bg-lavender text-white hover:bg-lavender-dark transition-colors shadow-lg shadow-lavender/20"
                                    >
                                        Submit Application
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}
