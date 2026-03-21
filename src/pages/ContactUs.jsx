import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Send, HelpCircle, AlertTriangle, MessageSquare, Loader2, MapPin, Phone, Mail as MailIcon } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { createContactMessage, createNotification, getUsers } from '../services/api';
import toast from 'react-hot-toast';
import TopNavBar from '../components/TopNavBar';
import { pageTransitionVariants } from '../utils/animations';

export default function ContactUs() {
    const { user } = useAuth();
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        subject: '',
        category: 'Query', // 'Query', 'Feedback', 'Report'
        message: ''
    });

    useEffect(() => {
        if (user) {
            setFormData(prev => ({
                ...prev,
                name: user.name || `${user.firstName || ''} ${user.lastName || ''}`.trim() || '',
                email: user.email || ''
            }));
        }
    }, [user]);

    const categoryIcons = {
        'Query': <HelpCircle className="w-5 h-5 text-blue-400" />,
        'Feedback': <MessageSquare className="w-5 h-5 text-green-400" />,
        'Report': <AlertTriangle className="w-5 h-5 text-red-400" />
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.subject.trim() || !formData.message.trim()) {
            toast.error("Please fill in all fields.");
            return;
        }

        setLoading(true);
        try {
            // 1. Create the contact message
            await createContactMessage({
                userId: user?.id || null,
                userName: user?.name || formData.name,
                userRole: user?.role || 'Guest',
                ...formData
            });

            // 2. Fetch all admins to notify them
            const usersRes = await getUsers();
            const admins = usersRes.data.filter(u => u.roles?.includes('ADMIN') || u.role === 'ADMIN');

            // 3. Send notification to all admins
            for (const admin of admins) {
                await createNotification({
                    userId: admin.id,
                    type: 'message',
                    title: `New ${formData.category} from ${user?.name || formData.name}`,
                    message: formData.subject,
                    actionLink: `/admin/dashboard`, // They will check their contact us tab
                    notificationType: 'contact_message'
                });
            }

            toast.success("Message sent successfully! We'll get back to you soon.");
            setFormData({ subject: '', category: 'Query', message: '' });
        } catch (error) {
            console.error("Error sending contact message:", error);
            toast.error("Failed to send message. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-theme-bg text-theme-text font-inter transition-colors duration-300">
            <TopNavBar />
            
            <motion.main 
                variants={pageTransitionVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                className="max-w-6xl mx-auto px-4 pt-28 pb-12"
            >
                <div className="text-center mb-12">
                    <h1 className="text-4xl md:text-5xl font-black mb-4 font-poppins text-white">Contact Us</h1>
                    <p className="text-theme-muted text-lg">Have a question, feedback, or need to report an issue? We're here to help.</p>
                </div>

                <div className="glass-effect rounded-3xl overflow-hidden border border-white/10 shadow-2xl">
                    <div className="grid grid-cols-1 lg:grid-cols-5">
                        
                        {/* Left Column: Company Info */}
                        <div className="lg:col-span-2 bg-lavender/5 p-10 relative overflow-hidden flex flex-col justify-between">
                            {/* Decorative blur */}
                            <div className="absolute -top-32 -left-32 w-64 h-64 bg-lavender/20 rounded-full blur-[80px] pointer-events-none"></div>
                            
                            <div className="relative z-10">
                                <h3 className="text-2xl font-bold font-poppins text-white mb-8">Editor's Choice</h3>
                                <div className="space-y-8">
                                    <div className="flex items-start gap-4">
                                        <div className="p-3 bg-white/5 rounded-xl border border-white/10 text-lavender">
                                            <MapPin className="w-6 h-6" />
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-gray-200 mb-1">Our Location</h4>
                                            <p className="text-theme-muted leading-relaxed">
                                                Tech Park, Phase 1<br />
                                                Bangalore, Karnataka<br />
                                                India - 560001
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-4">
                                        <div className="p-3 bg-white/5 rounded-xl border border-white/10 text-lavender">
                                            <MailIcon className="w-6 h-6" />
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-gray-200 mb-1">Email Us</h4>
                                            <p className="text-theme-muted">parthvora2307@gmail.com</p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-4">
                                        <div className="p-3 bg-white/5 rounded-xl border border-white/10 text-lavender">
                                            <Phone className="w-6 h-6" />
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-gray-200 mb-1">Toll-Free</h4>
                                            <p className="text-theme-muted">+1 800 123 4567</p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="relative z-10 mt-12 pt-8 border-t border-white/5">
                                <p className="text-sm text-theme-muted">
                                    Our support team typically responds within 24-48 hours during business days.
                                </p>
                            </div>
                        </div>

                        {/* Right Column: Contact Form */}
                        <div className="lg:col-span-3 p-10 relative">
                            {/* Decorative Background Glow */}
                            <div className="absolute -bottom-32 -right-32 w-64 h-64 bg-blue-500/10 rounded-full blur-[80px] pointer-events-none"></div>

                            <form onSubmit={handleSubmit} className="space-y-6 relative z-10">
                                {/* Category Selection */}
                                <div>
                                    <label className="block text-sm font-bold text-gray-300 mb-3 uppercase tracking-wider">How can we help?</label>
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                        {Object.keys(categoryIcons).map((cat) => (
                                            <button
                                                key={cat}
                                                type="button"
                                                onClick={() => setFormData({ ...formData, category: cat })}
                                                className={`flex flex-col items-center justify-center p-4 rounded-2xl border-2 transition-all ${
                                                    formData.category === cat 
                                                    ? 'border-lavender bg-lavender/10 shadow-[0_0_15px_rgba(200,162,200,0.2)]' 
                                                    : 'border-white/5 bg-white/5 hover:border-white/20 hover:bg-white/10 text-gray-400'
                                                }`}
                                            >
                                                <div className="mb-2">{categoryIcons[cat]}</div>
                                                <span className={`font-bold text-sm ${formData.category === cat ? 'text-white' : ''}`}>{cat}</span>
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {/* Full Name */}
                                    <div>
                                        <label className="block text-sm font-bold text-gray-300 mb-2">Full Name</label>
                                        <input 
                                            type="text"
                                            required
                                            value={formData.name}
                                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                            placeholder="Your full name"
                                            className="w-full bg-black/40 border border-white/10 rounded-xl px-5 py-3.5 text-white placeholder-gray-500 focus:outline-none focus:border-lavender focus:ring-1 focus:ring-lavender transition-all"
                                        />
                                    </div>

                                    {/* Email */}
                                    <div>
                                        <label className="block text-sm font-bold text-gray-300 mb-2">Email Address</label>
                                        <input 
                                            type="email"
                                            required
                                            value={formData.email}
                                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                            placeholder="Your email address"
                                            className="w-full bg-black/40 border border-white/10 rounded-xl px-5 py-3.5 text-white placeholder-gray-500 focus:outline-none focus:border-lavender focus:ring-1 focus:ring-lavender transition-all"
                                        />
                                    </div>
                                </div>

                                {/* Subject */}
                                <div>
                                    <label className="block text-sm font-bold text-gray-300 mb-2">Subject</label>
                                    <input 
                                        type="text"
                                        required
                                        value={formData.subject}
                                        onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                                        placeholder="Briefly describe your reason for contacting us"
                                        className="w-full bg-black/40 border border-white/10 rounded-xl px-5 py-3.5 text-white placeholder-gray-500 focus:outline-none focus:border-lavender focus:ring-1 focus:ring-lavender transition-all"
                                    />
                                </div>

                                {/* Message */}
                                <div>
                                    <label className="block text-sm font-bold text-gray-300 mb-2">Details</label>
                                    <textarea 
                                        required
                                        value={formData.message}
                                        onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                                        placeholder="Please provide as much information as possible..."
                                        className="w-full bg-black/40 border border-white/10 rounded-xl px-5 py-3.5 text-white placeholder-gray-500 focus:outline-none focus:border-lavender focus:ring-1 focus:ring-lavender transition-all h-40 resize-y"
                                    />
                                </div>

                                {/* Submit Button */}
                                <div className="pt-4">
                                    <button 
                                        type="submit"
                                        disabled={loading}
                                        className="w-full bg-lavender hover:bg-lavender-dark text-white font-bold py-4 rounded-xl shadow-lg shadow-lavender/25 transition-all flex items-center justify-center gap-2 group disabled:opacity-70 disabled:cursor-not-allowed text-lg"
                                    >
                                        {loading ? (
                                            <Loader2 className="w-6 h-6 animate-spin" />
                                        ) : (
                                            <>
                                                Send Message
                                                <Send className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                                            </>
                                        )}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </motion.main>
        </div>
    );
}
