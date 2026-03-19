import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { ShieldAlert, Loader2, Eye, EyeOff } from 'lucide-react';
import { useEffect } from 'react';
import { toast } from 'react-hot-toast';

const AdminLogin = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { login, user } = useAuth();
    const navigate = useNavigate();

    // Redirect already authenticated users to dashboard
    useEffect(() => {
        if (user?.role === 'ADMIN') {
            navigate('/admin/dashboard', { replace: true });
        } else if (user) {
            navigate('/dashboard', { replace: true }); // Avoid redirecting normal users to admin dashboard
        }
    }, [user, navigate]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const res = await login({ email, password });
            if (res.success) {
                navigate('/admin/dashboard', { replace: true });
            } else {
                setError(res.message || 'Invalid admin credentials');
            }
        } catch (err) {
            setError('An error occurred during login');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-theme-bg text-theme-text font-inter flex items-center justify-center p-4 transition-colors duration-300">
            <div className="glass-effect p-8 rounded-3xl shadow-[0_15px_40px_-15px_rgba(200,162,200,0.2)] w-full max-w-md border border-white/10 relative overflow-hidden">

                {/* Decorative background embellishments */}
                <div className="absolute top-0 right-0 w-32 h-32 bg-lavender/20 rounded-bl-full -z-10 blur-xl" />
                <div className="absolute bottom-0 left-0 w-24 h-24 bg-lavender-dark/20 rounded-tr-full -z-10 blur-xl" />

                <div className="flex flex-col items-center mb-8">
                    <div className="bg-white/5 border border-white/10 p-4 rounded-full mb-4 shadow-lg">
                        <ShieldAlert className="w-10 h-10 text-lavender" />
                    </div>
                    <h1 className="text-3xl font-bold font-poppins text-white tracking-tight">
                        Admin Portal
                    </h1>
                    <p className="text-gray-400 mt-2 text-center text-sm font-medium">
                        Secure access for Editor's Choice administrators
                    </p>
                </div>

                {error && (
                    <div className="bg-red-500/10 border border-red-500/30 text-red-400 px-4 py-3 rounded-xl mb-6 text-sm flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-red-400" />
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                        <label className="block text-xs uppercase tracking-widest font-semibold text-gray-400 mb-2">
                            Admin Email
                        </label>
                        <input
                            type="email"
                            required
                            className="w-full bg-black/40 border border-white/10 rounded-xl py-3 px-4 text-sm text-white focus:outline-none focus:border-lavender transition-colors placeholder-gray-600"
                            placeholder="admin@editor.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                    </div>
                    <div>
                        <div className="flex items-center justify-between mb-2">
                            <label className="block text-xs uppercase tracking-widest font-semibold text-gray-400">
                                Password
                            </label>
                            <button
                                type="button"
                                className="text-xs text-lavender hover:text-lavender-light transition-colors font-medium"
                                onClick={() => toast.success("Password reset workflow involves contacting super-admin.")}
                            >
                                Forgot Password?
                            </button>
                        </div>
                        <div className="relative">
                            <input
                                type={showPassword ? "text" : "password"}
                                required
                                className="w-full bg-black/40 border border-white/10 rounded-xl py-3 pl-4 pr-12 text-sm text-white focus:outline-none focus:border-lavender transition-colors placeholder-gray-600"
                                placeholder="••••••••"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />
                            <button
                                type="button"
                                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors"
                                onClick={() => setShowPassword(!showPassword)}
                            >
                                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </button>
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-3 mt-4 bg-lavender hover:bg-lavender-dark text-white rounded-xl font-bold transition-colors flex items-center justify-center gap-2 shadow-lg shadow-lavender/20"
                    >
                        {loading ? (
                            <>
                                <Loader2 className="w-5 h-5 animate-spin" />
                                Authenticating...
                            </>
                        ) : (
                            'Access Dashboard'
                        )}
                    </button>
                </form>

            </div>
        </div>
    );
};

export default AdminLogin;
