import { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import api from '../services/api';
import { Search, Filter, AlertTriangle } from 'lucide-react';
import { useLocation } from 'react-router-dom';

const Incidents = () => {
    const [incidents, setIncidents] = useState([]);
    const [filter, setFilter] = useState('all');
    const location = useLocation();

    useEffect(() => {
        const queryParams = new URLSearchParams(location.search);
        const statusParam = queryParams.get('status');
        if (statusParam) {
            setFilter(statusParam);
        }
        fetchIncidents();
    }, [location.search]);

    const fetchIncidents = async () => {
        try {
            const res = await api.get('/incidents');
            setIncidents(res.data);
        } catch (error) {
            console.error("Error fetching incidents:", error);
        }
    };

    const filteredIncidents = incidents
        .filter(inc => filter === 'all' || inc.status === filter)
        .sort((a, b) => {
            const isAEmergency = a.category === 'Fire Emergency' || a.category === 'Medical Emergency';
            const isBEmergency = b.category === 'Fire Emergency' || b.category === 'Medical Emergency';
            if (isAEmergency && !isBEmergency) return -1;
            if (!isAEmergency && isBEmergency) return 1;
            return new Date(b.reported_at) - new Date(a.reported_at); // Secondary sort by date
        });

    const getPriorityBadge = (priority) => {
        switch (priority) {
            case 'high': return <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-red-100 text-red-800">High</span>;
            case 'medium': return <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-yellow-100 text-yellow-800">Medium</span>;
            case 'low': return <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">Low</span>;
            default: return <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-gray-100 text-gray-800">Medium</span>;
        }
    };

    const handleStatusChange = async (id, newStatus) => {
        console.log(`[Frontend] Attempting to update status. ID: ${id}, New Status: ${newStatus}`);
        const token = localStorage.getItem('token');
        console.log(`[Frontend] Token present: ${!!token}`);

        try {
            const response = await api.patch(`/incidents/${id}/status`, { status: newStatus });
            console.log('[Frontend] Update success:', response.data);

            setIncidents(incidents.map(inc =>
                inc.id === id ? { ...inc, status: newStatus } : inc
            ));
        } catch (error) {
            console.error("Error updating status:", error);
            if (error.response) {
                console.error("Response data:", error.response.data);
                console.error("Response status:", error.response.status);

                if (error.response.status === 400 || error.response.status === 401) {
                    alert("Session expired or invalid. Please log in again.");
                    localStorage.removeItem('token');
                    window.location.href = '/'; // Redirect to login
                    return;
                }

                alert(`Failed to update status: ${error.response.data.error || error.message}`);
            } else if (error.request) {
                console.error("No response received:", error.request);
                alert("Failed to update status: No response from server");
            } else {
                console.error("Error setting up request:", error.message);
                alert(`Failed to update status: ${error.message}`);
            }
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'resolved': return 'bg-green-100 text-green-800 border-green-200';
            case 'in_progress': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
            case 'pending': return 'bg-red-100 text-red-800 border-red-200';
            default: return 'bg-gray-100 text-gray-800 border-gray-200';
        }
    };

    return (
        <Layout>
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-800">All Incidents</h2>
                {/* ... existing search and filter ... */}
                <div className="flex space-x-4">
                    <div className="relative">
                        <input
                            type="text"
                            placeholder="Search incidents..."
                            className="pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                        <Search className="absolute left-3 top-2.5 text-gray-400" size={18} />
                    </div>
                    <div className="relative">
                        <select
                            className="pl-10 pr-4 py-2 border rounded-lg appearance-none bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                            value={filter}
                            onChange={(e) => setFilter(e.target.value)}
                        >
                            <option value="all">All Status</option>
                            <option value="pending">Pending</option>
                            <option value="in_progress">In Progress</option>
                            <option value="resolved">Resolved</option>
                        </select>
                        <Filter className="absolute left-3 top-2.5 text-gray-400" size={18} />
                    </div>
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-md overflow-hidden">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Title</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Priority</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Reported At</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Reported By</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {filteredIncidents.map((incident) => {
                            const isEmergency = incident.category === 'Fire Emergency' || incident.category === 'Medical Emergency';
                            return (
                                <tr key={incident.id} className={`${isEmergency ? 'bg-red-50 animate-pulse' : 'hover:bg-gray-50'}`}>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="text-sm font-medium text-gray-900 flex items-center">
                                            {isEmergency && <AlertTriangle className="text-red-500 mr-2" size={16} />}
                                            {incident.title}
                                        </div>
                                        <div className="text-sm text-gray-500 truncate w-64">{incident.description}</div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                                            ${isEmergency ? 'bg-red-100 text-red-800' : 'bg-blue-100 text-blue-800'}`}>
                                            {incident.category}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        {getPriorityBadge(incident.priority)}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <select
                                            value={incident.status}
                                            onChange={(e) => handleStatusChange(incident.id, e.target.value)}
                                            className={`px-2 py-1 text-xs font-semibold rounded-full border-0 cursor-pointer focus:ring-2 focus:ring-blue-500 ${getStatusColor(incident.status)}`}
                                        >
                                            <option value="pending">Pending</option>
                                            <option value="in_progress">In Progress</option>
                                            <option value="resolved">Resolved</option>
                                        </select>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {new Date(incident.reported_at).toLocaleDateString()}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {incident.User ? incident.User.name : 'Unknown'}
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </Layout>
    );
};

export default Incidents;
