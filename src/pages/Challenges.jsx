import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Trophy, Clock, Users, ArrowRight, ArrowLeft, PlusCircle, Edit2, Trash2,
    X, Check, BookOpen, Award, FileText, AlertTriangle, ChevronDown, ChevronUp
} from 'lucide-react';
import TopNavBar from '../components/TopNavBar';
import ImageUploader from '../components/ImageUploader';
import { useAuth } from '../context/AuthContext';
import { getChallenges, saveChallenge, updateChallenge, deleteChallenge } from '../services/api';
import { toast } from 'react-hot-toast';
import { confirmAction } from '../utils/toastUtils';

const emptyForm = {
    title: '',
    description: '',
    timeLimit: '',
    prizes: '',
    entriesLimit: '',
    rules: '',
    image: '',
    participants: 0,
    sponsor: '',
};

/* ─── Horizontal Slider ──────────────────────────────────────────────── */
function ChallengeSlider({ challenges }) {
    const [current, setCurrent] = useState(0);
    const [expanded, setExpanded] = useState(false);
    const timerRef = useRef(null);

    const startTimer = useCallback(() => {
        clearInterval(timerRef.current);
        timerRef.current = setInterval(() => {
            setExpanded(false);
            setCurrent(prev => (prev + 1) % challenges.length);
        }, 5000);
    }, [challenges.length]);

    useEffect(() => {
        if (challenges.length > 1) startTimer();
        return () => clearInterval(timerRef.current);
    }, [startTimer, challenges.length]);

    if (!challenges.length) return null;
    const slide = challenges[current];

    const go = (dir) => {
        clearInterval(timerRef.current);
        setExpanded(false);
        setCurrent(prev => (prev + dir + challenges.length) % challenges.length);
        startTimer();
    };

    const handleCardClick = () => {
        setExpanded(prev => !prev);
        clearInterval(timerRef.current);
    };

    return (
        <div className="mb-10 relative">
            <div className="relative overflow-hidden rounded-3xl border border-white/10 shadow-2xl cursor-pointer" onClick={handleCardClick}>
                <AnimatePresence mode="wait">
                    <motion.div
                        key={current}
                        initial={{ x: 80, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        exit={{ x: -80, opacity: 0 }}
                        transition={{ duration: 0.45, ease: 'easeInOut' }}
                        className="relative"
                    >
                        <div className="relative h-72 md:h-96 w-full bg-gray-900">
                            {slide.image && <img src={slide.image} alt={slide.title} className="w-full h-full object-cover opacity-50" />}
                            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-transparent" />
                            <div className="absolute inset-0 flex flex-col justify-end p-6 md:p-10">
                                {slide.sponsor && (
                                    <span className="inline-block mb-2 text-xs font-bold uppercase tracking-widest text-orange-400 bg-orange-500/10 border border-orange-500/30 px-3 py-1 rounded-full w-fit backdrop-blur">
                                        Sponsored by {slide.sponsor}
                                    </span>
                                )}
                                <h2 className="text-3xl md:text-4xl font-bold font-poppins text-white leading-tight mb-3">{slide.title}</h2>
                                <div className="flex flex-wrap gap-5 text-sm font-semibold mb-4">
                                    {slide.prizes && <span className="flex items-center gap-1.5 text-green-400"><Award className="w-4 h-4" /> {slide.prizes}</span>}
                                    {slide.timeLimit && <span className="flex items-center gap-1.5 text-orange-400"><Clock className="w-4 h-4" /> {slide.timeLimit}</span>}
                                    <span className="flex items-center gap-1.5 text-blue-400"><Users className="w-4 h-4" /> {slide.participants || 0} entries</span>
                                </div>
                                <div className="flex items-center gap-2 text-gray-300 text-sm">
                                    <span>{expanded ? 'Click to collapse' : 'Click to see description'}</span>
                                    {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4 animate-bounce" />}
                                </div>
                            </div>
                        </div>

                        <AnimatePresence>
                            {expanded && (
                                <motion.div
                                    initial={{ height: 0, opacity: 0 }}
                                    animate={{ height: 'auto', opacity: 1 }}
                                    exit={{ height: 0, opacity: 0 }}
                                    transition={{ duration: 0.35, ease: 'easeInOut' }}
                                    className="overflow-hidden bg-black/90 border-t border-white/10"
                                    onClick={e => e.stopPropagation()}
                                >
                                    <div className="p-6 md:p-10 grid md:grid-cols-2 gap-6">
                                        {slide.description && (
                                            <div>
                                                <h4 className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-lavender mb-2"><FileText className="w-4 h-4" /> Description</h4>
                                                <p className="text-gray-300 leading-relaxed whitespace-pre-wrap text-sm">{slide.description}</p>
                                            </div>
                                        )}
                                        {slide.rules && (
                                            <div>
                                                <h4 className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-yellow-400 mb-2"><AlertTriangle className="w-4 h-4" /> Rules</h4>
                                                <p className="text-gray-300 leading-relaxed whitespace-pre-wrap text-sm">{slide.rules}</p>
                                            </div>
                                        )}
                                        <div className="md:col-span-2 flex gap-3">
                                            <button className="flex-1 md:flex-none px-8 py-3 rounded-xl bg-orange-500 text-white font-bold hover:bg-orange-600 transition-colors shadow-lg shadow-orange-500/20 flex items-center justify-center gap-2">
                                                Join Challenge <ArrowRight className="w-4 h-4" />
                                            </button>
                                            <button onClick={() => setExpanded(false)} className="px-6 py-3 rounded-xl border border-white/10 text-gray-400 hover:text-white hover:bg-white/5 transition-colors font-bold">
                                                Close
                                            </button>
                                        </div>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </motion.div>
                </AnimatePresence>

                {challenges.length > 1 && (
                    <>
                        <button onClick={e => { e.stopPropagation(); go(-1); }} className="absolute left-4 top-1/3 -translate-y-1/2 p-2.5 rounded-full bg-black/60 backdrop-blur text-white hover:bg-black/90 border border-white/10 transition-all z-10"><ArrowLeft className="w-5 h-5" /></button>
                        <button onClick={e => { e.stopPropagation(); go(1); }} className="absolute right-4 top-1/3 -translate-y-1/2 p-2.5 rounded-full bg-black/60 backdrop-blur text-white hover:bg-black/90 border border-white/10 transition-all z-10"><ArrowRight className="w-5 h-5" /></button>
                    </>
                )}
            </div>

            {challenges.length > 1 && (
                <div className="flex justify-center gap-2 mt-4">
                    {challenges.map((_, i) => (
                        <button key={i} onClick={() => { clearInterval(timerRef.current); setExpanded(false); setCurrent(i); startTimer(); }}
                            className={`transition-all rounded-full ${i === current ? 'w-6 h-2.5 bg-orange-500' : 'w-2.5 h-2.5 bg-white/20 hover:bg-white/40'}`} />
                    ))}
                </div>
            )}
        </div>
    );
}

/* ─── Add / Edit Form ────────────────────────────────────────────────── */
function ChallengeForm({ editingId, formData, setFormData, onSubmit, onCancel }) {
    return (
        <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mb-10 overflow-hidden"
        >
            <div className="glass-effect rounded-2xl p-6 border border-orange-500/30">
                <h2 className="text-xl font-bold text-white mb-5 flex items-center gap-2">
                    {editingId ? <><Edit2 className="w-5 h-5 text-orange-400" /> Edit Challenge</> : <><PlusCircle className="w-5 h-5 text-orange-400" /> Add New Challenge</>}
                </h2>
                <form onSubmit={onSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs text-gray-400 mb-1 uppercase tracking-wider">Title *</label>
                            <input type="text" required value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} className="w-full bg-black/40 border border-white/10 rounded-xl py-2 px-4 text-white focus:border-orange-500 focus:outline-none" placeholder="e.g. Epic 15s B-Roll Montage" />
                        </div>
                        <div>
                            <label className="block text-xs text-gray-400 mb-1 uppercase tracking-wider">Sponsor / Brand</label>
                            <input type="text" value={formData.sponsor} onChange={e => setFormData({ ...formData, sponsor: e.target.value })} className="w-full bg-black/40 border border-white/10 rounded-xl py-2 px-4 text-white focus:border-orange-500 focus:outline-none" placeholder="e.g. Sony Alpha" />
                        </div>
                        <div>
                            <label className="block text-xs text-gray-400 mb-1 uppercase tracking-wider">Time Limit *</label>
                            <input type="text" required value={formData.timeLimit} onChange={e => setFormData({ ...formData, timeLimit: e.target.value })} className="w-full bg-black/40 border border-white/10 rounded-xl py-2 px-4 text-white focus:border-orange-500 focus:outline-none" placeholder="e.g. 7 Days" />
                        </div>
                        <div>
                            <label className="block text-xs text-gray-400 mb-1 uppercase tracking-wider">Prizes *</label>
                            <input type="text" required value={formData.prizes} onChange={e => setFormData({ ...formData, prizes: e.target.value })} className="w-full bg-black/40 border border-white/10 rounded-xl py-2 px-4 text-white focus:border-orange-500 focus:outline-none" placeholder="e.g. ₹80,000 + Gear" />
                        </div>
                        <div>
                            <label className="block text-xs text-gray-400 mb-1 uppercase tracking-wider">Entries Limit</label>
                            <input type="number" min="0" value={formData.entriesLimit} onChange={e => setFormData({ ...formData, entriesLimit: e.target.value })} className="w-full bg-black/40 border border-white/10 rounded-xl py-2 px-4 text-white focus:border-orange-500 focus:outline-none" placeholder="e.g. 500 (blank = unlimited)" />
                        </div>

                        {/* Dual image picker spanning full width */}
                        <div className="md:col-span-2">
                            <ImageUploader
                                value={formData.image}
                                onChange={url => setFormData({ ...formData, image: url })}
                                accentColor="orange"
                            />
                        </div>

                        <div className="md:col-span-2">
                            <label className="block text-xs text-gray-400 mb-1 uppercase tracking-wider">Description *</label>
                            <textarea required value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} className="w-full bg-black/40 border border-white/10 rounded-xl py-2 px-4 text-white focus:border-orange-500 focus:outline-none h-28" placeholder="Describe the challenge in detail..." />
                        </div>
                        <div className="md:col-span-2">
                            <label className="block text-xs text-gray-400 mb-1 uppercase tracking-wider">Rules</label>
                            <textarea value={formData.rules} onChange={e => setFormData({ ...formData, rules: e.target.value })} className="w-full bg-black/40 border border-white/10 rounded-xl py-2 px-4 text-white focus:border-orange-500 focus:outline-none h-24" placeholder="Entry rules, submission guidelines, judging criteria..." />
                        </div>
                    </div>
                    <div className="flex justify-end gap-3 mt-2">
                        <button type="button" onClick={onCancel} className="px-6 py-2 rounded-xl text-gray-400 hover:text-white hover:bg-white/5 transition-colors flex items-center gap-1"><X className="w-4 h-4" /> Cancel</button>
                        <button type="submit" className="bg-orange-500 text-white px-6 py-2 rounded-xl hover:bg-orange-600 shadow-lg shadow-orange-500/20 flex items-center gap-2">
                            <Check className="w-4 h-4" /> {editingId ? 'Save Changes' : 'Create Challenge'}
                        </button>
                    </div>
                </form>
            </div>
        </motion.div>
    );
}

/* ─── Main Page ──────────────────────────────────────────────────────── */
export default function Challenges() {
    const { activeRole, user } = useAuth();
    const [challenges, setChallenges] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [formData, setFormData] = useState(emptyForm);
    const [expandedCardId, setExpandedCardId] = useState(null);
    const [viewBriefChallenge, setViewBriefChallenge] = useState(null);

    // Only CLIENT or ADMIN roles see the Add button
    const isClient = activeRole?.toUpperCase() === 'CLIENT' || activeRole?.toUpperCase() === 'ADMIN';

    useEffect(() => { fetchChallenges(); }, []);

    const fetchChallenges = async () => {
        try {
            const res = await getChallenges();
            setChallenges(res.data);
        } catch (err) {
            console.error('Failed to fetch challenges:', err);
        } finally {
            setLoading(false);
        }
    };

    const openAddForm = () => { setEditingId(null); setFormData(emptyForm); setShowForm(true); };
    const openEditForm = (c) => { setEditingId(c.id); setFormData({ ...c }); setShowForm(true); setViewBriefChallenge(null); };
    const handleCancel = () => { setShowForm(false); setEditingId(null); setFormData(emptyForm); };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const payload = {
                ...formData,
                participants: formData.participants || 0,
                createdAt: editingId ? formData.createdAt : new Date().toISOString(),
                // Store the creator's ID when creating
                createdBy: editingId ? formData.createdBy : (user?.id ?? null),
            };
            if (editingId) {
                const res = await updateChallenge(editingId, payload);
                setChallenges(challenges.map(c => c.id === editingId ? res.data : c));
                toast.success('Challenge updated successfully');
            } else {
                const res = await saveChallenge(payload);
                setChallenges([res.data, ...challenges]);
                toast.success('Challenge created successfully');
            }
            handleCancel();
        } catch (err) {
            console.error('Failed to save challenge:', err);
            toast.error('Error saving challenge');
        }
    };

    const handleDelete = async (id) => {
        const confirmed = await confirmAction('Are you sure you want to delete this challenge?');
        if (!confirmed) return;
        try {
            await deleteChallenge(id);
            setChallenges(challenges.filter(c => c.id !== id));
            if (viewBriefChallenge?.id === id) setViewBriefChallenge(null);
            toast.success('Challenge deleted successfully');
        } catch (err) {
            console.error('Failed to delete challenge:', err);
            toast.error('Error deleting challenge');
        }
    };

    const toggleCard = (id) => setExpandedCardId(prev => prev === id ? null : id);

    if (loading) return (
        <div className="min-h-screen bg-theme-bg flex items-center justify-center">
            <div className="w-10 h-10 rounded-full border-4 border-orange-500 border-t-transparent animate-spin" />
        </div>
    );

    const sliderChallenges = [...challenges]
        .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
        .slice(0, 3);

    return (
        <div className="min-h-screen bg-theme-bg text-theme-text font-inter overflow-x-hidden transition-colors duration-300">
            <TopNavBar />
            <main className="max-w-[1200px] mx-auto px-4 pt-24 pb-12">

                {/* ── HEADER ── */}
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col md:flex-row md:items-end md:justify-between mb-8 gap-4">
                    <div>
                        <div className="flex items-center gap-2 mb-2">
                            <Trophy className="w-6 h-6 text-orange-400" />
                            <span className="text-sm font-bold tracking-widest text-orange-400 uppercase">Active Challenges</span>
                        </div>
                        <h1 className="text-4xl font-bold font-poppins text-white">Compete & Win</h1>
                        <p className="text-gray-400 mt-1 max-w-xl">Join creative challenges, showcase your skills, and win amazing prizes.</p>
                    </div>
                    {isClient && (
                        <button
                            onClick={openAddForm}
                            className="bg-orange-500 text-white font-bold py-3 px-6 rounded-xl hover:bg-orange-600 transition-colors shadow-lg shadow-orange-500/20 flex items-center gap-2 whitespace-nowrap"
                        >
                            <PlusCircle className="w-5 h-5" /> Add Challenge
                        </button>
                    )}
                </motion.div>

                {/* ── ADD / EDIT FORM (directly below header, above slider) ── */}
                <AnimatePresence>
                    {showForm && (
                        <ChallengeForm
                            editingId={editingId}
                            formData={formData}
                            setFormData={setFormData}
                            onSubmit={handleSubmit}
                            onCancel={handleCancel}
                        />
                    )}
                </AnimatePresence>

                {/* ── LATEST CHALLENGES SLIDER ── */}
                {sliderChallenges.length > 0 && (
                    <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
                        <p className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-3">✨ Latest Challenges</p>
                        <ChallengeSlider challenges={sliderChallenges} />
                    </motion.div>
                )}

                {/* ── ALL CHALLENGES GRID ── */}
                <div className="mt-4">
                    <p className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-4">All Challenges</p>
                    {challenges.length === 0 ? (
                        <div className="text-center text-gray-500 py-16">
                            <Trophy className="w-16 h-16 mx-auto mb-4 opacity-30" />
                            <p className="text-xl font-semibold">No challenges yet.</p>
                            {isClient && <p className="text-sm mt-2">Click "Add Challenge" to create the first one!</p>}
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-start">
                            {challenges.map((c, i) => {
                                const isExpanded = expandedCardId === c.id;
                                const canEdit = user && c.createdBy === user.id;
                                const canDelete = user && (c.createdBy === user.id || activeRole?.toUpperCase() === 'ADMIN');
                                return (
                                    <motion.div
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: i * 0.07 }}
                                        key={c.id}
                                        className="glass-effect rounded-2xl overflow-hidden border border-white/10 group relative"
                                    >
                                        {/* Owner-only controls */}
                                        <div className="absolute top-3 right-3 z-20 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                            {canEdit && (
                                                <button onClick={e => { e.stopPropagation(); openEditForm(c); }} className="p-2 rounded-lg bg-black/70 backdrop-blur text-blue-400 hover:text-white hover:bg-blue-500 transition-all border border-white/10" title="Edit"><Edit2 className="w-4 h-4" /></button>
                                            )}
                                            {canDelete && (
                                                <button onClick={e => { e.stopPropagation(); handleDelete(c.id); }} className="p-2 rounded-lg bg-black/70 backdrop-blur text-red-400 hover:text-white hover:bg-red-500 transition-all border border-white/10" title="Delete"><Trash2 className="w-4 h-4" /></button>
                                            )}
                                        </div>

                                        {/* Card - always visible, clickable */}
                                        <div className="flex cursor-pointer" onClick={() => toggleCard(c.id)}>
                                            <div className="w-2/5 h-48 bg-gray-800 overflow-hidden relative shrink-0">
                                                {c.image
                                                    ? <img src={c.image} alt={c.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                                                    : <div className="w-full h-full bg-gradient-to-br from-orange-900/40 to-black flex items-center justify-center"><Trophy className="w-12 h-12 text-orange-500/40" /></div>
                                                }
                                                <div className="absolute inset-0 bg-gradient-to-r from-black/80 to-transparent" />
                                                {c.sponsor && (
                                                    <div className="absolute bottom-3 left-3 text-xs font-bold bg-white/10 px-2 py-1 rounded backdrop-blur border border-white/20">{c.sponsor}</div>
                                                )}
                                            </div>

                                            <div className="p-6 flex-1 flex flex-col justify-center">
                                                <h3 className={`text-xl font-bold font-poppins mb-2 leading-tight transition-colors ${isExpanded ? 'text-orange-400' : 'text-white group-hover:text-orange-400'}`}>{c.title}</h3>
                                                <p className="text-sm font-bold text-green-400 mb-3">Prize: {c.prizes}</p>
                                                <div className="flex justify-between items-center text-xs text-gray-400 font-semibold mb-5">
                                                    <span className="flex items-center gap-1.5"><Users className="w-4 h-4" /> {c.participants || 0} entries</span>
                                                    <span className="flex items-center gap-1.5 text-orange-400"><Clock className="w-4 h-4" /> {c.timeLimit || '—'}</span>
                                                </div>
                                                <div className={`w-full border font-bold py-2 rounded-lg transition-colors flex items-center justify-center gap-2 text-sm
                                                    ${isExpanded ? 'bg-orange-500/10 border-orange-500/40 text-orange-400' : 'bg-white/5 border-white/10 text-white group-hover:border-orange-500/40'}`}>
                                                    {isExpanded ? <><ChevronUp className="w-4 h-4" /> Hide Details</> : <><ChevronDown className="w-4 h-4" /> View Details</>}
                                                </div>
                                            </div>
                                        </div>

                                        {/* Expandable Description */}
                                        <AnimatePresence>
                                            {isExpanded && (
                                                <motion.div
                                                    initial={{ height: 0, opacity: 0 }}
                                                    animate={{ height: 'auto', opacity: 1 }}
                                                    exit={{ height: 0, opacity: 0 }}
                                                    transition={{ duration: 0.3, ease: 'easeInOut' }}
                                                    className="overflow-hidden border-t border-white/10 bg-black/30"
                                                >
                                                    <div className="p-5 space-y-4">
                                                        {c.description && (
                                                            <div>
                                                                <h4 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-lavender mb-1.5"><FileText className="w-3.5 h-3.5" /> Description</h4>
                                                                <p className="text-gray-300 text-sm leading-relaxed whitespace-pre-wrap">{c.description}</p>
                                                            </div>
                                                        )}
                                                        {c.rules && (
                                                            <div>
                                                                <h4 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-yellow-400 mb-1.5"><AlertTriangle className="w-3.5 h-3.5" /> Rules</h4>
                                                                <p className="text-gray-300 text-sm leading-relaxed whitespace-pre-wrap">{c.rules}</p>
                                                            </div>
                                                        )}
                                                        <div className="flex gap-3 pt-1">
                                                            <button className="flex-1 bg-orange-500/20 border border-orange-500/40 text-orange-400 hover:bg-orange-500 hover:text-white font-bold py-2.5 rounded-lg transition-colors flex items-center justify-center gap-2 text-sm">
                                                                Join Challenge <ArrowRight className="w-4 h-4" />
                                                            </button>
                                                            <button onClick={() => setViewBriefChallenge(c)} className="px-4 py-2.5 rounded-lg border border-white/10 text-gray-400 hover:text-white hover:bg-white/5 transition-colors text-sm font-bold flex items-center gap-1">
                                                                <BookOpen className="w-4 h-4" /> Full Brief
                                                            </button>
                                                        </div>
                                                    </div>
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    </motion.div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </main>

            {/* ── VIEW BRIEF MODAL ── */}
            <AnimatePresence>
                {viewBriefChallenge && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
                        onClick={() => setViewBriefChallenge(null)}
                    >
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0, y: 20 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.9, opacity: 0, y: 20 }}
                            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                            onClick={e => e.stopPropagation()}
                            className="glass-effect w-full max-w-2xl rounded-2xl overflow-hidden border border-white/10 shadow-2xl max-h-[90vh] flex flex-col"
                        >
                            <div className="relative h-48 shrink-0 bg-gray-800">
                                {viewBriefChallenge.image
                                    ? <img src={viewBriefChallenge.image} alt={viewBriefChallenge.title} className="w-full h-full object-cover opacity-70" />
                                    : <div className="w-full h-full bg-gradient-to-br from-orange-900/40 to-black" />}
                                <div className="absolute inset-0 bg-gradient-to-t from-black/90 to-transparent flex flex-col justify-end p-6">
                                    <div className="flex items-center gap-2 mb-1"><Trophy className="w-4 h-4 text-orange-400" /><span className="text-xs font-bold text-orange-400 uppercase tracking-widest">Challenge Brief</span></div>
                                    <h2 className="text-2xl font-bold font-poppins text-white">{viewBriefChallenge.title}</h2>
                                    {viewBriefChallenge.sponsor && <p className="text-sm text-gray-300 mt-1">Sponsored by <span className="text-white font-semibold">{viewBriefChallenge.sponsor}</span></p>}
                                </div>
                                <button onClick={() => setViewBriefChallenge(null)} className="absolute top-4 right-4 p-2 rounded-full bg-black/50 text-white hover:bg-black/80 transition-colors"><X className="w-5 h-5" /></button>
                            </div>
                            <div className="overflow-y-auto p-6 space-y-6">
                                <div className="grid grid-cols-3 gap-3">
                                    <div className="bg-black/30 rounded-xl p-3 border border-white/10 text-center"><Award className="w-5 h-5 text-green-400 mx-auto mb-1" /><p className="text-xs text-gray-400 mb-0.5">Prize</p><p className="text-sm font-bold text-white">{viewBriefChallenge.prizes || '—'}</p></div>
                                    <div className="bg-black/30 rounded-xl p-3 border border-white/10 text-center"><Clock className="w-5 h-5 text-orange-400 mx-auto mb-1" /><p className="text-xs text-gray-400 mb-0.5">Time Limit</p><p className="text-sm font-bold text-white">{viewBriefChallenge.timeLimit || '—'}</p></div>
                                    <div className="bg-black/30 rounded-xl p-3 border border-white/10 text-center"><Users className="w-5 h-5 text-blue-400 mx-auto mb-1" /><p className="text-xs text-gray-400 mb-0.5">Entries Limit</p><p className="text-sm font-bold text-white">{viewBriefChallenge.entriesLimit || 'Unlimited'}</p></div>
                                </div>
                                {viewBriefChallenge.description && <div><h3 className="flex items-center gap-2 text-sm font-bold text-white uppercase tracking-wider mb-2"><FileText className="w-4 h-4 text-lavender" /> Description</h3><p className="text-gray-300 leading-relaxed whitespace-pre-wrap">{viewBriefChallenge.description}</p></div>}
                                {viewBriefChallenge.rules && <div><h3 className="flex items-center gap-2 text-sm font-bold text-white uppercase tracking-wider mb-2"><AlertTriangle className="w-4 h-4 text-yellow-400" /> Rules & Guidelines</h3><p className="text-gray-300 leading-relaxed whitespace-pre-wrap">{viewBriefChallenge.rules}</p></div>}
                                <div className="flex gap-3 pt-2">
                                    <button onClick={() => setViewBriefChallenge(null)} className="py-3 px-6 rounded-xl border border-white/10 text-gray-400 hover:text-white hover:bg-white/5 transition-colors font-bold flex items-center gap-2"><X className="w-4 h-4" /> Close</button>
                                    <button className="flex-1 py-3 rounded-xl bg-orange-500 text-white font-bold hover:bg-orange-600 transition-colors shadow-lg shadow-orange-500/20 flex items-center justify-center gap-2">Join Challenge <ArrowRight className="w-4 h-4" /></button>
                                    {user && viewBriefChallenge.createdBy === user.id && (
                                        <button onClick={() => openEditForm(viewBriefChallenge)} className="px-4 py-3 rounded-xl border border-blue-500/40 text-blue-400 hover:bg-blue-500/20 transition-colors font-bold"><Edit2 className="w-4 h-4" /></button>
                                    )}
                                </div>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
