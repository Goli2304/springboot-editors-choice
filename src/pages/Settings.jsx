import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { User, Bell, Shield, Moon, Trash2, Camera, Settings as SettingsIcon, Sun, Monitor, Star, X, Plus, ArrowLeft } from 'lucide-react';
import TopNavBar from '../components/TopNavBar';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { updateUser, getUserById, deleteUser, getPortfolioByUserId, updatePortfolio, createPortfolio, deletePortfolio } from '../services/api';
import { useNavigate } from 'react-router-dom';
import ImageCropperModal from '../components/ImageCropperModal';
import { confirmAction } from '../utils/toastUtils';
import { toast } from 'react-hot-toast';

export default function Settings() {
    const { user, logout, refreshUser } = useAuth();
    const { theme, setTheme } = useTheme();
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('Profile');

    // Profile State
    const [name, setName] = useState(user?.name || '');
    const [username, setUsername] = useState(user?.username || '');
    const [bio, setBio] = useState(user?.bio || '');
    const [profileImage, setProfileImage] = useState(user?.profileImage || '');
    const [coverImage, setCoverImage] = useState(user?.coverImage || '');
    const [savingProfile, setSavingProfile] = useState(false);

    // Business Fields (Clients)
    const [companyName, setCompanyName] = useState(user?.companyName || '');
    const [entityType, setEntityType] = useState(user?.entityType || 'Company');
    const [customEntityType, setCustomEntityType] = useState(user?.customEntityType || '');
    const [mobileNumber, setMobileNumber] = useState(user?.mobileNumber || '');
    const [aboutDetails, setAboutDetails] = useState(user?.aboutDetails || '');

    // Skills / Portfolio State
    const [portfolio, setPortfolio] = useState(null);
    const [skills, setSkills] = useState([]);
    const [newSkill, setNewSkill] = useState('');
    const [myPortfolioId, setMyPortfolioId] = useState(null);

    // Cropper State
    const [cropperSrc, setCropperSrc] = useState(null);
    const [cropperType, setCropperType] = useState(null); // 'avatar' or 'cover'

    const handleFileChange = (e, type) => {
        if (e.target.files && e.target.files.length > 0) {
            const file = e.target.files[0];
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.addEventListener('load', () => {
                setCropperSrc(reader.result);
                setCropperType(type);
            });
            // Reset input so the same file could be selected again if needed
            e.target.value = null;
        }
    };

    const handleCropComplete = (croppedBase64) => {
        if (cropperType === 'avatar') {
            setProfileImage(croppedBase64);
        } else if (cropperType === 'cover') {
            setCoverImage(croppedBase64);
        }
        setCropperSrc(null);
        setCropperType(null);
    };

    // Security State
    const [oldPassword, setOldPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [securityMsg, setSecurityMsg] = useState('');

    useEffect(() => {
        if (!user) {
            navigate('/login');
            return;
        }
        const fetchPortfolio = async () => {
            try {
                const portRes = await getPortfolioByUserId(user.id);
                if (portRes.data.length > 0) {
                    const port = portRes.data[0];
                    setPortfolio(port);
                    setMyPortfolioId(port.id); // Set portfolio ID if found
                    if (port.sections && port.sections.skills) {
                        setSkills(port.sections.skills);
                    }
                } else {
                    setMyPortfolioId(null); // No portfolio found
                }
            } catch (err) {
                console.error("Error fetching portfolio", err);
                setMyPortfolioId(null); // Ensure it's null on error
            }
        };
        fetchPortfolio();
    }, [user, navigate]);

    const handleSaveProfile = async (e) => {
        e.preventDefault();
        setSavingProfile(true);
        try {
            const data = { name, username, bio, profileImage, coverImage };
            await updateUser(user.id, data);

            // Re-sync local AuthContext so the TopNavBar profile image updates immediately
            await refreshUser();
            setSecurityMsg("Profile updated successfully!");
            setTimeout(() => navigate('/profile'), 1500);
        } catch (err) {
            setSecurityMsg("Failed to update profile.");
        }
        setSavingProfile(false);
    };

    const handleAddSkill = (skillToAdd = newSkill) => {
        const trimmed = skillToAdd.trim();
        if (trimmed && !skills.includes(trimmed)) {
            setSkills([...skills, trimmed]);
            setNewSkill('');
        }
    };

    const handleRemoveSkill = (skillToRemove) => {
        setSkills(skills.filter(s => s !== skillToRemove));
    };

    const handleSaveSkills = async () => {
        setSavingProfile(true);
        try {
            if (user.role?.toLowerCase() === 'client') {
                const data = {
                    companyName,
                    entityType,
                    customEntityType,
                    mobileNumber,
                    aboutDetails
                };
                await updateUser(user.id, data);
                await refreshUser();
                setSecurityMsg("About details updated successfully!");
                setTimeout(() => navigate('/profile'), 1500);
            } else if (portfolio) {
                // Keep the entire portfolio intact and just update sections.skills
                const updatedSections = { ...portfolio.sections, skills };
                await updatePortfolio(portfolio.id, { sections: updatedSections });
                setPortfolio({ ...portfolio, sections: updatedSections });
                setSecurityMsg("Skills updated successfully!");
                setTimeout(() => navigate('/profile'), 1500);
            } else {
                // Note: mock backend creation logic, may need valid IDs or just JSON structure
                const newPortfolio = {
                    userId: user.id,
                    theme: "theme-bg",
                    layout: "masonry",
                    sections: {
                        skills: skills,
                        featuredWork: []
                    }
                };
                const res = await createPortfolio(newPortfolio);
                setPortfolio(res.data);
                setMyPortfolioId(res.data.id); // Set the new portfolio ID
                setSecurityMsg("Skills updated successfully!");
                setTimeout(() => navigate('/profile'), 1500);
            }
        } catch (err) {
            setSecurityMsg(`Failed to update ${user.role?.toLowerCase() === 'client' ? 'About' : 'Skills'}.`);
        }
        setSavingProfile(false);
    };

    const handlePasswordChange = async (e) => {
        e.preventDefault();
        if (newPassword !== confirmPassword) {
            setSecurityMsg("New passwords do not match.");
            return;
        }
        try {
            const res = await getUserById(user.id);
            if (res.data.password !== oldPassword) {
                setSecurityMsg("Incorrect current password.");
                return;
            }
            await updateUser(user.id, { password: newPassword });
            setSecurityMsg("Password updated successfully!");
            setOldPassword('');
            setNewPassword('');
            setConfirmPassword('');
        } catch (err) {
            setSecurityMsg("Failed to update password.");
        }
    };

    const handleDeleteAccount = async () => {
        const confirmed = await confirmAction("Are you entirely sure you want to PERMANENTLY delete your account and all associated posts/likes/followers?");
        if (!confirmed) {
            return;
        }
        try {
            await deleteUser(user.id);
            toast.success("Account deleted successfully.");
            logout();
            navigate('/login');
        } catch (err) {
            console.error("Delete failed", err);
            toast.error("Failed to delete account.");
        }
    };

    const handleDeletePortfolio = async () => {
        if (!myPortfolioId) return;
        const confirmed = await confirmAction("Are you sure you want to delete your portfolio? This cannot be undone.");
        if (!confirmed) {
            return;
        }
        try {
            await deletePortfolio(myPortfolioId);
            setMyPortfolioId(null);
            setSecurityMsg("Portfolio deleted successfully.");
        } catch (err) {
            console.error("Portfolio delete failed", err);
            setSecurityMsg("Failed to delete portfolio.");
        }
    };

    return (
        <div className="min-h-screen bg-theme-bg text-theme-text font-inter transition-colors duration-300">
            <TopNavBar />
            <main className="max-w-[1000px] mx-auto px-4 pt-24 pb-12 flex flex-col md:flex-row gap-8 relative">
                <button
                    onClick={() => navigate(-1)}
                    className="absolute -top-16 left-4 md:left-0 group flex items-center gap-3 px-4 py-2 rounded-xl bg-theme-surface border border-theme-border text-theme-text hover:bg-theme-surface-hover hover:border-lavender hover:text-lavender transition-all duration-300 shadow-lg shadow-black/20 z-20"
                >
                    <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
                    <span className="font-bold tracking-wide uppercase text-xs">Back</span>
                </button>

                {/* Settings Nav Sidebar */}
                <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="w-full md:w-64 glass-effect rounded-2xl p-4 flex-shrink-0 h-fit">
                    <h2 className="text-xl font-bold font-poppins text-theme-text mb-6 px-4 flex items-center gap-2">
                        <SettingsIcon className="w-5 h-5 text-lavender" /> Settings
                    </h2>
                    <nav className="flex flex-col space-y-2">
                        {[
                            { id: 'Profile', icon: User },
                            { id: 'Skills', icon: Star, label: user?.role?.toLowerCase() === 'client' ? 'About' : 'Skills' },
                            { id: 'Security', icon: Shield },
                            { id: 'Appearance', icon: Moon },
                        ].map(tab => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-colors text-sm font-medium ${activeTab === tab.id ? 'bg-lavender/20 text-lavender font-bold border border-lavender/30' : 'text-theme-muted hover:text-theme-text hover:bg-theme-surface-hover border border-transparent'}`}
                            >
                                <tab.icon className="w-4 h-4" /> {tab.label || tab.id}
                            </button>
                        ))}
                    </nav>
                </motion.div>

                {/* Settings Content */}
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex-1 space-y-6">
                    {activeTab === 'Profile' && (
                        <div className="glass-effect rounded-2xl p-6 md:p-8">
                            <h3 className="text-2xl font-bold font-poppins text-theme-text mb-6">Profile Settings</h3>

                            {securityMsg && (
                                <div className={`p-4 rounded-lg mb-6 text-sm font-semibold ${securityMsg.includes('success') ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-500'}`}>
                                    {securityMsg}
                                </div>
                            )}

                            <div className="flex flex-col gap-6 mb-8 pb-8 border-b border-theme-border">
                                {/* Cover Photo Editor */}
                                <div>
                                    <label className="block text-xs font-semibold text-theme-muted uppercase tracking-widest mb-2">Cover Photo</label>
                                    <div className="relative group w-full h-32 md:h-48 bg-theme-surface rounded-xl overflow-hidden border-2 border-dashed border-theme-border flex items-center justify-center cursor-pointer hover:border-lavender transition-colors">
                                        {coverImage ? (
                                            <img src={coverImage} alt="Cover" className="w-full h-full object-cover opacity-80 group-hover:opacity-50 transition-opacity" />
                                        ) : (
                                            <span className="text-sm font-medium text-theme-muted group-hover:text-lavender transition-colors fade-in">Click to upload cover photo</span>
                                        )}
                                        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                            <Camera className="w-8 h-8 text-white drop-shadow-md" />
                                        </div>
                                        <input
                                            type="file"
                                            accept="image/*"
                                            className="absolute inset-0 opacity-0 cursor-pointer"
                                            onChange={(e) => handleFileChange(e, 'cover')}
                                            title="Upload Cover Photo"
                                        />
                                    </div>
                                    <p className="text-xs text-theme-muted mt-2 font-medium">Recommended: 16:9 Aspect Ratio (e.g., 1920x1080px)</p>
                                </div>

                                {/* Avatar Editor */}
                                <div>
                                    <label className="block text-xs font-semibold text-theme-muted uppercase tracking-widest mb-2">Avatar</label>
                                    <div className="flex items-center gap-6">
                                        <div className="relative group cursor-pointer">
                                            <div className="w-24 h-24 rounded-full border-2 border-theme-border bg-theme-surface overflow-hidden">
                                                <img src={profileImage || `https://ui-avatars.com/api/?name=${name || 'User'}&background=C8A2C8&color=fff&size=128`} alt="Profile" className="w-full h-full object-cover group-hover:opacity-50 transition-opacity" />
                                            </div>
                                            <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity rounded-full bg-black/40">
                                                <Camera className="w-6 h-6 text-white" />
                                            </div>
                                            <input
                                                type="file"
                                                accept="image/*"
                                                className="absolute inset-0 opacity-0 cursor-pointer rounded-full"
                                                onChange={(e) => handleFileChange(e, 'avatar')}
                                                title="Upload Avatar"
                                            />
                                        </div>
                                        <div>
                                            <button
                                                type="button"
                                                onClick={() => setProfileImage('')}
                                                className="bg-red-500/10 text-red-500 font-semibold py-2 px-4 rounded-lg hover:bg-red-500 hover:text-white transition-colors text-sm border border-red-500/30 mb-2"
                                            >
                                                Remove Avatar
                                            </button>
                                            <p className="text-xs text-theme-muted font-medium">JPG, PNG or GIF (max. 800x400px)</p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <form className="space-y-5" onSubmit={handleSaveProfile}>
                                <div>
                                    <label className="block text-xs font-semibold text-theme-muted uppercase tracking-widest mb-1">Username</label>
                                    <input type="text" value={username} onChange={e => setUsername(e.target.value)} className="w-full bg-theme-surface border border-theme-border rounded-lg py-3 px-4 text-sm text-theme-text focus:outline-none focus:border-lavender transition-colors" required />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-theme-muted uppercase tracking-widest mb-1">Full Name</label>
                                    <input type="text" value={name} onChange={e => setName(e.target.value)} className="w-full bg-theme-surface border border-theme-border rounded-lg py-3 px-4 text-sm text-theme-text focus:outline-none focus:border-lavender transition-colors" required />
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-theme-muted uppercase tracking-widest mb-1">Email Address</label>
                                    <input type="email" value={user?.email || ''} className="w-full bg-theme-surface border border-theme-border rounded-lg py-3 px-4 text-sm text-theme-muted cursor-not-allowed focus:outline-none" disabled />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-theme-muted uppercase tracking-widest mb-1">Bio</label>
                                    <textarea rows="4" value={bio} onChange={e => setBio(e.target.value)} className="w-full bg-theme-surface border border-theme-border rounded-lg py-3 px-4 text-sm text-theme-text focus:outline-none focus:border-lavender transition-colors resize-none"></textarea>
                                </div>
                                <div className="flex justify-end pt-4">
                                    <button type="submit" disabled={savingProfile} className="bg-lavender text-white font-bold py-3 px-8 rounded-lg hover:bg-lavender-dark transition-all transform hover:-translate-y-0.5 shadow-lg shadow-lavender/20 disabled:opacity-50">
                                        {savingProfile ? 'Saving...' : 'Save Changes'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    )}

                    {activeTab === 'Skills' && (
                        <div className="glass-effect rounded-2xl p-6 md:p-8">
                            <h3 className="text-2xl font-bold font-poppins text-theme-text mb-6">
                                {user?.role?.toLowerCase() === 'client' ? 'About Your Business' : 'Skills'}
                            </h3>

                            {securityMsg && (
                                <div className={`p-4 rounded-lg mb-6 text-sm font-semibold ${securityMsg.includes('success') ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-500'}`}>
                                    {securityMsg}
                                </div>
                            )}

                            {user?.role?.toLowerCase() === 'client' ? (
                                <div className="space-y-5">
                                    <div>
                                        <label className="block text-xs font-semibold text-theme-muted uppercase tracking-widest mb-1">Company / Studio / Channel Name</label>
                                        <input
                                            type="text"
                                            value={companyName}
                                            onChange={e => setCompanyName(e.target.value)}
                                            placeholder="e.g. Acme Studios"
                                            className="w-full bg-theme-surface border border-theme-border rounded-lg py-3 px-4 text-sm text-theme-text focus:outline-none focus:border-lavender transition-colors"
                                        />
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                        <div>
                                            <label className="block text-xs font-semibold text-theme-muted uppercase tracking-widest mb-1">Entity Type</label>
                                            <select
                                                value={entityType}
                                                onChange={e => setEntityType(e.target.value)}
                                                className="w-full bg-theme-surface border border-theme-border rounded-lg py-3 px-4 text-sm text-theme-text focus:outline-none focus:border-lavender transition-colors outline-none"
                                            >
                                                <option value="Company">Company</option>
                                                <option value="Studio">Studio</option>
                                                <option value="Youtuber">Youtuber</option>
                                                <option value="Custom">Custom</option>
                                            </select>
                                        </div>
                                        {entityType === 'Custom' && (
                                            <div>
                                                <label className="block text-xs font-semibold text-theme-muted uppercase tracking-widest mb-1">Custom Entity Type</label>
                                                <input
                                                    type="text"
                                                    value={customEntityType}
                                                    onChange={e => setCustomEntityType(e.target.value)}
                                                    placeholder="Specify type..."
                                                    className="w-full bg-theme-surface border border-theme-border rounded-lg py-3 px-4 text-sm text-theme-text focus:outline-none focus:border-lavender transition-colors"
                                                />
                                            </div>
                                        )}
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-theme-muted uppercase tracking-widest mb-1">Mobile Number</label>
                                        <input
                                            type="tel"
                                            value={mobileNumber}
                                            onChange={e => setMobileNumber(e.target.value)}
                                            placeholder="e.g. +1 234 567 890"
                                            className="w-full bg-theme-surface border border-theme-border rounded-lg py-3 px-4 text-sm text-theme-text focus:outline-none focus:border-lavender transition-colors"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-theme-muted uppercase tracking-widest mb-1">About / Details</label>
                                        <textarea
                                            rows="4"
                                            value={aboutDetails}
                                            onChange={e => setAboutDetails(e.target.value)}
                                            placeholder="Tell us more about your business or channel..."
                                            className="w-full bg-theme-surface border border-theme-border rounded-lg py-3 px-4 text-sm text-theme-text focus:outline-none focus:border-lavender transition-colors resize-none"
                                        ></textarea>
                                    </div>
                                </div>
                            ) : (
                                <div className="mb-8">
                                    <label className="block text-sm font-semibold text-theme-text mb-4">Your Skills</label>
                                    <div className="flex flex-wrap gap-2 mb-4 p-4 border border-theme-border rounded-xl bg-black/10 min-h-[80px] items-start">
                                        {skills.map(skill => (
                                            <span key={skill} className="bg-lavender/20 text-lavender px-3 py-1.5 rounded-lg text-sm font-semibold flex items-center gap-2 border border-lavender/30">
                                                {skill}
                                                <button type="button" onClick={() => handleRemoveSkill(skill)} className="hover:text-white transition-colors"><X className="w-3 h-3" /></button>
                                            </span>
                                        ))}
                                        {skills.length === 0 && <span className="text-sm text-theme-muted my-auto mx-auto">No skills added yet.</span>}
                                    </div>

                                    <div className="flex gap-2">
                                        <input
                                            type="text"
                                            value={newSkill}
                                            onChange={e => setNewSkill(e.target.value)}
                                            onKeyDown={e => e.key === 'Enter' && handleAddSkill()}
                                            placeholder="Add a custom skill..."
                                            className="flex-1 bg-theme-surface border border-theme-border rounded-lg py-2.5 px-4 text-sm text-theme-text focus:outline-none focus:border-lavender transition-colors"
                                        />
                                        <button onClick={() => handleAddSkill()} className="bg-theme-surface border border-theme-border text-theme-text hover:text-lavender hover:border-lavender px-4 py-2.5 rounded-lg transition-colors flex items-center justify-center">
                                            <Plus className="w-5 h-5" />
                                        </button>
                                    </div>
                                    <div className="mt-6">
                                        <p className="text-xs font-semibold text-theme-muted uppercase tracking-widest mb-3">Suggested Skills</p>
                                        <div className="flex flex-wrap gap-2">
                                            {['Video Editing', 'Copywriting', 'Graphic Design', 'Color Grading', 'Thumbnail Design', 'Motion Graphics', 'Content Strategy', 'SEO', 'Voice Over', 'Web Development'].filter(s => !skills.includes(s)).map(skill => (
                                                <button key={skill} onClick={() => { handleAddSkill(skill); }} className="bg-white/5 hover:bg-white/10 px-3 py-1.5 rounded-lg text-xs font-medium text-gray-300 border border-white/5 transition-colors">
                                                    + {skill}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            )}

                            <div className="flex justify-start pt-4 border-t border-theme-border">
                                <button onClick={handleSaveSkills} disabled={savingProfile} className="bg-lavender text-white font-bold py-3 px-6 rounded-lg hover:bg-lavender-dark transition-all transform hover:-translate-y-0.5 shadow-lg shadow-lavender/20 disabled:opacity-50">
                                    {savingProfile ? 'Saving...' : (user?.role?.toLowerCase() === 'client' ? 'Save About Details' : 'Save Skills')}
                                </button>
                            </div>
                        </div>
                    )}

                    {activeTab === 'Security' && (
                        <div className="glass-effect rounded-2xl p-6 md:p-8">
                            <h3 className="text-2xl font-bold font-poppins text-theme-text mb-6">Security Settings</h3>

                            {securityMsg && (
                                <div className={`p-4 rounded-lg mb-6 text-sm font-semibold ${securityMsg.includes('success') ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-500'}`}>
                                    {securityMsg}
                                </div>
                            )}

                            <form className="space-y-5" onSubmit={handlePasswordChange}>
                                <div>
                                    <label className="block text-xs font-semibold text-theme-muted uppercase tracking-widest mb-1">Current Password</label>
                                    <input type="password" value={oldPassword} onChange={e => setOldPassword(e.target.value)} placeholder="••••••••" className="w-full bg-theme-surface border border-theme-border rounded-lg py-3 px-4 text-sm text-theme-text focus:outline-none focus:border-lavender transition-colors" required />
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                    <div>
                                        <label className="block text-xs font-semibold text-theme-muted uppercase tracking-widest mb-1">New Password</label>
                                        <input type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)} placeholder="••••••••" className="w-full bg-theme-surface border border-theme-border rounded-lg py-3 px-4 text-sm text-theme-text focus:outline-none focus:border-lavender transition-colors" required />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-theme-muted uppercase tracking-widest mb-1">Confirm Password</label>
                                        <input type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} placeholder="••••••••" className="w-full bg-theme-surface border border-theme-border rounded-lg py-3 px-4 text-sm text-theme-text focus:outline-none focus:border-lavender transition-colors" required />
                                    </div>
                                </div>
                                <div className="flex justify-start pt-4 border-b border-theme-border pb-8 mb-8">
                                    <button type="submit" className="bg-lavender text-white font-bold py-3 px-6 rounded-lg hover:bg-lavender-dark transition-all transform hover:-translate-y-0.5 shadow-lg shadow-lavender/20">Update Password</button>
                                </div>
                            </form>

                            <div className="space-y-6">
                                <div>
                                    <h4 className="text-lg font-bold text-red-500 mb-2 flex items-center gap-2"><Trash2 className="w-5 h-5" /> Danger Zone</h4>
                                    <p className="text-sm text-theme-muted mb-4">Once you delete your account, there is no going back. Please be certain.</p>
                                    <div className="flex items-center gap-4">
                                        <button type="button" onClick={handleDeleteAccount} className="bg-red-500/10 text-red-500 border border-red-500/30 font-bold py-3 px-6 rounded-lg hover:bg-red-500 hover:text-white transition-colors">Delete Account</button>

                                        {myPortfolioId && (
                                            <button type="button" onClick={handleDeletePortfolio} className="bg-orange-500/10 text-orange-500 border border-orange-500/30 font-bold py-3 px-6 rounded-lg hover:bg-orange-500 hover:text-white transition-colors">Delete Portfolio</button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'Appearance' && (
                        <div className="glass-effect rounded-2xl p-6 md:p-8">
                            <h3 className="text-2xl font-bold font-poppins text-theme-text mb-6">Appearance</h3>

                            <div className="space-y-6">
                                <div>
                                    <label className="block text-sm font-semibold text-theme-text mb-4">Theme Preference</label>
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                        {[
                                            { id: 'light', icon: Sun, label: 'Light Mode', desc: 'Clean, bright aesthetic' },
                                            { id: 'dark', icon: Moon, label: 'Dark Mode', desc: 'Easy on the eyes' },
                                            { id: 'midnight', icon: Monitor, label: 'Midnight', desc: 'Deep purple aesthetic' },
                                        ].map(t => (
                                            <button
                                                key={t.id}
                                                onClick={() => setTheme(t.id)}
                                                className={`flex flex-col items-center text-center p-6 border-2 rounded-2xl transition-all ${theme === t.id ? 'border-lavender bg-lavender/10 shadow-[0_0_15px_rgba(200,162,200,0.2)]' : 'border-theme-border bg-theme-surface hover:border-lavender/50 hover:bg-theme-surface-hover'}`}
                                            >
                                                <div className={`p-3 rounded-full mb-3 ${theme === t.id ? 'bg-lavender text-white shadow-lg shadow-lavender/30' : 'bg-theme-surface-hover text-theme-muted'}`}>
                                                    <t.icon className="w-6 h-6" />
                                                </div>
                                                <span className={`font-bold ${theme === t.id ? 'text-theme-text' : 'text-theme-muted'}`}>{t.label}</span>
                                                <span className="text-xs text-theme-muted mt-1">{t.desc}</span>
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </motion.div>
            </main>

            {cropperSrc && (
                <ImageCropperModal
                    imageSrc={cropperSrc}
                    aspect={cropperType === 'avatar' ? 1 : 16 / 9}
                    onCropComplete={handleCropComplete}
                    onCancel={() => {
                        setCropperSrc(null);
                        setCropperType(null);
                    }}
                />
            )}
        </div>
    );
}
