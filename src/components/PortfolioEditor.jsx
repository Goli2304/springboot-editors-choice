import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Save, Plus, Trash2, Layout, Palette, Image as ImageIcon } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getPortfolioByUserId, updatePortfolio, createPortfolio } from '../services/api';
import TopNavBar from './TopNavBar';
import { useNavigate } from 'react-router-dom';

export default function PortfolioEditor() {
    const { user } = useAuth();
    const navigate = useNavigate();

    const [portfolioId, setPortfolioId] = useState(null);
    const [theme, setTheme] = useState('dark');
    const [layout, setLayout] = useState('grid');
    const [about, setAbout] = useState('');
    const [skills, setSkills] = useState('');
    const [experience, setExperience] = useState('');
    const [projects, setProjects] = useState([]);

    // UI State
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [msg, setMsg] = useState('');

    // Check Role Access
    const isCreator = user?.role?.toLowerCase() === 'creator';

    useEffect(() => {
        if (!user) {
            navigate('/login');
            return;
        }

        const loadPortfolio = async () => {
            try {
                const res = await getPortfolioByUserId(user.id);
                if (res.data.length > 0) {
                    const port = res.data[0];
                    setPortfolioId(port.id);
                    setTheme(port.theme || 'dark');
                    setLayout(port.layout || 'grid');
                    setAbout(port.sections?.about || '');
                    setSkills(port.sections?.skills?.join(', ') || '');
                    setExperience(port.sections?.experience || '');
                    setProjects(port.sections?.projects || []);
                }
            } catch (err) {
                console.error(err);
            }
            setLoading(false);
        };

        loadPortfolio();
    }, [user, navigate]);

    const handleSave = async () => {
        setSaving(true);
        try {
            const data = {
                theme, layout,
                sections: {
                    about,
                    experience,
                    skills: skills.split(',').map(s => s.trim()).filter(s => s),
                    projects
                }
            };

            if (portfolioId) {
                await updatePortfolio(portfolioId, data);
            } else {
                const res = await createPortfolio({ userId: user.id, ...data });
                setPortfolioId(res.data.id);
            }
            setMsg('Portfolio saved successfully!');
            setTimeout(() => setMsg(''), 3000);
        } catch (err) {
            setMsg('Failed to save portfolio.');
        }
        setSaving(false);
    };

    const addProject = () => {
        setProjects([...projects, { id: Date.now(), title: '', url: '' }]);
    };

    const updateProject = (id, field, value) => {
        setProjects(projects.map(p => p.id === id ? { ...p, [field]: value } : p));
    };

    const removeProject = (id) => {
        setProjects(projects.filter(p => p.id !== id));
    };

    if (loading) return (
        <div className="min-h-screen bg-theme-bg flex justify-center items-center">
            <div className="w-10 h-10 border-4 border-lavender border-t-transparent rounded-full animate-spin"></div>
        </div>
    );

    return (
        <div className="min-h-screen bg-theme-bg text-theme-text font-inter transition-colors duration-300 pb-20">
            <TopNavBar />
            <main className="max-w-[800px] mx-auto px-4 pt-24">

                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h1 className="text-3xl font-bold font-poppins text-white">Portfolio Builder</h1>
                        <p className="text-gray-400 mt-1">Design your public brand profile.</p>
                    </div>

                    <button
                        onClick={handleSave}
                        disabled={saving}
                        className="flex items-center gap-2 bg-lavender hover:bg-lavender-dark text-white px-6 py-3 rounded-xl font-bold transition-all shadow-lg shadow-lavender/20 disabled:opacity-50"
                    >
                        <Save className="w-5 h-5" /> {saving ? 'Saving...' : 'Save Portfolio'}
                    </button>
                </div>

                {msg && (
                    <div className="mb-6 p-4 rounded-xl font-semibold bg-white/5 border border-white/10 text-center text-lavender">
                        {msg}
                    </div>
                )}

                <div className="space-y-8">

                    {/* Design Customizations - Creators Only */}
                    <div className={`glass-effect rounded-2xl p-6 md:p-8 ${!isCreator ? 'opacity-50 pointer-events-none' : ''}`}>
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-xl font-bold flex items-center gap-3">
                                <Palette className="text-pink-400" /> Interface Customization
                            </h2>
                            {!isCreator && <span className="bg-red-500/20 text-red-500 text-xs px-3 py-1 rounded-full font-bold">Creators Only</span>}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div>
                                <label className="block text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">Theme Focus</label>
                                <select
                                    value={theme}
                                    onChange={e => setTheme(e.target.value)}
                                    className="w-full bg-theme-surface border border-white/10 text-white rounded-xl py-3 px-4 focus:border-lavender focus:outline-none"
                                >
                                    <option value="dark">Professional Dark</option>
                                    <option value="vibrant">Vibrant Synthwave</option>
                                    <option value="minimal">Minimal Chrome</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">Project Layout</label>
                                <select
                                    value={layout}
                                    onChange={e => setLayout(e.target.value)}
                                    className="w-full bg-theme-surface border border-white/10 text-white rounded-xl py-3 px-4 focus:border-lavender focus:outline-none"
                                >
                                    <option value="grid">Mosaic Grid</option>
                                    <option value="list">Cinematic List</option>
                                    <option value="masonry">Dynamic Masonry</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* Content Sections */}
                    <div className="glass-effect rounded-2xl p-6 md:p-8 space-y-6">
                        <h2 className="text-xl font-bold flex items-center gap-3 border-b border-white/10 pb-4">
                            <Layout className="text-blue-400" /> Content & Bio
                        </h2>

                        <div>
                            <label className="block text-sm font-semibold text-gray-400 mb-2">About Section</label>
                            <textarea
                                rows="3"
                                value={about}
                                onChange={e => setAbout(e.target.value)}
                                placeholder="Write a compelling summary about your work..."
                                className="w-full bg-theme-surface border border-white/10 text-white rounded-xl py-3 px-4 focus:border-lavender focus:outline-none resize-none"
                            ></textarea>
                        </div>

                        <div>
                            <label className="block text-sm font-semibold text-gray-400 mb-2">Skills (Comma separated)</label>
                            <input
                                type="text"
                                value={skills}
                                onChange={e => setSkills(e.target.value)}
                                placeholder="e.g. Premiere Pro, After Effects, Sound Design"
                                className="w-full bg-theme-surface border border-white/10 text-white rounded-xl py-3 px-4 focus:border-lavender focus:outline-none"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-semibold text-gray-400 mb-2">Experience Highlights</label>
                            <input
                                type="text"
                                value={experience}
                                onChange={e => setExperience(e.target.value)}
                                placeholder="e.g. 5+ Years freelance with top YouTubers"
                                className="w-full bg-theme-surface border border-white/10 text-white rounded-xl py-3 px-4 focus:border-lavender focus:outline-none"
                            />
                        </div>
                    </div>

                    {/* Projects Builder */}
                    <div className="glass-effect rounded-2xl p-6 md:p-8">
                        <div className="flex items-center justify-between mb-6 border-b border-white/10 pb-4">
                            <h2 className="text-xl font-bold flex items-center gap-3">
                                <ImageIcon className="text-green-400" /> Featured Projects
                            </h2>
                            <button
                                onClick={addProject}
                                className="bg-white/10 hover:bg-white/20 text-white px-3 py-1.5 rounded-lg text-sm font-bold flex items-center gap-2 transition-colors"
                            >
                                <Plus className="w-4 h-4" /> Add Link
                            </button>
                        </div>

                        <div className="space-y-4">
                            {projects.length === 0 && (
                                <p className="text-center text-gray-500 py-6">No projects added. Start building your showcase!</p>
                            )}

                            {projects.map((proj, i) => (
                                <motion.div
                                    initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
                                    key={proj.id}
                                    className="flex flex-col md:flex-row gap-4 p-4 rounded-xl border border-white/10 bg-theme-surface relative group"
                                >
                                    <div className="font-bold text-gray-500 w-8 pt-3">#{i + 1}</div>
                                    <div className="flex-1 space-y-3">
                                        <input
                                            type="text" value={proj.title} onChange={e => updateProject(proj.id, 'title', e.target.value)}
                                            placeholder="Project Title (e.g. Spotify Launch Campaign)"
                                            className="w-full bg-theme-bg border border-white/10 text-white rounded-lg py-2.5 px-3 focus:border-lavender text-sm"
                                        />
                                        <input
                                            type="text" value={proj.url} onChange={e => updateProject(proj.id, 'url', e.target.value)}
                                            placeholder="Link to video or website (https://...)"
                                            className="w-full bg-theme-bg border border-white/10 text-white rounded-lg py-2.5 px-3 focus:border-lavender text-sm"
                                        />
                                    </div>
                                    <button
                                        onClick={() => removeProject(proj.id)}
                                        className="h-12 w-12 md:h-auto md:w-auto flex-shrink-0 flex items-center justify-center text-red-500/70 hover:text-red-500 hover:bg-red-500/10 rounded-lg p-3 transition-colors"
                                    >
                                        <Trash2 className="w-5 h-5" />
                                    </button>
                                </motion.div>
                            ))}
                        </div>
                    </div>

                </div>
            </main>
        </div>
    );
}
