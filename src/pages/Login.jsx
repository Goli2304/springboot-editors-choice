import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Eye, EyeOff, User, Lock } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { forgotPassword, resetPassword } from '../services/api';

export default function Login() {
    const [identifier, setIdentifier] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');

    const [view, setView] = useState('login'); // 'login', 'forgot_email', 'reset_otp'
    const [resetEmail, setResetEmail] = useState('');
    const [resetOtp, setResetOtp] = useState('');
    const [newPassword, setNewPassword] = useState('');

    const { login, user } = useAuth();
    const navigate = useNavigate();

    // Redirect already authenticated users to dashboard
    useEffect(() => {
        if (user) {
            navigate('/dashboard', { replace: true });
        }
    }, [user, navigate]);

    const handleLogin = async (e) => {
        e.preventDefault();
        setErrorMsg('');

        if (identifier.trim().length < 3) {
            setErrorMsg('Username or email must be at least 3 characters.');
            return;
        }

        if (password.length < 6) {
            setErrorMsg('Password must be at least 6 characters.');
            return;
        }

        // Simulate login API call defined in AuthContext
        const res = await login({ identifier, password });

        if (res.success) {
            navigate('/dashboard', { replace: true });
        } else {
            setErrorMsg(res.message);
        }
    };

    const handleForgotPassword = async (e) => {
        e.preventDefault();
        setErrorMsg('');

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(resetEmail)) {
            setErrorMsg('Please enter a valid email address.');
            return;
        }

        try {
            await forgotPassword(resetEmail);
            toast.success('Reset code sent to your email!');
            setView('reset_otp');
        } catch (err) {
            setErrorMsg(err.response?.data?.message || 'Failed to send reset code.');
        }
    };

    const handleResetPassword = async (e) => {
        e.preventDefault();
        setErrorMsg('');

        if (!/^\d{6}$/.test(resetOtp.trim())) {
            setErrorMsg('OTP must be exactly 6 digits.');
            return;
        }

        if (newPassword.length < 6) {
            setErrorMsg('New password must be at least 6 characters long.');
            return;
        }

        try {
            await resetPassword({ email: resetEmail, otp: resetOtp, newPassword });
            toast.success('Password reset successfully! You can now sign in.');
            setView('login');
            setResetOtp('');
            setNewPassword('');
        } catch (err) {
            setErrorMsg(err.response?.data?.message || 'Failed to reset password.');
        }
    };

    return (
        <div className="min-h-screen relative flex items-center justify-center p-4 overflow-hidden">
            {/* Background Image & Overlay */}
            <div
                className="fixed inset-0 z-0 bg-cover bg-center bg-no-repeat"
                style={{ backgroundImage: "url('https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?q=80&w=2070&auto=format&fit=crop')" }}
            />
            <div className="fixed inset-0 z-0 bg-black/65 backdrop-blur-[2px]" />

            {/* Floating Elements */}
            <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
                <div className="absolute top-[-10%] left-[-10%] w-[40vw] h-[40vw] rounded-full bg-lavender/20 blur-[100px] animate-pulse"></div>
                <div className="absolute bottom-[-10%] right-[-10%] w-[50vw] h-[50vw] rounded-full bg-lavender-light/10 blur-[120px] animate-pulse" style={{ animationDelay: '2s' }}></div>
            </div>

            <div className="relative z-10 w-full max-w-[420px] rounded-[14px] p-8 glass-effect fade-in-up">
                <div className="text-center mb-8">
                    <h1 className="text-4xl font-bold mb-2 tracking-tight text-white font-poppins">Editor's Choice</h1>
                    <p className="text-gray-300 text-sm font-light font-inter">
                        {view === 'login' && "Sign in to continue"}
                        {view === 'forgot_email' && "Reset your password"}
                        {view === 'reset_otp' && "Enter verification code"}
                    </p>
                </div>

                {errorMsg && (
                    <div className="bg-red-500/10 border border-red-500/50 text-red-200 p-3 rounded-md text-sm mb-4 text-center">
                        {errorMsg}
                    </div>
                )}

                {view === 'login' && (
                <>
                <form onSubmit={handleLogin} className="flex flex-col gap-4">
                    <div className="relative">
                        <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
                        <input
                            type="text"
                            placeholder="Email or Username"
                            value={identifier}
                            onChange={(e) => setIdentifier(e.target.value)}
                            required
                            className="w-full bg-white/5 border border-white/10 rounded-lg py-3 px-4 pl-11 text-white placeholder-gray-400 focus:outline-none focus:border-lavender focus:ring-2 focus:ring-lavender/20 transition-all font-inter text-sm"
                        />
                    </div>

                    <div className="relative">
                        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
                        <input
                            type={showPassword ? 'text' : 'password'}
                            placeholder="Password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            className="w-full bg-white/5 border border-white/10 rounded-lg py-3 px-4 pl-11 pr-11 text-white placeholder-gray-400 focus:outline-none focus:border-lavender focus:ring-2 focus:ring-lavender/20 transition-all font-inter text-sm"
                        />
                        <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition-colors"
                        >
                            {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                        </button>
                    </div>

                    <div className="flex justify-end mt-[-8px]">
                        <button type="button" onClick={() => { setView('forgot_email'); setErrorMsg(''); }} className="text-xs text-lavender hover:text-lavender-light transition-colors hover:underline">Forgot Password?</button>
                    </div>

                    <button
                        type="submit"
                        className="w-full bg-lavender text-white font-semibold py-3 rounded-lg hover:bg-lavender-dark transition-all transform hover:-translate-y-0.5 shadow-lg shadow-lavender/20 font-poppins mt-2"
                    >
                        Sign In
                    </button>
                </form>

                <div className="mt-4 flex items-center gap-3">
                    <div className="flex-1 h-[1px] bg-white/10"></div>
                    <span className="text-[10px] text-gray-500 uppercase font-bold">OR</span>
                    <div className="flex-1 h-[1px] bg-white/10"></div>
                </div>

                <div className="mt-4">
                    <GoogleLoginButton />
                </div>

                <div className="mt-6">
                    <button
                        type="button"
                        onClick={() => navigate('/signup')}
                        className="w-full bg-transparent border border-white/80 text-white font-medium py-3 rounded-lg hover:bg-white/5 transition-all font-inter text-sm"
                    >
                        Join Now
                    </button>
                </div>
                </>
                )}

                {view === 'forgot_email' && (
                    <form onSubmit={handleForgotPassword} className="flex flex-col gap-4">
                        <div className="relative">
                            <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
                            <input
                                type="email"
                                placeholder="Enter your email address"
                                value={resetEmail}
                                onChange={(e) => setResetEmail(e.target.value)}
                                required
                                className="w-full bg-white/5 border border-white/10 rounded-lg py-3 px-4 pl-11 text-white placeholder-gray-400 focus:outline-none focus:border-lavender focus:ring-2 focus:ring-lavender/20 transition-all font-inter text-sm"
                            />
                        </div>
                        <button type="submit" className="w-full bg-lavender text-white font-semibold py-3 rounded-lg hover:bg-lavender-dark transition-all shadow-lg font-poppins mt-2">
                            Send Reset Code
                        </button>
                        <button type="button" onClick={() => { setView('login'); setErrorMsg(''); }} className="text-sm text-gray-400 hover:text-white transition-colors mt-2">
                            Back to Sign In
                        </button>
                    </form>
                )}

                {view === 'reset_otp' && (
                    <form onSubmit={handleResetPassword} className="flex flex-col gap-4">
                        <input
                            type="text"
                            placeholder="6-Digit OTP Code"
                            value={resetOtp}
                            onChange={(e) => setResetOtp(e.target.value)}
                            required
                            className="w-full bg-white/5 border border-white/10 rounded-lg py-3 px-4 text-white placeholder-gray-400 focus:outline-none focus:border-lavender focus:ring-2 focus:ring-lavender/20 transition-all font-inter text-sm tracking-widest text-center mx-auto max-w-[200px]"
                        />
                        <div className="relative">
                            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
                            <input
                                type={showPassword ? 'text' : 'password'}
                                placeholder="New Password"
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                required
                                className="w-full bg-white/5 border border-white/10 rounded-lg py-3 px-4 pl-11 pr-11 text-white placeholder-gray-400 focus:outline-none focus:border-lavender focus:ring-2 focus:ring-lavender/20 transition-all font-inter text-sm"
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition-colors"
                            >
                                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                            </button>
                        </div>
                        <button type="submit" className="w-full bg-lavender text-white font-semibold py-3 rounded-lg hover:bg-lavender-dark transition-all shadow-lg font-poppins mt-2">
                            Reset Password
                        </button>
                        <button type="button" onClick={() => { setView('login'); setErrorMsg(''); }} className="text-sm text-gray-400 hover:text-white transition-colors mt-2">
                            Back to Sign In
                        </button>
                    </form>
                )}
            </div>
        </div>
    );
}

function GoogleLoginButton() {
    const { googleLogin } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        if (window.google) {
            window.google.accounts.id.initialize({
                client_id: "895880269266-mkabmuldknqk1bh5u069dj2ig2m3a8ic.apps.googleusercontent.com",
                callback: async (response) => {
                    const res = await googleLogin(response);
                    if (res.success) {
                        toast.success('Signed in successfully!');
                        navigate('/dashboard');
                    } else {
                        toast.error(res.message);
                    }
                }
            });
            window.google.accounts.id.renderButton(
                document.getElementById("googleSignInDiv"),
                {
                    theme: "outline",
                    size: "large",
                    width: document.getElementById("googleSignInDiv")?.offsetWidth || 356, // Dynamically match width or fallback
                    text: "continue_with",
                    shape: "rectangular",
                    logo_alignment: "left"
                }
            );
        }
    }, [googleLogin, navigate]);

    return <div id="googleSignInDiv" className="w-full h-[46px] flex justify-center"></div>;
}
