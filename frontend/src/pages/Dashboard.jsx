import { useState, useEffect, useContext } from 'react';
import Layout from '../components/Layout';
import MapComponent from '../components/MapComponent';
import api from '../services/api';
import { AlertCircle, CheckCircle, Clock, X } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { io } from 'socket.io-client';

const Dashboard = () => {
    const [incidents, setIncidents] = useState([]);
    const [selectedIncident, setSelectedIncident] = useState(null);
    const [stats, setStats] = useState({ total: 0, pending: 0, in_progress: 0, resolved: 0 });
    const [newIncidentAlert, setNewIncidentAlert] = useState(null);
    const { user } = useContext(AuthContext);
    const navigate = useNavigate();

    useEffect(() => {
        fetchIncidents();
        fetchStats();

        const socket = io(import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000');

        socket.on('connect', () => {
            console.log('Connected to Socket.io server');
        });

        socket.on('connect_error', (error) => {
            console.error('Socket.io connection error:', error);
        });

        socket.on('newIncident', (incident) => {
            console.log('New incident received via socket:', incident);
            setIncidents(prev => [incident, ...prev]);
            setStats(prev => ({
                ...prev,
                total: prev.total + 1,
                pending: prev.pending + (incident.status === 'pending' ? 1 : 0)
            }));
            setNewIncidentAlert(incident);
            setTimeout(() => setNewIncidentAlert(null), 5000);
        });

        return () => socket.disconnect();
    }, []);

    const fetchIncidents = async () => {
        try {
            const res = await api.get('/incidents');
            const data = res.data;
            setIncidents(data);

            // Check for very recent incidents (last 2 minutes) to "pop" on login
            const now = new Date();
            const freshIncident = data.find(inc => {
                const reportedAt = new Date(inc.reported_at);
                const diffMinutes = (now - reportedAt) / (1000 * 60);
                return diffMinutes < 2 && inc.status === 'pending';
            });

            if (freshIncident) {
                console.log('Found fresh incident on load:', freshIncident.id);
                setNewIncidentAlert(freshIncident);
                setTimeout(() => setNewIncidentAlert(null), 8000); // Longer duration for login pop
            }
        } catch (error) {
            console.error("Error fetching incidents:", error);
        }
    };

    const fetchStats = async () => {
        try {
            const res = await api.get('/incidents');
            const data = res.data;
            // Calculate stats from incidents if /stats endpoint is not available or to ensure consistency
            // The previous code fetched from /stats, but Reports.jsx calculates from /incidents. 
            // Let's stick to the previous pattern if it works, or fallback to manual calculation.
            // Actually, let's re-use the logic from Reports.jsx for consistency and to avoid missing backend implementation details.
            const counts = {
                total: data.length,
                pending: data.filter(i => i.status === 'pending').length,
                in_progress: data.filter(i => i.status === 'in_progress').length,
                resolved: data.filter(i => i.status === 'resolved').length
            };
            setStats(counts);

        } catch (error) {
            console.error("Error fetching stats:", error);
        }
    };

    const handleUpdateStatus = async (id, newStatus) => {
        try {
            await api.patch(`/incidents/${id}/status`, { status: newStatus });
            fetchIncidents();
            fetchStats();
            setSelectedIncident(null);
        } catch (error) {
            console.error("Update failed", error);
        }
    };

    const handleCardClick = (status) => {
        if (status === 'total') {
            navigate('/incidents');
        } else {
            navigate(`/incidents?status=${status}`);
        }
    };

    return (
        <Layout>
            <h2 className="text-2xl font-bold mb-6 text-gray-800">Dashboard Overview</h2>

            <AnimatePresence>
                {newIncidentAlert && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.5 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.5 }}
                        style={{ zIndex: 999999 }}
                        className="fixed top-12 left-1/2 -translate-x-1/2 w-96 bg-white rounded-3xl shadow-[0_20px_60px_-15px_rgba(0,0,0,0.3)] border-t-8 border-red-500 p-6 pointer-events-auto"
                    >
                        <div className="flex items-start gap-4">
                            <div className="bg-red-50 p-3 rounded-2xl">
                                <AlertCircle className="text-red-600" size={28} />
                            </div>
                            <div className="flex-1">
                                <div className="flex justify-between items-start mb-2">
                                    <span className="bg-red-100 text-red-600 text-[10px] font-black uppercase tracking-[0.2em] px-2 py-1 rounded-md">Critical Update</span>
                                    <button onClick={() => setNewIncidentAlert(null)} className="p-1 hover:bg-gray-100 rounded-lg transition-colors">
                                        <X size={20} className="text-gray-400" />
                                    </button>
                                </div>
                                <h4 className="font-extrabold text-gray-900 text-lg leading-tight mb-2 tracking-tight">{newIncidentAlert.title}</h4>
                                <p className="text-sm text-gray-500 line-clamp-2 mb-4 font-medium leading-relaxed">{newIncidentAlert.description}</p>
                                <button
                                    onClick={() => { setSelectedIncident(newIncidentAlert); setNewIncidentAlert(null); }}
                                    className="w-full bg-slate-900 text-white py-3 rounded-xl font-bold text-sm hover:bg-slate-800 transition-all shadow-lg shadow-gray-200"
                                >
                                    Review Incident Details
                                </button>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Stats Cards */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, staggerChildren: 0.1 }}
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8"
            >
                <StatCard
                    title="Total Incidents"
                    value={stats.total}
                    color="bg-gradient-to-br from-blue-500 to-blue-600"
                    icon={<AlertCircle className="text-white opacity-80" size={28} />}
                    onClick={() => handleCardClick('total')}
                />
                <StatCard
                    title="Pending"
                    value={stats.pending}
                    color="bg-gradient-to-br from-red-500 to-red-600"
                    icon={<Clock className="text-white opacity-80" size={28} />}
                    onClick={() => handleCardClick('pending')}
                />
                <StatCard
                    title="In Progress"
                    value={stats.in_progress}
                    color="bg-gradient-to-br from-yellow-400 to-yellow-500"
                    icon={<Clock className="text-white opacity-80" size={28} />}
                    onClick={() => handleCardClick('in_progress')}
                />
                <StatCard
                    title="Resolved"
                    value={stats.resolved}
                    color="bg-gradient-to-br from-green-500 to-green-600"
                    icon={<CheckCircle className="text-white opacity-80" size={28} />}
                    onClick={() => handleCardClick('resolved')}
                />
            </motion.div>

            <div className="flex bg-white rounded-xl shadow-lg relative z-0 h-[600px]">
                {/* Map Section */}
                <div className="w-2/3 p-4 h-full">
                    <MapComponent incidents={incidents} onMarkerClick={setSelectedIncident} />
                </div>

                {/* Incident List / Detail Panel */}
                <div className="w-1/3 border-l border-gray-200 p-4 overflow-y-auto h-full">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="font-semibold text-lg">Recent Incidents</h3>
                        <button onClick={() => navigate('/incidents')} className="text-sm text-blue-600 hover:underline">View All</button>
                    </div>

                    {selectedIncident ? (
                        <div className="space-y-4">
                            <button onClick={() => setSelectedIncident(null)} className="text-xs text-blue-500 hover:text-blue-700 font-medium">← Back to list</button>
                            <h4 className="font-bold text-xl">{selectedIncident.title}</h4>
                            <p className="text-sm text-gray-600">{selectedIncident.description}</p>
                            <div className="flex justify-between items-center">
                                <span className={`text-xs px-2 py-1 rounded-full ${getStatusColor(selectedIncident.status)}`}>
                                    {selectedIncident.status.replace('_', ' ')}
                                </span>
                                <div className="text-xs text-gray-400">
                                    {new Date(selectedIncident.reported_at).toLocaleString()}
                                </div>
                            </div>
                            <div className="mt-4 pt-4 border-t">
                                <p className="text-xs text-gray-500">Status updates are available in the Incidents page.</p>
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {incidents.slice(0, 10).map((inc) => (
                                <div key={inc.id} onClick={() => setSelectedIncident(inc)} className="p-3 border rounded-lg hover:bg-gray-50 cursor-pointer transition">
                                    <div className="flex justify-between items-start mb-1">
                                        <h5 className="font-medium text-gray-800 line-clamp-1">{inc.title}</h5>
                                        <span className={`text-[10px] px-2 py-0.5 rounded-full whitespace-nowrap ${getStatusColor(inc.status)}`}>
                                            {inc.status.replace('_', ' ')}
                                        </span>
                                    </div>
                                    <p className="text-xs text-gray-500 line-clamp-2">{inc.description}</p>
                                    <div className="mt-2 text-[10px] text-gray-400 text-right">
                                        {new Date(inc.reported_at).toLocaleDateString()}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </Layout>
    );
};

const StatCard = ({ title, value, color, icon, onClick }) => (
    <motion.div
        variants={{
            hidden: { opacity: 0, y: 20 },
            visible: { opacity: 1, y: 0 }
        }}
        whileHover={{ scale: 1.03, translateY: -5 }}
        whileTap={{ scale: 0.98 }}
        onClick={onClick}
        className={`${color} text-white p-6 rounded-2xl shadow-lg shadow-gray-200/50 cursor-pointer relative overflow-hidden group`}
    >
        <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity transform group-hover:scale-110 duration-500">
            {icon}
        </div>
        <div className="relative z-10 flex items-center justify-between">
            <div>
                <p className="text-sm font-medium text-white/80 mb-1">{title}</p>
                <h3 className="text-3xl font-bold tracking-tight">{value}</h3>
            </div>
            <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
                {icon}
            </div>
        </div>
    </motion.div>
);

const getStatusColor = (status) => {
    switch (status) {
        case 'pending': return 'bg-red-100 text-red-800';
        case 'in_progress': return 'bg-yellow-100 text-yellow-800';
        case 'resolved': return 'bg-green-100 text-green-800';
        default: return 'bg-gray-100 text-gray-800';
    }
};

export default Dashboard;
