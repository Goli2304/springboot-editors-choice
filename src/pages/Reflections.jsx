import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Settings as SettingsIcon, MessageSquare, Plus, Trash2, Edit3, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import TopNavBar from '../components/TopNavBar';
import { useAuth } from '../context/AuthContext';
import { getReflectionsByUser, createReflection, updateReflection, deleteReflection, getPortfolios } from '../services/api';
import { staggerContainer, cardVariants, buttonInteraction } from '../utils/animations';
import { confirmAction } from '../utils/toastUtils';
import { toast } from 'react-hot-toast';

export default function Reflections() {
    const { user } = useAuth();
    const navigate = useNavigate();

    const [reflections, setReflections] = useState([]);
    const [portfolios, setPortfolios] = useState([]);
    const [loading, setLoading] = useState(true);

    const [isFormOpen, setIsFormOpen] = useState(false);
    const [formData, setFormData] = useState({ content: '', portfolioId: '' });
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (!user) {
            navigate('/login');
            return;
        }

        const fetchData = async () => {
            try {
                const [refsRes, portsRes] = await Promise.all([
                    getReflectionsByUser(user.id),
                    getPortfolios()
                ]);
                setReflections(refsRes.data);
                // Get all portfolios to allow user to attach to any (or just their own)
                const myPorts = portsRes.data.filter(p => p.userId === user.id);
                setPortfolios(myPorts);
                if (myPorts.length > 0) {
                    setFormData(prev => ({ ...prev, portfolioId: myPorts[0].id }));
                }
            } catch (err) {
                console.error("Error loading reflections page", err);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [user, navigate]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.content.trim()) return;
        setIsSubmitting(true);
        try {
            const newRef = await createReflection({
                userId: user.id,
                portfolioId: formData.portfolioId || null,
                content: formData.content
            });
            setReflections(prev => [newRef.data, ...prev]);
            setFormData({ content: '', portfolioId: portfolios.length > 0 ? portfolios[0].id : '' });
            setIsFormOpen(false);
        } catch (err) {
            console.error("Failed to post reflection", err);
            toast.error("Failed to post reflection");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDelete = async (id) => {
        const confirmed = await confirmAction("Delete this reflection?");
        if (!confirmed) return;
        try {
            await deleteReflection(id);
            setReflections(prev => prev.filter(r => r.id !== id));
            toast.success("Reflection deleted");
        } catch (err) {
            console.error(err);
            toast.error("Failed to delete reflection");
        }
    };

    if (loading) return (
        <div className="min-h-screen bg-theme-bg flex items-center justify-center">
            <Loader2 className="w-8 h-8 text-lavender animate-spin" />
        </div>
    );

    return (
        <div className="min-h-screen bg-theme-bg text-theme-text font-inter transition-colors duration-300 pb-20">
            <TopNavBar />

            <main className="max-w-[1000px] mx-auto px-4 pt-24">
                <div className="flex justify-between items-center mb-10">
                    <div>
                        <h1 className="text-3xl font-bold font-poppins mb-2">My Reflections</h1>
                        <p className="text-theme-muted">Share your thoughts, reviews, and diary entries.</p>
                    </div>
                    <motion.button
                        variants={buttonInteraction}
                        whileHover="hover"
                        whileTap="tap"
                        onClick={() => setIsFormOpen(!isFormOpen)}
                        className="bg-lavender text-white px-5 py-2.5 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-lavender/20"
                    >
                        {isFormOpen ? 'Cancel' : <><Plus className="w-5 h-5" /> New Reflection</>}
                    </motion.button>
                </div>

                {isFormOpen && (
                    <motion.div
                        initial={{ opacity: 0, height: 0, mb: 0 }}
                        animate={{ opacity: 1, height: 'auto', mb: 40 }}
                        className="glass-effect rounded-2xl p-6 border border-theme-border overflow-hidden"
                    >
                        <h3 className="text-xl font-bold mb-4">Post a Reflection</h3>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-semibold mb-2">Content</label>
                                <textarea
                                    value={formData.content}
                                    onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                                    placeholder="Write your reflection..."
                                    className="w-full bg-theme-surface border border-theme-border rounded-xl p-4 text-theme-text focus:border-lavender focus:outline-none min-h-[120px] resize-y"
                                    required
                                />
                            </div>

                            {portfolios.length > 0 && (
                                <div>
                                    <label className="block text-sm font-semibold mb-2">Link to Portfolio (Optional)</label>
                                    <select
                                        value={formData.portfolioId}
                                        onChange={(e) => setFormData({ ...formData, portfolioId: e.target.value })}
                                        className="w-full bg-theme-surface border border-theme-border rounded-xl p-3 text-theme-text focus:border-lavender focus:outline-none appearance-none"
                                    >
                                        <option value="">-- None --</option>
                                        {portfolios.map(p => (
                                            <option key={p.id} value={p.id}>{p.basicInfo?.fullName || 'Portfolio'} - {p.basicInfo?.professionalTitle || 'Untitled'}</option>
                                        ))}
                                    </select>
                                </div>
                            )}

                            <div className="flex justify-end pt-4">
                                <motion.button
                                    variants={buttonInteraction}
                                    whileHover="hover"
                                    whileTap="tap"
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="bg-lavender hover:bg-lavender-dark text-white px-8 py-3 rounded-xl font-bold transition-colors shadow-lg shadow-lavender/20 disabled:opacity-50"
                                >
                                    {isSubmitting ? 'Posting...' : 'Publish'}
                                </motion.button>
                            </div>
                        </form>
                    </motion.div>
                )}

                <motion.div
                    variants={staggerContainer}
                    initial="hidden"
                    animate="show"
                    className="space-y-6"
                >
                    {reflections.length === 0 && !isFormOpen && (
                        <div className="text-center py-20 bg-theme-surface/50 rounded-2xl border border-theme-border border-dashed">
                            <MessageSquare className="w-12 h-12 text-theme-muted mx-auto mb-4 opacity-50" />
                            <h3 className="text-xl font-bold text-theme-text mb-2">No reflections yet</h3>
                            <p className="text-theme-muted">Record your creative journey or leave reviews for others.</p>
                        </div>
                    )}

                    {reflections.map(ref => (
                        <motion.div
                            variants={cardVariants}
                            key={ref.id}
                            className="glass-effect rounded-2xl p-6 border border-theme-border relative group"
                        >
                            <div className="absolute top-6 right-6 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button onClick={() => handleDelete(ref.id)} className="p-2 bg-red-500/10 hover:bg-red-500/20 text-red-500 rounded-lg transition-colors">
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </div>

                            <div className="flex items-center gap-3 mb-4">
                                <div className="w-10 h-10 rounded-full bg-theme-surface border border-theme-border overflow-hidden">
                                    <img src={user?.profileImage || `https://ui-avatars.com/api/?name=${user?.firstName}&background=random`} alt="Avatar" className="w-full h-full object-cover" />
                                </div>
                                <div>
                                    <h4 className="font-bold text-theme-text">{user?.firstName} {user?.lastName}</h4>
                                    <p className="text-xs text-theme-muted">
                                        {new Date(ref.createdAt).toLocaleDateString()} {new Date(ref.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </p>
                                </div>
                            </div>

                            <p className="text-theme-text/90 whitespace-pre-wrap leading-relaxed">{ref.content}</p>

                            {ref.portfolioId && (
                                <div className="mt-4 pt-4 border-t border-theme-border">
                                    <span className="text-xs text-theme-muted flex items-center gap-1.5 cursor-pointer hover:text-lavender transition-colors" onClick={() => navigate(`/portfolio/${ref.portfolioId}`)}>
                                        <MessageSquare className="w-3.5 h-3.5" /> Attached to Portfolio #{ref.portfolioId}
                                    </span>
                                </div>
                            )}
                        </motion.div>
                    ))}
                </motion.div>

            </main>
        </div>
    );
}
