import { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import api from '../services/api';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
    PieChart, Pie, Cell
} from 'recharts';
import { format, parseISO } from 'date-fns';

const Analytics = () => {
    const [incidents, setIncidents] = useState([]);

    // Filter states
    const [statusFilter, setStatusFilter] = useState('total'); // For Category Chart
    const [priorityFilter, setPriorityFilter] = useState('all'); // For Priority Chart

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const res = await api.get('/incidents');
            setIncidents(res.data);
        } catch (error) {
            console.error("Error fetching analytics data:", error);
        }
    };

    // --- 1. Histogram (Incidents over Time) ---
    const getHistogramData = () => {
        const data = {};
        incidents.forEach(inc => {
            const date = format(parseISO(inc.reported_at), 'yyyy-MM-dd');
            data[date] = (data[date] || 0) + 1;
        });
        return Object.keys(data).map(date => ({ date, count: data[date] })).sort((a, b) => new Date(a.date) - new Date(b.date));
    };

    // --- 4. Pie Chart (Incidents by Category - Total) ---
    const getCategoryPieData = () => {
        const data = {};
        incidents.forEach(inc => {
            data[inc.category] = (data[inc.category] || 0) + 1;
        });
        return Object.keys(data).map(cat => ({ name: cat, value: data[cat] }));
    };

    const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

    // --- 2. Dynamic Bar Graph (X-Axis: Category, Dropdown: Status) ---
    const getStatusChartData = () => {
        const filtered = statusFilter === 'total'
            ? incidents
            : incidents.filter(inc => inc.status === statusFilter);

        const data = {};
        filtered.forEach(inc => {
            data[inc.category] = (data[inc.category] || 0) + 1;
        });
        return Object.keys(data).map(cat => ({ category: cat, count: data[cat] }));
    };

    // --- 3. Priority Bar Graph (X-Axis: Priority, Dropdown: Filter by Status) ---
    const getPriorityChartData = () => {
        const filtered = priorityFilter === 'all'
            ? incidents
            : incidents.filter(inc => inc.status === priorityFilter);

        const data = { high: 0, medium: 0, low: 0 };
        filtered.forEach(inc => {
            if (data[inc.priority] !== undefined) {
                data[inc.priority]++;
            }
        });
        return [
            { priority: 'High', count: data.high, fill: '#ef4444' },   // Red-500
            { priority: 'Medium', count: data.medium, fill: '#eab308' }, // Yellow-500
            { priority: 'Low', count: data.low, fill: '#22c55e' }      // Green-500
        ];
    };

    // Old chart data (Pie) preserving for "Category Distribution" if wanted, or reuse for Status
    // Let's implement the specific request.

    // Placeholder data for the new charts, based on existing logic
    const statusData = [
        { name: 'Pending', value: incidents.filter(inc => inc.status === 'pending').length },
        { name: 'In Progress', value: incidents.filter(inc => inc.status === 'in_progress').length },
        { name: 'Resolved', value: incidents.filter(inc => inc.status === 'resolved').length },
    ];

    const priorityData = [
        { name: 'High', value: incidents.filter(inc => inc.priority === 'high').length },
        { name: 'Medium', value: incidents.filter(inc => inc.priority === 'medium').length },
        { name: 'Low', value: incidents.filter(inc => inc.priority === 'low').length },
    ];

    return (
        <Layout>
            <h2 className="text-2xl font-bold mb-6 text-gray-800">Analytics Dashboard</h2>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
                {/* 1. Incidents by Category (Bar Chart) */}
                <div className="bg-white p-6 rounded-xl shadow-md">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="font-semibold text-gray-700">Incidents by Category</h3>
                        <select
                            className="border rounded p-1 text-sm bg-gray-50 focus:outline-none focus:ring-1 focus:ring-blue-500"
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                        >
                            <option value="total">Total Incidents</option>
                            <option value="pending">Pending</option>
                            <option value="in_progress">In Progress</option>
                            <option value="resolved">Resolved</option>
                        </select>
                    </div>
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={getStatusChartData()}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="category" />
                                <YAxis allowDecimals={false} />
                                <Tooltip />
                                <Legend />
                                <Bar dataKey="count" fill="#3b82f6" name="Count" />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* 2. Incidents by Priority (Bar Chart) */}
                <div className="bg-white p-6 rounded-xl shadow-md">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="font-semibold text-gray-700">Incidents by Priority</h3>
                        <select
                            className="border rounded p-1 text-sm bg-gray-50 focus:outline-none focus:ring-1 focus:ring-blue-500"
                            value={priorityFilter}
                            onChange={(e) => setPriorityFilter(e.target.value)}
                        >
                            <option value="all">All Incidents</option>
                            <option value="pending">Pending Only</option>
                            <option value="in_progress">In Progress Only</option>
                            <option value="resolved">Resolved Only</option>
                        </select>
                    </div>
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={getPriorityChartData()}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="priority" />
                                <YAxis allowDecimals={false} />
                                <Tooltip />
                                <Legend />
                                <Bar dataKey="count" name="Count">
                                    {getPriorityChartData().map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.fill} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* 3. Daily Trend (Line/Bar) */}
                <div className="bg-white p-6 rounded-xl shadow-md">
                    <h3 className="font-semibold text-gray-700 mb-4">Incident Trends (Daily)</h3>
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={getHistogramData()}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="date" tickFormatter={(str) => format(parseISO(str), 'MMM dd')} />
                                <YAxis allowDecimals={false} />
                                <Tooltip labelFormatter={(str) => format(parseISO(str), 'MMM dd, yyyy')} />
                                <Legend />
                                <Bar dataKey="count" fill="#8884d8" name="Incidents" />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* 4. Category Distribution (Pie) */}
                <div className="bg-white p-6 rounded-xl shadow-md">
                    <h3 className="font-semibold text-gray-700 mb-4">Overall Distribution</h3>
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={getCategoryPieData()}
                                    cx="50%"
                                    cy="50%"
                                    labelLine={false}
                                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                                    outerRadius={80}
                                    fill="#8884d8"
                                    dataKey="value"
                                >
                                    {getCategoryPieData().map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip />
                                <Legend />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
        </Layout>
    );
};

export default Analytics;
