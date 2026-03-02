import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { FileText, Clock, CheckCircle, AlertTriangle } from 'lucide-react';
import api from '../services/api';
import { useNavigate } from 'react-router-dom';

const Reports = () => {
    const [stats, setStats] = useState({
        total: 0,
        pending: 0,
        in_progress: 0,
        resolved: 0
    });
    const [incidents, setIncidents] = useState([]);
    const navigate = useNavigate();

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const res = await api.get('/incidents');
            const data = res.data;
            setIncidents(data);

            const counts = {
                total: data.length,
                pending: data.filter(i => i.status === 'pending').length,
                in_progress: data.filter(i => i.status === 'in_progress').length,
                resolved: data.filter(i => i.status === 'resolved').length
            };
            setStats(counts);
        } catch (error) {
            console.error("Error fetching report data:", error);
        }
    };

    const handleCardClick = (status) => {
        if (status === 'total') {
            navigate('/incidents');
        } else {
            navigate(`/incidents?status=${status}`);
        }
    };

    const getPriorityColor = (priority) => {
        switch (priority) {
            case 'high': return 'bg-red-100 text-red-800 border-red-200';
            case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
            case 'low': return 'bg-green-100 text-green-800 border-green-200';
            default: return 'bg-gray-100 text-gray-800 border-gray-200';
        }
    };

    return (
        <Layout>
            <h2 className="text-2xl font-bold mb-6 text-gray-800">Reports Overview</h2>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <SummaryCard
                    title="Total Incidents"
                    count={stats.total}
                    icon={<FileText className="text-blue-500" />}
                    onClick={() => handleCardClick('total')}
                    color="blue"
                />
                <SummaryCard
                    title="Pending"
                    count={stats.pending}
                    icon={<Clock className="text-red-500" />}
                    onClick={() => handleCardClick('pending')}
                    color="red"
                />
                <SummaryCard
                    title="In Progress"
                    count={stats.in_progress}
                    icon={<AlertTriangle className="text-yellow-500" />}
                    onClick={() => handleCardClick('in_progress')}
                    color="yellow"
                />
                <SummaryCard
                    title="Resolved"
                    count={stats.resolved}
                    icon={<CheckCircle className="text-green-500" />}
                    onClick={() => handleCardClick('resolved')}
                    color="green"
                />
            </div>

            {/* Priority Classification */}
            <div className="bg-white p-6 rounded-xl shadow-md">
                <h3 className="font-semibold text-gray-700 mb-4">Incidents by Priority</h3>
                <div className="space-y-4">
                    {incidents
                        .sort((a, b) => {
                            const isAEmergency = a.category === 'Fire Emergency' || a.category === 'Medical Emergency';
                            const isBEmergency = b.category === 'Fire Emergency' || b.category === 'Medical Emergency';
                            if (isAEmergency && !isBEmergency) return -1;
                            if (!isAEmergency && isBEmergency) return 1;
                            return new Date(b.reported_at) - new Date(a.reported_at);
                        })
                        .slice(0, 10).map((incident) => {
                            const isEmergency = incident.category === 'Fire Emergency' || incident.category === 'Medical Emergency';
                            return (
                                <div key={incident.id} className={`p-4 rounded-lg border flex items-center justify-between 
                                ${isEmergency ? 'bg-red-50 border-red-500 animate-pulse' : 'bg-white border-gray-200 hover:bg-gray-50'}`}>
                                    <div>
                                        <div className="flex items-center">
                                            {isEmergency && <AlertTriangle className="text-red-600 mr-2" size={20} />}
                                            <h4 className={`font-bold ${isEmergency ? 'text-red-800' : 'text-gray-800'}`}>{incident.title}</h4>
                                        </div>
                                        <p className="text-sm opacity-80 text-gray-600">{incident.category} - {new Date(incident.reported_at).toLocaleDateString()}</p>
                                    </div>
                                    <div className="text-right">
                                        <span className={`uppercase text-xs font-bold tracking-wider px-2 py-1 rounded 
                                        ${incident.priority === 'high' ? 'bg-red-100 text-red-800' :
                                                incident.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                                                    'bg-green-100 text-green-800'}`}>
                                            {incident.priority} Priority
                                        </span>
                                        <div className="text-xs mt-2 capitalize font-semibold text-gray-500">{incident.status.replace('_', ' ')}</div>
                                    </div>
                                </div>
                            );
                        })}
                    {incidents.length === 0 && <p className="text-gray-500 text-center py-4">No incidents found.</p>}

                    {incidents.length > 5 && (
                        <button
                            onClick={() => navigate('/incidents')}
                            className="w-full text-center text-blue-500 hover:text-blue-700 text-sm font-medium mt-4"
                        >
                            View All Incidents
                        </button>
                    )}
                </div>
            </div>
        </Layout>
    );
};

const SummaryCard = ({ title, count, icon, onClick, color }) => (
    <div
        onClick={onClick}
        className={`bg-white p-6 rounded-xl shadow-md cursor-pointer hover:shadow-lg transition transform hover:-translate-y-1 border-b-4 border-${color}-500`}
    >
        <div className="flex justify-between items-center mb-2">
            <h3 className="font-semibold text-gray-700">{title}</h3>
            {icon}
        </div>
        <p className={`text-3xl font-bold text-${color}-600`}>{count}</p>
    </div>
);

export default Reports;
