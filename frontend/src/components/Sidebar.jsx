import { Link, useNavigate, useLocation } from 'react-router-dom';
import { LayoutDashboard, AlertCircle, BarChart, FileText, LogOut, Shield } from 'lucide-react';
import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { motion } from 'framer-motion';

const Sidebar = ({ isOpen }) => {
    const { logout } = useContext(AuthContext);
    const navigate = useNavigate();
    const location = useLocation();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const isActive = (path) => location.pathname === path;

    return (
        <motion.div
            animate={{ width: isOpen ? 256 : 80 }}
            transition={{ duration: 0.3 }}
            className="h-screen bg-slate-900 text-white flex flex-col fixed left-0 top-0 border-r border-slate-800 shadow-2xl z-20 overflow-hidden"
        >
            <div className="p-6 border-b border-slate-800 flex items-center h-20">
                <div className="bg-blue-600 p-2 rounded-lg min-w-[40px] flex justify-center">
                    <Shield size={24} className="text-white" />
                </div>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.1 }}
                        className="ml-3 whitespace-nowrap"
                    >
                        <h1 className="text-lg font-bold tracking-wide">CampusGuard</h1>
                        <p className="text-[10px] text-slate-400 uppercase tracking-wider">Admin Console</p>
                    </motion.div>
                )}
            </div>

            <nav className="flex-1 p-4 space-y-2 mt-4">
                <NavItem to="/dashboard" icon={<LayoutDashboard size={20} />} label="Dashboard" active={isActive('/dashboard')} isOpen={isOpen} />
                <NavItem to="/incidents" icon={<AlertCircle size={20} />} label="Incidents" active={isActive('/incidents')} isOpen={isOpen} />
                <NavItem to="/analytics" icon={<BarChart size={20} />} label="Analytics" active={isActive('/analytics')} isOpen={isOpen} />
                <NavItem to="/reports" icon={<FileText size={20} />} label="Reports" active={isActive('/reports')} isOpen={isOpen} />
            </nav>

            <div className="p-4 border-t border-slate-800">
                <button
                    onClick={handleLogout}
                    className={`flex items-center ${isOpen ? 'space-x-3 px-3' : 'justify-center'} text-slate-400 hover:text-red-400 hover:bg-red-500/10 w-full py-3 rounded-xl transition-all duration-200 group`}
                    title="Sign Out"
                >
                    <LogOut size={20} className="group-hover:translate-x-1 transition-transform" />
                    {isOpen && <span className="font-medium whitespace-nowrap">Sign Out</span>}
                </button>
            </div>
        </motion.div>
    );
};

const NavItem = ({ to, icon, label, active, isOpen }) => (
    <Link to={to} className="relative block" title={!isOpen ? label : ''}>
        {active && (
            <motion.div
                layoutId="activeTab"
                className="absolute inset-0 bg-gradient-to-r from-blue-600/20 to-blue-600/5 border-l-4 border-blue-500 rounded-r-lg"
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
            />
        )}
        <div className={`relative flex items-center ${isOpen ? 'space-x-3 px-3' : 'justify-center'} py-3 rounded-lg transition-colors ${active ? 'text-blue-400' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'}`}>
            {icon}
            {isOpen && <span className="font-medium whitespace-nowrap">{label}</span>}
        </div>
    </Link>
);

export default Sidebar;
