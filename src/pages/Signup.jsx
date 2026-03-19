import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Eye, EyeOff, Mail, Lock, User, Phone, Loader2 } from 'lucide-react';
import { createUser, logActivity } from '../services/api';
import { toast } from 'react-hot-toast';

export default function Signup() {
    const [username, setUsername] = useState('');
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState('creator');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');

    const navigate = useNavigate();
    const { user } = useAuth(); // Need useAuth to check if already logged in

    // Redirect already authenticated users to dashboard
    useEffect(() => {
        if (user) {
            navigate('/dashboard', { replace: true });
        }
    }, [user, navigate]);

    const handleSignup = async (e) => {
        e.preventDefault();
        setLoading(true);
        setErrorMsg('');

        try {
            const userData = {
                username,
                firstName,
                lastName,
                name: `${firstName} ${lastName}`.trim(),
                email,
                phone,
                password,
                role: role.toUpperCase(),
                profileImage: '',
                bio: '',
                followersCount: 0,
                followingCount: 0,
                isEnabled: true,
                createdAt: new Date().toISOString()
            };

            const response = await fetch('http://localhost:8080/api/auth/signup', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(userData)
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Failed to create account.');
            }

            // Log the activity
            try {
                await logActivity("new-user-" + userData.username, 'REGISTER', 'USER_ACCOUNT');
            } catch { }

            toast.success('Account created successfully! Please login.');
            navigate('/login', { replace: true });
        } catch (err) {
            console.error('Signup error:', err);
            setErrorMsg(err.message || 'Failed to create account. Please try again.');
        } finally {
            setLoading(false);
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
                    <p className="text-gray-300 text-sm font-light font-inter">Apply to Join as a Creator or Client</p>
                </div>

                {errorMsg && (
                    <div className="bg-red-500/10 border border-red-500/50 text-red-200 p-3 rounded-md text-sm mb-4 text-center">
                        {errorMsg}
                    </div>
                )}

                <form onSubmit={handleSignup} className="flex flex-col gap-4">
                    <div className="flex gap-3">
                        <div className="relative flex-1">
                            <input
                                type="text"
                                placeholder="First Name"
                                value={firstName}
                                onChange={(e) => setFirstName(e.target.value)}
                                required
                                className="w-full bg-white/5 border border-white/10 rounded-lg py-3 px-4 text-white placeholder-gray-400 focus:outline-none focus:border-lavender focus:ring-2 focus:ring-lavender/20 transition-all font-inter text-sm"
                            />
                        </div>
                        <div className="relative flex-1">
                            <input
                                type="text"
                                placeholder="Last Name"
                                value={lastName}
                                onChange={(e) => setLastName(e.target.value)}
                                required
                                className="w-full bg-white/5 border border-white/10 rounded-lg py-3 px-4 text-white placeholder-gray-400 focus:outline-none focus:border-lavender focus:ring-2 focus:ring-lavender/20 transition-all font-inter text-sm"
                            />
                        </div>
                    </div>
                    <div className="relative">
                        <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
                        <input
                            type="text"
                            placeholder="Username"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            required
                            className="w-full bg-white/5 border border-white/10 rounded-lg py-3 px-4 pl-11 text-white placeholder-gray-400 focus:outline-none focus:border-lavender focus:ring-2 focus:ring-lavender/20 transition-all font-inter text-sm"
                        />
                    </div>

                    <div className="relative">
                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
                        <input
                            type="email"
                            placeholder="Email Address"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            className="w-full bg-white/5 border border-white/10 rounded-lg py-3 px-4 pl-11 text-white placeholder-gray-400 focus:outline-none focus:border-lavender focus:ring-2 focus:ring-lavender/20 transition-all font-inter text-sm"
                        />
                    </div>

                    <div className="relative">
                        <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
                        <input
                            type="tel"
                            placeholder="Phone Number"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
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

                    <div className="relative">
                        <select
                            value={role}
                            onChange={(e) => setRole(e.target.value)}
                            className="w-full bg-white/5 border border-white/10 rounded-lg py-3 px-4 text-white appearance-none focus:outline-none focus:border-lavender focus:ring-2 focus:ring-lavender/20 transition-all font-inter text-sm [&>option]:bg-gray-900 [&>option]:text-white"
                        >
                            <option value="creator">Creator</option>
                            <option value="client">Client</option>
                        </select>
                        <div className="absolute inset-y-0 right-0 flex items-center px-4 pointer-events-none">
                            <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-lavender text-white font-semibold py-3 rounded-lg hover:bg-lavender-dark transition-all transform hover:-translate-y-0.5 shadow-lg shadow-lavender/20 font-poppins mt-2 flex items-center justify-center gap-2"
                    >
                        {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Create Account'}
                    </button>
                </form>

                <div className="mt-4 flex items-center gap-3">
                    <div className="flex-1 h-[1px] bg-white/10"></div>
                    <span className="text-[10px] text-gray-500 uppercase font-bold">OR</span>
                    <div className="flex-1 h-[1px] bg-white/10"></div>
                </div>

                <div className="mt-4">
                    <GoogleLoginButton disabled={loading} role={role} />
                </div>

                <div className="mt-6 text-center">
                    <p className="text-gray-400 text-sm font-inter">
                        Already have an account? {' '}
                        <button
                            type="button"
                            onClick={() => navigate('/login')}
                            className="text-lavender hover:text-lavender-light font-bold transition-colors"
                        >
                            Sign In
                        </button>
                    </p>
                </div>
            </div>
        </div>
    );
}

function GoogleLoginButton({ disabled, role = 'creator' }) {
    const { googleLogin } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        if (window.google && !disabled) {
            window.google.accounts.id.initialize({
                client_id: "895880269266-mkabmuldknqk1bh5u069dj2ig2m3a8ic.apps.googleusercontent.com",
                callback: async (response) => {
                    const res = await googleLogin(response, role);
                    if (res.success) {
                        toast.success('Signed in successfully!');
                        navigate('/dashboard');
                    } else {
                        toast.error(res.message);
                    }
                }
            });
            window.google.accounts.id.renderButton(
                document.getElementById("googleSignUpDiv"),
                {
                    theme: "outline",
                    size: "large",
                    width: document.getElementById("googleSignUpDiv")?.offsetWidth || 356,
                    text: "signup_with",
                    shape: "rectangular",
                    logo_alignment: "left"
                }
            );
        }
    }, [googleLogin, navigate, disabled]);

    return <div id="googleSignUpDiv" className="w-full h-[46px] flex justify-center"></div>;
}
