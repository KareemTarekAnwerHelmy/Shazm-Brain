import { Search, Filter, MoreVertical, FileText, BarChart3, Clock, TrendingUp, Building2, UserPlus, FileBarChart, Eye, Trash2, Edit } from 'lucide-react';
import { useState, useEffect, useMemo } from 'react';
import { NavLink } from 'react-router-dom';
import ClientModal from './ClientModal';

interface Client {
    id: string;
    name: string;
    industry: string;
    status: string;
    projects_active: number;
    reports: any[];
    last_active_at: string;
    mrr: number;
    contact_email: string;
}

const KPICard = ({ title, value, icon: Icon, trend, trendUp, bgClass, textClass }: any) => (
    <div className="bg-shazam-dark border border-slate-800 rounded-2xl p-5 relative overflow-hidden group hover:border-slate-700 transition-colors">
        <div className={`absolute -right-6 -top-6 w-24 h-24 ${bgClass} blur-3xl opacity-10 group-hover:opacity-20 transition-opacity rounded-full z-0`}></div>
        <div className="flex justify-between items-start relative z-10">
            <div>
                <p className="text-slate-400 text-xs font-medium uppercase tracking-wider mb-1">{title}</p>
                <h3 className="text-2xl font-bold text-white">{value}</h3>
            </div>
            <div className={`p-2.5 rounded-xl bg-shazam-card border border-slate-700/50 ${textClass}`}>
                <Icon size={20} />
            </div>
        </div>
        <div className="mt-4 flex items-center gap-2 text-xs relative z-10">
            <span className={`font-medium ${trendUp ? 'text-emerald-400' : 'text-rose-400'}`}>
                {trend}
            </span>
            <span className="text-slate-500">vs last month</span>
        </div>
    </div>
);

const ClientList = () => {
    const [activeTab, setActiveTab] = useState('All');
    const [clients, setClients] = useState<Client[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingClient, setEditingClient] = useState<Client | null>(null);
    const pageSize = 5;

    const fetchClients = async () => {
        setIsLoading(true);
        try {
            const userStr = localStorage.getItem('user');
            let token = '';
            if (userStr) {
                const userObj = JSON.parse(userStr);
                token = userObj.access_token || '';
            }

            const response = await fetch('/api/v1/clients/', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            if (response.ok) {
                const data = await response.json();
                setClients(data);
            } else {
                console.error('Failed to fetch clients', response.status);
            }
        } catch (error) {
            console.error('Error fetching clients:', error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchClients();
    }, []);

    // KPIs Automation
    const kpis = useMemo(() => {
        const totalAccounts = clients.length;
        const activeArr = clients.filter(c => c.status === 'Active').reduce((sum, c) => sum + (c.mrr || 0), 0) * 12;
        const totalReports = clients.reduce((sum, c) => sum + (c.reports?.length || 0), 0);
        const pendingOnboarding = clients.filter(c => c.status === 'Onboarding').length;

        return {
            totalAccounts,
            activeArr: `$${(activeArr / 1000).toFixed(1)}k`,
            totalReports: totalReports.toLocaleString(),
            pendingOnboarding
        };
    }, [clients]);

    // Search and Filter Logic
    const filteredClients = useMemo(() => {
        let result = activeTab === 'All'
            ? clients
            : clients.filter(c => c.status === activeTab);

        if (searchQuery) {
            const query = searchQuery.toLowerCase();
            result = result.filter(c =>
                c.name.toLowerCase().includes(query) ||
                c.industry.toLowerCase().includes(query) ||
                c.contact_email?.toLowerCase().includes(query)
            );
        }

        return result;
    }, [clients, activeTab, searchQuery]);

    // Pagination Logic
    const totalPages = Math.ceil(filteredClients.length / pageSize);
    const paginatedClients = filteredClients.slice((currentPage - 1) * pageSize, currentPage * pageSize);

    // CSV Export
    const exportCSV = () => {
        const headers = ['Name', 'Industry', 'Status', 'MRR', 'Active Projects', 'Email'];
        const rows = filteredClients.map(c => [
            c.name,
            c.industry,
            c.status,
            c.mrr,
            c.projects_active,
            c.contact_email
        ]);

        const csvContent = [
            headers.join(','),
            ...rows.map(r => r.join(','))
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', `clients_export_${new Date().toISOString().split('T')[0]}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    // CRUD Operations
    const handleSaveClient = async (clientData: any) => {
        try {
            const userStr = localStorage.getItem('user');
            let token = '';
            if (userStr) {
                const userObj = JSON.parse(userStr);
                token = userObj.access_token || '';
            }

            const method = editingClient ? 'PUT' : 'POST';
            const url = editingClient ? `/api/v1/clients/${editingClient.id}` : '/api/v1/clients/';

            const response = await fetch(url, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(clientData)
            });

            if (response.ok) {
                fetchClients();
            } else {
                const errorText = await response.text();
                console.error('Failed to save client', errorText);
                throw new Error(errorText || 'Failed to save client');
            }
        } catch (error) {
            console.error('Error saving client:', error);
            throw error;
        }
    };

    const handleDeleteClient = async (id: string) => {
        if (!window.confirm('Are you sure you want to delete this client?')) return;

        try {
            const userStr = localStorage.getItem('user');
            let token = '';
            if (userStr) {
                const userObj = JSON.parse(userStr);
                token = userObj.access_token || '';
            }

            const response = await fetch(`/api/v1/clients/${id}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (response.ok) {
                fetchClients();
            } else {
                console.error('Failed to delete client');
            }
        } catch (error) {
            console.error('Error deleting client:', error);
        }
    };

    const openCreateModal = () => {
        setEditingClient(null);
        setIsModalOpen(true);
    };

    const openEditModal = (client: Client) => {
        setEditingClient(client);
        setIsModalOpen(true);
    };

    return (
        <div className="space-y-6 max-w-7xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500 pb-10">

            {/* Header Section */}
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-2xl font-bold text-white mb-2">Client Management Directory</h1>
                    <p className="text-slate-400 text-sm">Comprehensive overview of all mapped accounts, module access, and generated reporting.</p>
                </div>
                <div className="flex items-center gap-3">
                    <button
                        onClick={exportCSV}
                        className="px-4 py-2 border border-slate-700 bg-shazam-card rounded-xl text-slate-300 text-sm hover:border-shazam-gold transition-colors font-medium">
                        Export CSV
                    </button>
                    <button
                        onClick={openCreateModal}
                        className="flex items-center gap-2 bg-gradient-to-r from-shazam-gold to-shazam-gold-400 hover:opacity-90 text-shazam-dark px-5 py-2.5 rounded-xl text-sm font-bold transition-all shadow-[0_0_15px_rgba(210,161,84,0.2)]">
                        <UserPlus size={18} />
                        <span>Onboard Client</span>
                    </button>
                </div>
            </div>

            {/* KPI Section */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <KPICard title="Total Accounts" value={kpis.totalAccounts} icon={Building2} trend="+12%" trendUp={true} bgClass="bg-indigo-500" textClass="text-indigo-400" />
                <KPICard title="Active ARR" value={kpis.activeArr} icon={TrendingUp} trend="+8.4%" trendUp={true} bgClass="bg-emerald-500" textClass="text-emerald-400" />
                <KPICard title="Reports Generated" value={kpis.totalReports} icon={FileBarChart} trend="+24%" trendUp={true} bgClass="bg-shazam-gold" textClass="text-shazam-gold" />
                <KPICard title="Pending Onboarding" value={kpis.pendingOnboarding} icon={Clock} trend="-2" trendUp={true} bgClass="bg-amber-500" textClass="text-amber-400" />
            </div>

            {/* Main Dashboard Panel */}
            <div className="bg-shazam-dark border border-slate-800 rounded-3xl overflow-hidden shadow-xl flex flex-col">

                {/* Navigation Tabs */}
                <div className="px-6 pt-6 border-b border-slate-800 flex items-center gap-6">
                    {['All', 'Active', 'Onboarding', 'Inactive'].map(tab => (
                        <button
                            key={tab}
                            onClick={() => { setActiveTab(tab); setCurrentPage(1); }}
                            className={`pb-4 text-sm font-medium relative transition-colors ${activeTab === tab ? 'text-shazam-gold' : 'text-slate-400 hover:text-slate-200'}`}
                        >
                            {tab} Clients
                            {activeTab === tab && (
                                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-shazam-gold" style={{ boxShadow: '0 -2px 10px rgba(210,161,84,0.5)' }}></div>
                            )}
                        </button>
                    ))}
                </div>

                {/* Toolbar */}
                <div className="p-5 flex gap-4 bg-shazam-card/30">
                    <div className="flex-1 relative group">
                        <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-shazam-gold transition-colors" />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
                            placeholder="Search by client name, industry, or email..."
                            className="w-full bg-shazam-dark border border-slate-700 rounded-xl py-2 pl-11 pr-4 text-sm focus:outline-none focus:border-shazam-gold/50 focus:ring-1 focus:ring-shazam-gold/50 transition-all text-slate-200 placeholder-slate-500"
                        />
                    </div>
                    <button className="flex items-center gap-2 px-4 py-2 bg-shazam-dark border border-slate-700 rounded-xl text-slate-300 text-sm hover:border-shazam-gold transition-colors font-medium">
                        <Filter size={16} />
                        <span>Advanced Filters</span>
                    </button>
                </div>

                {/* Data Table */}
                <div className="overflow-x-auto flex-1">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-slate-800/20 text-slate-400 text-xs uppercase">
                            <tr>
                                <th className="px-6 py-4 font-semibold tracking-wider">Client Identity</th>
                                <th className="px-6 py-4 font-semibold tracking-wider text-center">Modules</th>
                                <th className="px-6 py-4 font-semibold tracking-wider text-center">Outputs</th>
                                <th className="px-6 py-4 font-semibold tracking-wider">Financials</th>
                                <th className="px-6 py-4 font-semibold tracking-wider">Status</th>
                                <th className="px-6 py-4 font-semibold tracking-wider text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/50">
                            {paginatedClients.map((client) => (
                                <tr key={client.id} className="hover:bg-slate-800/30 transition-colors group">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 rounded-xl bg-shazam-card border border-slate-700 flex items-center justify-center text-shazam-gold font-bold shadow-inner">
                                                {client.name.charAt(0)}
                                            </div>
                                            <div>
                                                <NavLink to={`/clients/${client.id}`} className="text-white font-medium hover:text-shazam-gold transition-colors text-base block">
                                                    {client.name}
                                                </NavLink>
                                                <span className="text-slate-500 text-xs mt-0.5 block">{client.industry} • {client.contact_email || 'No email'}</span>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-center">
                                        <div className="inline-flex items-center gap-1.5 text-slate-300 bg-slate-800/80 px-3 py-1.5 rounded-lg border border-slate-700">
                                            <BarChart3 size={14} className="text-indigo-400" />
                                            <span className="font-medium">{client.projects_active || 0} Active</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-center">
                                        <div className="inline-flex items-center gap-1.5 text-slate-300 bg-slate-800/80 px-3 py-1.5 rounded-lg border border-slate-700">
                                            <FileText size={14} className="text-emerald-400" />
                                            <span className="font-medium">{client.reports?.length || 0} Generated</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="text-slate-200 font-medium">
                                            ${client.mrr?.toLocaleString() || '0.00'}
                                        </div>
                                        <div className="text-xs text-slate-500">
                                            Monthly Recurring
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`px-2.5 py-1 rounded-md text-xs font-bold uppercase tracking-wide bg-opacity-10 border border-opacity-20 inline-flex items-center gap-1.5
                      ${client.status === 'Active' ? 'bg-emerald-400 text-emerald-400 border-emerald-400' :
                                                client.status === 'Inactive' ? 'bg-slate-500 text-slate-400 border-slate-500' :
                                                    'bg-amber-400 text-amber-500 border-amber-500/50'}`}>
                                            <span className={`w-1.5 h-1.5 rounded-full ${client.status === 'Active' ? 'bg-emerald-400' : client.status === 'Inactive' ? 'bg-slate-400' : 'bg-amber-500'}`}></span>
                                            {client.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center justify-end gap-2">
                                            <NavLink to={`/clients/${client.id}`} className="p-2 text-slate-400 hover:text-shazam-gold hover:bg-shazam-gold/10 rounded-lg transition-colors border border-transparent hover:border-shazam-gold/30">
                                                <Eye size={16} />
                                            </NavLink>
                                            <button
                                                onClick={() => openEditModal(client)}
                                                className="p-2 text-slate-400 hover:text-white hover:bg-slate-700 rounded-lg transition-colors border border-transparent hover:border-slate-600">
                                                <Edit size={16} />
                                            </button>
                                            <button
                                                onClick={() => handleDeleteClient(client.id)}
                                                className="p-2 text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors border border-transparent hover:border-rose-500/30">
                                                <Trash2 size={16} />
                                            </button>
                                            <button className="p-2 text-slate-400 hover:text-white hover:bg-slate-700 rounded-lg transition-colors border border-transparent hover:border-slate-600">
                                                <MoreVertical size={16} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {isLoading && (
                                <tr className="animate-pulse">
                                    <td colSpan={6} className="px-6 py-12 text-center text-slate-500">
                                        <div className="w-6 h-6 border-2 border-shazam-gold border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
                                        Fetching system records...
                                    </td>
                                </tr>
                            )}
                            {!isLoading && paginatedClients.length === 0 && (
                                <tr>
                                    <td colSpan={6} className="px-6 py-12 text-center text-slate-500">
                                        No clients found matching the selected criteria.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination Footer */}
                <div className="p-4 border-t border-slate-800 bg-shazam-card/30 flex items-center justify-between text-sm">
                    <p className="text-slate-400">
                        Showing <span className="font-medium text-white">{filteredClients.length > 0 ? (currentPage - 1) * pageSize + 1 : 0}</span> to <span className="font-medium text-white">{Math.min(currentPage * pageSize, filteredClients.length)}</span> of <span className="font-medium text-white">{filteredClients.length}</span> results
                    </p>
                    <div className="flex gap-1">
                        <button
                            disabled={currentPage === 1}
                            onClick={() => setCurrentPage(prev => prev - 1)}
                            className="p-1 px-3 border border-slate-700 rounded-lg text-slate-400 hover:text-white hover:border-slate-500 disabled:opacity-30 disabled:cursor-not-allowed">
                            Previous
                        </button>
                        {[...Array(totalPages)].map((_, i) => (
                            <button
                                key={i}
                                onClick={() => setCurrentPage(i + 1)}
                                className={`p-1 px-3 rounded-lg font-medium transition-colors ${currentPage === i + 1 ? 'bg-shazam-gold text-shazam-dark' : 'border border-slate-700 text-slate-400 hover:text-white hover:border-slate-500'}`}
                            >
                                {i + 1}
                            </button>
                        ))}
                        <button
                            disabled={currentPage === totalPages || totalPages === 0}
                            onClick={() => setCurrentPage(prev => prev + 1)}
                            className="p-1 px-3 border border-slate-700 rounded-lg text-slate-400 hover:text-white hover:border-slate-500 disabled:opacity-30 disabled:cursor-not-allowed">
                            Next
                        </button>
                    </div>
                </div>

            </div>

            <ClientModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSave={handleSaveClient}
                client={editingClient}
            />

        </div>
    );
};

export default ClientList;
