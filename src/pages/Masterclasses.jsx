import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PlayCircle, Star, Clock, User, PlusCircle, Edit2, Trash2, X, Check } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import TopNavBar from '../components/TopNavBar';
import ImageUploader from '../components/ImageUploader';
import { useAuth } from '../context/AuthContext';
import { getMasterclasses, saveMasterclass, updateMasterclass, deleteMasterclass } from '../services/api';
import { toast } from 'react-hot-toast';
import { confirmAction } from '../utils/toastUtils';

const emptyForm = {
    title: '',
    author: '',
    duration: '',
    rating: 5.0,
    students: '0',
    enrolled: false,
    image: 'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?w=800&q=80',
    progress: 0,
    description: 'New masterclass course description.',
    learningObjectives: 'Industry standard workflows and techniques\nAdvanced problem solving for complex projects\nSecret tips and tricks used by professionals'
};

export default function Masterclasses() {
    const { user, activeRole } = useAuth();
    const navigate = useNavigate();
    const [classes, setClasses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [formData, setFormData] = useState(emptyForm);
    const [deletingId, setDeletingId] = useState(null);

    const isPrivileged = activeRole?.toUpperCase() === 'CREATOR' || activeRole?.toUpperCase() === 'ADMIN';

    useEffect(() => {
        const fetchClasses = async () => {
            try {
                const res = await getMasterclasses();
                setClasses(res.data);
            } catch (err) {
                console.error('Failed to load masterclasses:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchClasses();
    }, []);

    const openAddForm = () => {
        setEditingId(null);
        setFormData(emptyForm);
        setShowForm(true);
    };

    const openEditForm = (course) => {
        setEditingId(course.id);
        setFormData({ ...course });
        setShowForm(true);
    };

    const handleCancel = () => {
        setShowForm(false);
        setEditingId(null);
        setFormData(emptyForm);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingId) {
                const res = await updateMasterclass(editingId, formData);
                setClasses(classes.map(c => c.id === editingId ? res.data : c));
            } else {
                const payload = { ...formData, authorId: user?.id };
                const res = await saveMasterclass(payload);
                setClasses([res.data, ...classes]);
            }
            handleCancel();
            toast.success('Course saved successfully!');
        } catch (err) {
            console.error('Failed to save course:', err);
            toast.error('Error saving course');
        }
    };

    const handleDelete = async (id) => {
        const confirmed = await confirmAction('Are you sure you want to delete this masterclass?');
        if (!confirmed) return;
        try {
            await deleteMasterclass(id);
            setClasses(classes.filter(c => c.id !== id));
            toast.success('Course deleted!');
        } catch (err) {
            console.error('Failed to delete course:', err);
            toast.error('Error deleting course');
        }
    };

    if (loading) return (
        <div className="min-h-screen bg-theme-bg flex items-center justify-center">
            <div className="w-10 h-10 rounded-full border-4 border-lavender border-t-transparent animate-spin" />
        </div>
    );

    return (
        <div className="min-h-screen bg-theme-bg text-theme-text font-inter transition-colors duration-300">
            <TopNavBar />
            <main className="max-w-[1400px] mx-auto px-4 pt-24 pb-12">
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col md:flex-row md:justify-between md:items-end mb-10 gap-4">
                    <div className="text-left">
                        <h1 className="text-4xl font-bold font-poppins mb-4 text-white">Elevate Your Skills</h1>
                        <p className="text-gray-400 text-lg max-w-2xl">Learn from industry leading professionals with interactive masterclasses tailored to video editing, coloring, and VFX.</p>
                    </div>
                    {isPrivileged && (
                        <button
                            onClick={openAddForm}
                            className="bg-lavender text-white font-bold py-3 px-6 rounded-xl hover:bg-lavender-dark transition-colors shadow-lg flex items-center justify-center gap-2 whitespace-nowrap"
                        >
                            <PlusCircle className="w-5 h-5" /> Add Course
                        </button>
                    )}
                </motion.div>

                {/* Add / Edit Form */}
                <AnimatePresence>
                    {showForm && (
                        <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className="mb-8 overflow-hidden"
                        >
                            <div className="glass-effect rounded-2xl p-6 border border-lavender/30">
                                <h2 className="text-xl font-bold text-white mb-4">
                                    {editingId ? '✏️ Edit Masterclass' : '➕ Add a New Masterclass'}
                                </h2>
                                <form onSubmit={handleSubmit} className="space-y-4">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-xs text-gray-400 mb-1 uppercase tracking-wider">Course Title</label>
                                            <input type="text" required value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} className="w-full bg-black/40 border border-white/10 rounded-xl py-2 px-4 text-white focus:border-lavender focus:outline-none" placeholder="e.g. Advanced Editing" />
                                        </div>
                                        <div>
                                            <label className="block text-xs text-gray-400 mb-1 uppercase tracking-wider">Instructor / Author</label>
                                            <input type="text" required value={formData.author} onChange={e => setFormData({ ...formData, author: e.target.value })} className="w-full bg-black/40 border border-white/10 rounded-xl py-2 px-4 text-white focus:border-lavender focus:outline-none" placeholder="e.g. Jane Doe" />
                                        </div>
                                        <div>
                                            <label className="block text-xs text-gray-400 mb-1 uppercase tracking-wider">Duration</label>
                                            <input type="text" required value={formData.duration} onChange={e => setFormData({ ...formData, duration: e.target.value })} className="w-full bg-black/40 border border-white/10 rounded-xl py-2 px-4 text-white focus:border-lavender focus:outline-none" placeholder="e.g. 4.5h" />
                                        </div>
                                        <div className="md:col-span-2">
                                            <ImageUploader
                                                value={formData.image}
                                                onChange={url => setFormData({ ...formData, image: url })}
                                                accentColor="lavender"
                                            />
                                        </div>
                                        <div className="md:col-span-2">
                                            <label className="block text-xs text-gray-400 mb-1 uppercase tracking-wider">Description</label>
                                            <textarea required value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} className="w-full bg-black/40 border border-white/10 rounded-xl py-2 px-4 text-white focus:border-lavender focus:outline-none h-24" placeholder="Course description..." />
                                        </div>
                                        <div className="md:col-span-2">
                                            <label className="block text-xs text-gray-400 mb-1 uppercase tracking-wider">What you'll learn (one per line)</label>
                                            <textarea required value={formData.learningObjectives} onChange={e => setFormData({ ...formData, learningObjectives: e.target.value })} className="w-full bg-black/40 border border-white/10 rounded-xl py-2 px-4 text-white focus:border-lavender focus:outline-none h-24 whitespace-pre-wrap" placeholder="Learn advanced techniques..." />
                                        </div>
                                    </div>
                                    <div className="flex justify-end gap-2 mt-4">
                                        <button type="button" onClick={handleCancel} className="px-6 py-2 rounded-xl text-gray-400 hover:text-white hover:bg-white/5 transition-colors flex items-center gap-1"><X className="w-4 h-4" /> Cancel</button>
                                        <button type="submit" className="bg-lavender text-white px-6 py-2 rounded-xl hover:bg-lavender-dark shadow-lg shadow-lavender/20 flex items-center gap-2">
                                            <Check className="w-4 h-4" /> {editingId ? 'Save Changes' : 'Add Course'}
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Course Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {classes.map((c, i) => (
                        <motion.div
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.1 }}
                            key={c.id}
                            className="glass-effect rounded-2xl overflow-hidden border border-white/10 group cursor-pointer relative"
                        >
                            {/* Edit / Delete buttons for privileged users */}
                            <div className="absolute top-3 right-3 z-20 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                {user?.id === c.authorId && (
                                    <button
                                        onClick={(e) => { e.stopPropagation(); openEditForm(c); }}
                                        className="p-2 rounded-lg bg-black/70 backdrop-blur text-blue-400 hover:text-white hover:bg-blue-500 transition-all border border-white/10"
                                        title="Edit Masterclass"
                                    >
                                        <Edit2 className="w-4 h-4" />
                                    </button>
                                )}
                                {(user?.id === c.authorId || activeRole?.toUpperCase() === 'ADMIN') && (
                                    <button
                                        onClick={(e) => { e.stopPropagation(); handleDelete(c.id); }}
                                        className="p-2 rounded-lg bg-black/70 backdrop-blur text-red-400 hover:text-white hover:bg-red-500 transition-all border border-white/10"
                                        title="Delete Masterclass"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                )}
                            </div>

                            {/* Image Header */}
                            <div className="relative h-48 w-full bg-gray-800 overflow-hidden">
                                <img src={c.image} alt={c.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                                <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                                    <PlayCircle className="w-12 h-12 text-white/80 group-hover:text-white group-hover:scale-110 transition-all drop-shadow-lg" />
                                </div>
                            </div>

                            {/* Course Info */}
                            <div className="p-6">
                                <div className="flex justify-between items-start mb-2">
                                    <h2 className="text-lg font-bold font-poppins text-white leading-tight group-hover:text-blue-400 transition-colors">{c.title}</h2>
                                    <div className="flex items-center gap-1 bg-yellow-500/10 px-2 py-0.5 rounded text-xs text-yellow-500 font-bold ml-4">
                                        <Star className="w-3 h-3 fill-yellow-500" /> {c.rating}
                                    </div>
                                </div>
                                <p className="text-sm text-lavender font-medium mb-4">{c.author}</p>

                                <div className="flex items-center gap-4 text-xs text-gray-400 mb-6 font-semibold">
                                    <div className="flex items-center gap-1.5"><Clock className="w-4 h-4 text-blue-400" /> {c.duration}</div>
                                    <div className="flex items-center gap-1.5"><User className="w-4 h-4 text-green-400" /> {c.students} Students</div>
                                </div>

                                {c.enrolled ? (
                                    <div>
                                        <div className="flex justify-between text-xs mb-2 font-bold text-gray-300">
                                            <span>Progress</span>
                                            <span className="text-blue-400">{c.progress}%</span>
                                        </div>
                                        <div className="w-full bg-white/10 rounded-full h-1.5 overflow-hidden">
                                            <div className="bg-gradient-to-r from-blue-500 to-lavender h-1.5 rounded-full" style={{ width: `${c.progress}%` }} />
                                        </div>
                                        <button onClick={() => navigate(`/masterclass/${c.id}`)} className="w-full mt-4 bg-white/5 border border-white/10 text-white font-bold py-2.5 rounded-lg hover:bg-white/10 transition-colors flex items-center justify-center gap-2">
                                            <PlayCircle className="w-4 h-4" /> Continue Learning
                                        </button>
                                    </div>
                                ) : (
                                    <button onClick={() => navigate(`/masterclass/${c.id}`)} className="w-full bg-blue-500/20 text-blue-400 border border-blue-500/30 font-bold py-2.5 rounded-lg hover:bg-blue-500 hover:text-white transition-colors">
                                        Enroll Now
                                    </button>
                                )}
                            </div>
                        </motion.div>
                    ))}
                </div>

                {classes.length === 0 && (
                    <div className="text-center text-gray-500 py-20">
                        <PlayCircle className="w-16 h-16 mx-auto mb-4 opacity-30" />
                        <p className="text-xl font-semibold">No masterclasses yet.</p>
                        {isPrivileged && <p className="text-sm mt-2">Click "Add Course" to create the first one!</p>}
                    </div>
                )}
            </main>
        </div>
    );
}
