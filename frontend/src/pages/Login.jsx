import { useState, useContext, useEffect } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Lock, Mail, ChevronRight, Loader2 } from 'lucide-react';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const { login, user: currentUser, logout } = useContext(AuthContext);
    const navigate = useNavigate();
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const location = useLocation();

    // Check for errors in URL (like admin_required)
    useEffect(() => {
        const queryParams = new URLSearchParams(location.search);
        if (queryParams.get('error') === 'admin_required') {
            setError('Admin access required. Please log in with an administrator account.');
        }
    }, [location]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            await login(email, password);
            // Redirect will be handled by the other useEffect or manually
        } catch (err) {
            setError('Invalid credentials');
            setLoading(false);
        }
    };

    // Redirect after user is set in context
    useEffect(() => {
        if (currentUser) {
            const queryParams = new URLSearchParams(location.search);
            const isAdminRequired = queryParams.get('error') === 'admin_required';

            if (currentUser.role === 'admin') {
                navigate('/dashboard');
            } else if (!isAdminRequired) {
                // If they are a normal user, only redirect if they aren't trying to access admin area
                navigate('/report-incident');
            }
        }
    }, [currentUser, navigate, location.search]);

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 relative overflow-hidden">
            {/* ... animated background ... */}
            <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-purple-500/30 rounded-full blur-3xl"
            />
            <motion.div
                animate={{ rotate: -360 }}
                transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
                className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-blue-500/30 rounded-full blur-3xl"
            />

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: "easeOut" }}
                className="bg-white/10 backdrop-blur-xl border border-white/20 p-8 rounded-2xl shadow-2xl w-full max-w-md z-10 mx-4"
            >
                {/* Session Awareness Header */}
                {currentUser && (
                    <div className="bg-blue-500/10 border border-blue-500/30 rounded-xl p-4 mb-6 text-center">
                        <p className="text-slate-300 text-sm mb-2">You are logged in as <span className="text-white font-bold">{currentUser.name}</span></p>
                        <button
                            onClick={logout}
                            className="text-xs text-blue-400 hover:text-blue-300 font-bold uppercase tracking-wider"
                        >
                            Switch Account / Logout
                        </button>
                    </div>
                )}

                <div className="text-center mb-8">
                    <motion.div
                        initial={{ scale: 0.5, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ delay: 0.2 }}
                        className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-tr from-blue-500 to-purple-600 mb-4 shadow-lg"
                    >
                        <Lock className="text-white w-8 h-8" />
                    </motion.div>
                    <h2 className="text-3xl font-bold text-white mb-2">
                        {new URLSearchParams(location.search).get('error') === 'admin_required' ? 'Admin Login' : 'Welcome Back'}
                    </h2>
                    <p className="text-slate-300">Sign in to access the command center</p>
                </div>

                {error && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        className="bg-red-500/20 border border-red-500/50 text-red-200 p-3 rounded-lg mb-6 text-sm flex items-center"
                    >
                        <span className="mr-2">⚠️</span> {error}
                    </motion.div>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-300 ml-1">Email Address</label>
                        <div className="relative group">
                            <Mail className="absolute left-3 top-3 text-slate-400 group-focus-within:text-blue-400 transition-colors" size={20} />
                            <input
                                type="email"
                                className="w-full bg-slate-800/50 border border-slate-700 text-white rounded-xl py-3 pl-10 pr-4 focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 outline-none transition-all placeholder:text-slate-500"
                                placeholder="name@campus.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-300 ml-1">Password</label>
                        <div className="relative group">
                            <Lock className="absolute left-3 top-3 text-slate-400 group-focus-within:text-blue-400 transition-colors" size={20} />
                            <input
                                type="password"
                                className="w-full bg-slate-800/50 border border-slate-700 text-white rounded-xl py-3 pl-10 pr-4 focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 outline-none transition-all placeholder:text-slate-500"
                                placeholder="••••••••"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                        </div>
                    </div>

                    <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        type="submit"
                        disabled={loading}
                        className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 rounded-xl font-bold shadow-lg shadow-blue-500/30 hover:shadow-blue-500/50 transition-all flex items-center justify-center text-lg disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {loading ? <Loader2 className="animate-spin mr-2" /> : 'Sign In'}
                        {!loading && <ChevronRight className="ml-2 w-5 h-5 opacity-80" />}
                    </motion.button>
                </form>

                <div className="mt-8 text-center text-xs text-slate-500">
                    <p>Protected by Campus Security System v2.0</p>
                </div>
            </motion.div>
        </div>
    );
};

export default Login;
