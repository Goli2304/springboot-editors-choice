import { useAuth } from '../context/AuthContext';
import { getNotifications } from '../services/api';
import { Search, MessageSquare, Bell, User, Settings, LogOut, ChevronDown, Repeat, HelpCircle } from 'lucide-react';
import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { navbarSlideDown, dropdownVariants } from '../utils/animations';
import RoleToggle from './RoleToggle';

export default function TopNavBar() {
    const { user, activeRole, switchRole, logout } = useAuth();
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [unreadNotifications, setUnreadNotifications] = useState(false);
    const navigate = useNavigate();
    const location = useLocation();

    useEffect(() => {
        const checkNotifications = async () => {
            if (!user) return;
            try {
                const res = await getNotifications(user.id);
                const hasUnread = res.data.some(n => n.read === false);
                setUnreadNotifications(hasUnread);
            } catch (err) {
                console.error("Failed to check notifications", err);
            }
        };

        checkNotifications();
        const interval = setInterval(checkNotifications, 10000);
        return () => clearInterval(interval);
    }, [user]);

    const hasDualRoles = user?.roles && user.roles.includes('CLIENT') && user.roles.includes('CREATOR');

    const path = location.pathname.toLowerCase();
    let activeTab = null;
    if (path.includes('/admin')) activeTab = 'Admin Panel';
    else if (path.includes('/dashboard')) activeTab = 'Home';
    else if (path.includes('/portfolios')) activeTab = 'Portfolios';
    else if (path.includes('/creators')) activeTab = 'Creators';
    else if (path.includes('/gigs')) activeTab = 'Gigs';
    else if (path.includes('/masterclasses')) activeTab = 'Masterclasses';
    else if (path.includes('/challenges')) activeTab = 'Challenges';
    else if (path === '/' || path === '') activeTab = 'Home';

    const handleNavClick = (item) => {
        if (item === 'Admin Panel') {
            navigate('/admin/dashboard');
        } else if (item === 'Home') {
            navigate('/dashboard');
        } else if (item === 'Portfolios') {
            navigate('/portfolios');
        } else if (item === 'Creators') {
            navigate('/creators');
        } else if (item === 'Messages') {
            navigate('/messages');
        } else {
            navigate('/' + item.toLowerCase());
        }
    };

    const navItems = ['Home', 'Portfolios', 'Creators', 'Gigs', 'Masterclasses', 'Challenges'];

    return (
        <motion.nav
            variants={navbarSlideDown}
            initial="initial"
            animate="animate"
            className="fixed top-0 w-full z-50 glass-effect border-b border-theme-border px-4 md:px-8 h-16 flex items-center justify-between"
        >

            {/* Left: Logo */}
            <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-lavender to-lavender-dark flex items-center justify-center font-bold text-white text-sm">
                    EC
                </div>
                <span className="font-poppins font-bold text-lg hidden md:block tracking-tight text-theme-text">Editor's Choice</span>
            </div>

            {/* Center: Navigation Tabs */}
            <div className="hidden lg:flex items-center space-x-1 h-full">
                {navItems.map((item) => (
                    <motion.button
                        key={item}
                        onClick={() => handleNavClick(item)}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className={`relative px-4 h-full flex items-center justify-center font-medium text-sm transition-colors duration-200 ${activeTab === item ? 'text-theme-text' : 'text-theme-muted hover:text-theme-text'
                            }`}
                    >
                        {item}
                        {activeTab === item && (
                            <motion.div
                                layoutId="navIndicator"
                                className="absolute bottom-0 left-0 w-full h-[3px] bg-lavender rounded-t-md"
                                transition={{ type: "spring", stiffness: 300, damping: 30 }}
                            />
                        )}
                    </motion.button>
                ))}
            </div>

            {/* Right: Search & Profile */}
            <div className="flex items-center gap-4">

                {/* Search Bar */}
                <div className="hidden md:flex relative group">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-theme-muted group-focus-within:text-lavender transition-colors" />
                    <input
                        type="text"
                        placeholder="Search creators, gigs..."
                        className="bg-theme-surface border border-theme-border rounded-full py-1.5 pl-9 pr-4 text-sm text-theme-text placeholder-theme-muted focus:outline-none focus:border-lavender focus:bg-theme-surface-hover transition-all w-64"
                    />
                </div>

                <RoleToggle />

                {/* Icons */}
                <button className="text-theme-muted hover:text-theme-text transition-colors relative" onClick={() => navigate('/messages')}>
                    <MessageSquare className="w-5 h-5" />
                </button>
                <button className="text-theme-muted hover:text-theme-text transition-colors relative" onClick={() => {
                    setUnreadNotifications(false);
                    navigate('/notifications');
                }}>
                    <Bell className="w-5 h-5" />
                    {unreadNotifications && (
                        <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-theme-bg"></span>
                    )}
                </button>

                {/* Profile Dropdown */}
                <div className="relative">
                    <button
                        onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                        className="flex items-center gap-2 ml-2 hover:bg-theme-surface-hover px-2 py-1.5 rounded-lg transition-colors border border-transparent hover:border-theme-border"
                    >
                        <div className="w-8 h-8 rounded-full bg-theme-surface border border-theme-border flex items-center justify-center overflow-hidden transition-colors">
                            <img src={user?.profileImage || `https://ui-avatars.com/api/?name=${user?.name || 'User'}&background=C8A2C8&color=fff`} alt="Profile" className="w-full h-full object-cover" />
                        </div>
                        <ChevronDown className="w-4 h-4 text-gray-400" />
                    </button>

                    <AnimatePresence>
                        {isDropdownOpen && (
                            <motion.div
                                variants={dropdownVariants}
                                initial="initial"
                                animate="animate"
                                exit="exit"
                                className="absolute right-0 mt-2 w-56 rounded-xl bg-theme-surface border border-theme-border shadow-[0_10px_40px_rgba(0,0,0,0.5)] py-2 z-50 origin-top-right backdrop-blur-xl"
                            >
                                <div className="px-4 py-3 border-b border-theme-border">
                                    <p className="text-sm font-medium text-theme-text truncate">{user?.name || 'User Name'}</p>
                                    <p className="text-xs text-lavender">{user?.role || 'CREATOR'}</p>
                                </div>

                                <div className="py-2">
                                    {user?.role !== 'ADMIN' && (
                                        <>
                                            <Link to="/profile" className="flex items-center px-4 py-2 text-sm text-theme-muted hover:bg-theme-surface-hover hover:text-theme-text transition-colors">
                                                <User className="w-4 h-4 mr-3" /> View Profile
                                            </Link>
                                            <Link to="/settings" className="flex items-center px-4 py-2 text-sm text-theme-muted hover:bg-theme-surface-hover hover:text-theme-text transition-colors">
                                                <Settings className="w-4 h-4 mr-3" /> Settings
                                            </Link>
                                            <Link to="/contact-us" className="flex items-center px-4 py-2 text-sm text-theme-muted hover:bg-theme-surface-hover hover:text-theme-text transition-colors">
                                                <HelpCircle className="w-4 h-4 mr-3" /> Contact Us
                                            </Link>
                                            {hasDualRoles && (
                                                <button
                                                    onClick={() => switchRole(activeRole === 'CREATOR' ? 'CLIENT' : 'CREATOR')}
                                                    className="w-full flex items-center px-4 py-2 text-sm text-theme-muted hover:bg-theme-surface-hover hover:text-theme-text transition-colors text-left"
                                                >
                                                    <Repeat className="w-4 h-4 mr-3" /> Switch to {activeRole === 'CREATOR' ? 'Client' : 'Creator'}
                                                </button>
                                            )}
                                        </>
                                    )}
                                    {user?.role === 'ADMIN' && (
                                        <Link to="/admin/dashboard" className="flex items-center px-4 py-2 text-sm text-theme-muted hover:bg-theme-surface-hover hover:text-theme-text transition-colors">
                                            <Settings className="w-4 h-4 mr-3" /> Admin Dashboard
                                        </Link>
                                    )}
                                </div>

                                <div className="border-t border-theme-border pt-2 pb-1">
                                    <button
                                        onClick={logout}
                                        className="w-full flex items-center px-4 py-2 text-sm text-red-400 hover:bg-red-500/10 transition-colors text-left"
                                    >
                                        <LogOut className="w-4 h-4 mr-3" /> Logout
                                    </button>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

            </div>
        </motion.nav>
    );
}
