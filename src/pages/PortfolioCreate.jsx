import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { createPortfolio } from '../services/api';
import TopNavBar from '../components/TopNavBar';
import SkillTags from '../components/SkillTags';
import MediaUploader from '../components/MediaUploader';
import AvailabilityToggle from '../components/AvailabilityToggle';
import { Save, AlertCircle, Layout, Palette, Type, ArrowLeft } from 'lucide-react';

export default function PortfolioCreate() {
    const { user } = useAuth();
    const navigate = useNavigate();

    // Form State
    const [basicInfo, setBasicInfo] = useState({
        fullName: user?.name || '',
        professionalTitle: '',
        location: '',
        experience: '',
        hourlyRate: ''
    });

    const [about, setAbout] = useState('');
    const [skills, setSkills] = useState([]);
    const [mediaFiles, setMediaFiles] = useState([]);
    const [isAvailable, setIsAvailable] = useState(true);

    // Theme Defaults
    const [theme, setTheme] = useState({
        themeColor: '#C8A2C8', // Lavender
        font: 'font-inter',
        layout: 'masonry',
        background: 'light' // light, dark, midnight
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleCreate = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            // Transform mediaFiles for mock API (storing blob URLs usually, but for real backend this would be FormData)
            const serializedMedia = mediaFiles.map(m => ({
                id: m.id,
                preview: m.preview,
                type: m.type,
                title: m.title
            }));

            const portfolioData = {
                userId: user.id,
                basicInfo: {
                    ...basicInfo,
                    profileImage: user?.profileImage || '',
                    rating: 5.0,
                    totalProjects: 0
                },
                about,
                skills,
                media: serializedMedia,
                stats: {
                    views: 0,
                    saves: 0,
                    projectsCount: serializedMedia.length
                },
                availability: isAvailable,
                theme
            };

            const res = await createPortfolio(portfolioData);
            navigate(`/portfolio/${res.data.id}`);
        } catch (err) {
            console.error("Failed to create portfolio", err);
            setError("There was an issue creating your portfolio. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    if (!user) {
        return <div className="min-h-screen flex items-center justify-center">Please log in.</div>;
    }

    // Access Control: Editors might not have full permission here if we strictly apply it, but creating usually implies finding a gap.
    // For now, anyone can create, but 'editor' role might have theme limits later on the edit page.

    return (
        <div className="min-h-screen bg-theme-bg text-theme-text font-inter transition-colors duration-300 pb-24">
            <TopNavBar />

            <main className="max-w-[1000px] mx-auto px-4 pt-28">
                <button
                    onClick={() => navigate(-1)}
                    className="flex items-center gap-2 text-theme-muted hover:text-lavender transition-colors mb-6 group"
                >
                    <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
                    <span className="font-semibold">Back</span>
                </button>

                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-10 text-center">
                    <h1 className="text-4xl font-extrabold font-poppins mb-4 bg-clip-text text-transparent bg-gradient-to-r from-theme-text to-lavender inline-block">Craft Your Portfolio</h1>
                    <p className="text-theme-muted text-lg max-w-2xl mx-auto">Build a stunning professional presence to showcase your best work to clients and collaborators.</p>
                </motion.div>

                {error && (
                    <div className="mb-8 p-4 bg-red-500/10 border border-red-500/30 rounded-xl flex items-center gap-3 text-red-500 font-medium">
                        <AlertCircle className="w-5 h-5 flex-shrink-0" />
                        {error}
                    </div>
                )}

                <form onSubmit={handleCreate} className="space-y-8 glass-effect p-6 md:p-10 rounded-2xl shadow-xl">

                    {/* Basic Info */}
                    <section className="space-y-6">
                        <h2 className="text-2xl font-bold border-b border-theme-border pb-4 flex items-center gap-2">
                            <span className="w-8 h-8 rounded-full bg-lavender/20 text-lavender flex items-center justify-center text-sm">1</span>
                            Basic Information
                        </h2>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-xs font-semibold uppercase tracking-widest text-theme-muted mb-2">Full Name</label>
                                <input type="text" required value={basicInfo.fullName} onChange={e => setBasicInfo({ ...basicInfo, fullName: e.target.value })} className="w-full bg-theme-surface border border-theme-border rounded-xl py-3 px-4 focus:border-lavender focus:outline-none transition-colors" placeholder="John Doe" />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold uppercase tracking-widest text-theme-muted mb-2">Professional Title</label>
                                <input type="text" required value={basicInfo.professionalTitle} onChange={e => setBasicInfo({ ...basicInfo, professionalTitle: e.target.value })} className="w-full bg-theme-surface border border-theme-border rounded-xl py-3 px-4 focus:border-lavender focus:outline-none transition-colors" placeholder="e.g. Senior Video Editor" />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold uppercase tracking-widest text-theme-muted mb-2">Location</label>
                                <input type="text" value={basicInfo.location} onChange={e => setBasicInfo({ ...basicInfo, location: e.target.value })} className="w-full bg-theme-surface border border-theme-border rounded-xl py-3 px-4 focus:border-lavender focus:outline-none transition-colors" placeholder="New York, USA (or Remote)" />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-semibold uppercase tracking-widest text-theme-muted mb-2">Experience</label>
                                    <input type="text" value={basicInfo.experience} onChange={e => setBasicInfo({ ...basicInfo, experience: e.target.value })} className="w-full bg-theme-surface border border-theme-border rounded-xl py-3 px-4 focus:border-lavender focus:outline-none transition-colors" placeholder="e.g. 5 Years" />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold uppercase tracking-widest text-theme-muted mb-2">Hourly Rate</label>
                                    <input type="text" value={basicInfo.hourlyRate} onChange={e => setBasicInfo({ ...basicInfo, hourlyRate: e.target.value })} className="w-full bg-theme-surface border border-theme-border rounded-xl py-3 px-4 focus:border-lavender focus:outline-none transition-colors" placeholder="₹50/hr" />
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* About section */}
                    <section className="space-y-6 pt-6 mt-6 border-t border-theme-border">
                        <h2 className="text-2xl font-bold pb-4 flex items-center gap-2">
                            <span className="w-8 h-8 rounded-full bg-lavender/20 text-lavender flex items-center justify-center text-sm">2</span>
                            About Me
                        </h2>
                        <div>
                            <p className="text-sm text-theme-muted mb-3">Write a compelling bio that highlights your journey, passions, and what sets you apart.</p>
                            <textarea
                                rows="6"
                                required
                                value={about}
                                onChange={e => setAbout(e.target.value)}
                                className="w-full bg-theme-surface border border-theme-border rounded-xl py-4 px-5 focus:border-lavender focus:outline-none transition-colors resize-y leading-relaxed"
                                placeholder="I am a passionate creator who specializes in..."
                            ></textarea>
                        </div>
                    </section>

                    {/* Skills */}
                    <section className="space-y-6 pt-6 mt-6 border-t border-theme-border">
                        <h2 className="text-2xl font-bold pb-4 flex items-center gap-2">
                            <span className="w-8 h-8 rounded-full bg-lavender/20 text-lavender flex items-center justify-center text-sm">3</span>
                            Skills & Expertise
                        </h2>
                        <SkillTags skills={skills} onChange={setSkills} />
                    </section>

                    {/* Media */}
                    <section className="space-y-6 pt-6 mt-6 border-t border-theme-border">
                        <h2 className="text-2xl font-bold pb-4 flex items-center gap-2">
                            <span className="w-8 h-8 rounded-full bg-lavender/20 text-lavender flex items-center justify-center text-sm">4</span>
                            Featured Projects
                        </h2>
                        <p className="text-sm text-theme-muted">Upload pieces of your best work to showcase on your portfolio.</p>
                        <MediaUploader mediaFiles={mediaFiles} setMediaFiles={setMediaFiles} />
                    </section>

                    {/* Settings & Availability */}
                    <section className="space-y-8 pt-6 mt-6 border-t border-theme-border">
                        <h2 className="text-2xl font-bold pb-4 flex items-center gap-2">
                            <span className="w-8 h-8 rounded-full bg-lavender/20 text-lavender flex items-center justify-center text-sm">5</span>
                            Preferences & Theme
                        </h2>

                        <div className="bg-theme-surface border border-theme-border p-5 rounded-xl">
                            <AvailabilityToggle isAvailable={isAvailable} setIsAvailable={setIsAvailable} />
                        </div>

                        {user?.role === 'creator' && (
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <div>
                                    <label className="block text-xs font-semibold uppercase tracking-widest text-theme-muted mb-3 flex items-center gap-2"><Palette className="w-4 h-4" /> Base Color</label>
                                    <input type="color" value={theme.themeColor} onChange={e => setTheme({ ...theme, themeColor: e.target.value })} className="w-full h-12 rounded-lg cursor-pointer bg-theme-surface border border-theme-border p-1" />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold uppercase tracking-widest text-theme-muted mb-3 flex items-center gap-2"><Layout className="w-4 h-4" /> Layout Style</label>
                                    <select value={theme.layout} onChange={e => setTheme({ ...theme, layout: e.target.value })} className="w-full bg-theme-surface border border-theme-border rounded-xl py-3 px-4 focus:border-lavender focus:outline-none appearance-none">
                                        <option value="masonry">Masonry Grid</option>
                                        <option value="carousel">Horizontal Carousel</option>
                                        <option value="grid">Standard Grid</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold uppercase tracking-widest text-theme-muted mb-3 flex items-center gap-2"><Type className="w-4 h-4" /> Typography</label>
                                    <select value={theme.font} onChange={e => setTheme({ ...theme, font: e.target.value })} className="w-full bg-theme-surface border border-theme-border rounded-xl py-3 px-4 focus:border-lavender focus:outline-none appearance-none">
                                        <option value="font-inter">Inter (Clean)</option>
                                        <option value="font-poppins">Poppins (Bold)</option>
                                        <option value="font-serif">Serif (Elegant)</option>
                                    </select>
                                </div>
                            </div>
                        )}
                        {user?.role !== 'creator' && (
                            <div className="p-4 bg-lavender/5 border border-lavender/20 rounded-xl text-sm text-theme-muted">
                                <strong>Note:</strong> Advanced theme customization (colors, fonts, layouts) is reserved for <span className="text-lavender font-bold">Creator</span> accounts.
                            </div>
                        )}
                    </section>

                    <div className="pt-8 border-t border-theme-border flex items-center justify-between">
                        <button type="button" onClick={() => navigate('/profile')} className="px-6 py-3 font-semibold text-theme-muted hover:text-theme-text transition-colors">
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="bg-lavender text-white font-bold py-4 px-10 rounded-xl hover:bg-lavender-dark transition-all transform hover:-translate-y-1 shadow-lg shadow-lavender/30 flex items-center gap-3 text-lg disabled:opacity-50 disabled:transform-none"
                        >
                            <Save className="w-5 h-5" />
                            {loading ? 'Creating...' : 'Publish Portfolio'}
                        </button>
                    </div>
                </form>
            </main>
        </div>
    );
}
