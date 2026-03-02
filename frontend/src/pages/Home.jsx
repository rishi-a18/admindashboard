import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Shield, Send, ChevronRight, AlertCircle, Building2, LogOut, User } from 'lucide-react';
import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

const Home = () => {
    const navigate = useNavigate();
    const { user, logout } = useContext(AuthContext);

    return (
        <div className="min-h-screen bg-slate-900 text-white relative overflow-hidden">
            {/* Background Decorative Elements */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
                <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-600/20 rounded-full blur-[120px]" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-purple-600/20 rounded-full blur-[120px]" />
            </div>

            {/* Navigation / Header */}
            <nav className="relative z-10 px-6 py-8 flex justify-between items-center max-w-7xl mx-auto">
                <div className="flex items-center space-x-2">
                    <div className="bg-blue-600 p-2 rounded-lg">
                        <Shield className="w-6 h-6" />
                    </div>
                    <span className="text-xl font-bold tracking-tight">CampusSafe</span>
                </div>
                <div className="flex items-center space-x-6">
                    {user ? (
                        <div className="flex items-center space-x-4">
                            <div className="flex items-center space-x-2 bg-white/5 px-4 py-2 rounded-full border border-white/10">
                                <User className="w-4 h-4 text-blue-400" />
                                <span className="text-sm font-medium text-slate-300">{user.name}</span>
                            </div>
                            <button
                                onClick={logout}
                                className="flex items-center text-slate-400 hover:text-red-400 transition-colors font-medium text-sm"
                            >
                                <LogOut className="w-4 h-4 mr-1" />
                                Logout
                            </button>
                        </div>
                    ) : (
                        <button
                            onClick={() => navigate('/login')}
                            className="text-slate-400 hover:text-white transition-colors font-medium"
                        >
                            Sign In
                        </button>
                    )}
                </div>
            </nav>

            {/* Hero Section */}
            <main className="relative z-10 max-w-7xl mx-auto px-6 pt-20 pb-32">
                <div className="grid lg:grid-cols-2 gap-12 items-center">
                    <motion.div
                        initial={{ opacity: 0, x: -30 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.8 }}
                    >
                        <h1 className="text-5xl lg:text-7xl font-extrabold mb-6 leading-tight">
                            Ensuring <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400">Campus Safety</span> Through Swift Action
                        </h1>
                        <p className="text-xl text-slate-400 mb-10 max-w-lg leading-relaxed">
                            A centralized command center for reporting incidents, monitoring security, and managing campus safety protocols in real-time.
                        </p>

                        <div className="flex flex-col sm:flex-row gap-4">
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => navigate('/report-incident')}
                                className="px-8 py-4 bg-blue-600 hover:bg-blue-700 rounded-xl font-bold text-lg flex items-center justify-center shadow-lg shadow-blue-600/20 transition-all"
                            >
                                <Send className="mr-2 w-5 h-5" />
                                Report Incident
                            </motion.button>
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => navigate('/dashboard')}
                                className="px-8 py-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl font-bold text-lg flex items-center justify-center backdrop-blur-sm transition-all"
                            >
                                <Building2 className="mr-2 w-5 h-5" />
                                Admin Dashboard
                                <ChevronRight className="ml-2 w-5 h-5 opacity-50" />
                            </motion.button>
                        </div>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 1, delay: 0.2 }}
                        className="relative hidden lg:block"
                    >
                        <div className="relative z-10 bg-slate-800/50 backdrop-blur-2xl border border-white/10 rounded-3xl p-8 shadow-2xl">
                            <div className="flex items-center justify-between mb-8">
                                <h3 className="text-xl font-bold">Live Status</h3>
                                <div className="flex space-x-2">
                                    <div className="w-3 h-3 rounded-full bg-red-500 animate-pulse" />
                                    <div className="w-3 h-3 rounded-full bg-yellow-500" />
                                    <div className="w-3 h-3 rounded-full bg-green-500" />
                                </div>
                            </div>
                            <div className="space-y-4">
                                {[
                                    { icon: AlertCircle, color: 'text-red-400', label: 'Security Alert', time: '2m ago' },
                                    { icon: Shield, color: 'text-blue-400', label: 'Patrol Active', time: 'Watching' },
                                    { icon: Building2, color: 'text-purple-400', label: 'Facility Check', time: 'Scheduled' }
                                ].map((item, i) => (
                                    <div key={i} className="bg-white/5 rounded-2xl p-4 flex items-center justify-between border border-white/5">
                                        <div className="flex items-center space-x-4">
                                            <div className={`p-2 rounded-xl bg-slate-900 ${item.color}`}>
                                                <item.icon className="w-5 h-5" />
                                            </div>
                                            <span className="font-medium text-slate-200">{item.label}</span>
                                        </div>
                                        <span className="text-sm text-slate-500">{item.time}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                        {/* Decorative background for the card */}
                        <div className="absolute -inset-4 bg-gradient-to-tr from-blue-500/20 to-purple-500/20 rounded-[40px] blur-2xl -z-10" />
                    </motion.div>
                </div>
            </main>

            {/* Footer */}
            <footer className="relative z-10 border-t border-white/5 py-12">
                <div className="max-w-7xl mx-auto px-6 text-center text-slate-500 text-sm">
                    &copy; 2026 Campus Security Dashboard. All rights reserved.
                </div>
            </footer>
        </div>
    );
};

export default Home;
