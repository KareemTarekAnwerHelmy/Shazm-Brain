import { ArrowLeft, Download, FileText, BrainCircuit, Shield, TrendingUp, Filter, ExternalLink } from 'lucide-react';
import { NavLink, useParams } from 'react-router-dom';
import { useState, useEffect } from 'react';

interface Report {
    id: string;
    title: string;
    module: string;
    size_mb: number;
    file_type: string;
    created_at: string;
}

interface Client {
    id: string;
    name: string;
    industry: string;
    status: string;
    mrr: number;
    contact_email: string;
    projects_active: number;
    reports: Report[];
}

const ClientDetails = () => {
    const { id } = useParams<{ id: string }>();
    const [client, setClient] = useState<Client | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchClient = async () => {
            try {
                const userStr = localStorage.getItem('user');
                let token = '';
                if (userStr) {
                    const userObj = JSON.parse(userStr);
                    token = userObj.access_token || '';
                }

                const response = await fetch(`/api/v1/clients/${id}`, {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });

                if (response.ok) {
                    const data = await response.json();
                    setClient(data);
                } else {
                    console.error('Failed to fetch client details', response.status);
                }
            } catch (error) {
                console.error('Error fetching client details:', error);
            } finally {
                setIsLoading(false);
            }
        };

        if (id) {
            fetchClient();
        }
    }, [id]);

    if (isLoading) {
        return (
            <div className="flex h-[50vh] items-center justify-center">
                <div className="animate-pulse flex flex-col items-center gap-4">
                    <div className="w-10 h-10 border-4 border-shazam-gold border-t-transparent rounded-full animate-spin"></div>
                    <p className="text-slate-400 font-mono text-sm tracking-widest uppercase">Loading Client Profile...</p>
                </div>
            </div>
        );
    }

    if (!client) {
        return (
            <div className="flex h-[50vh] items-center justify-center">
                <p className="text-slate-400 font-mono text-sm tracking-widest uppercase">Client Not Found or Permission Denied</p>
            </div>
        );
    }

    return (
        <div className="space-y-6 max-w-7xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">

            {/* Navigation & Header */}
            <div className="flex items-center gap-4 mb-2">
                <NavLink to="/clients" className="p-2 bg-shazam-dark border border-slate-800 rounded-lg text-slate-400 hover:text-shazam-gold hover:border-shazam-gold transition-colors">
                    <ArrowLeft size={18} />
                </NavLink>
                <div>
                    <h1 className="text-2xl font-bold text-white flex items-center gap-3">
                        {client.name}
                        <span className={`px-2.5 py-0.5 rounded-md text-xs font-semibold border align-middle 
                            ${client.status === 'Active' ? 'bg-emerald-400/10 text-emerald-400 border-emerald-400/20' :
                                client.status === 'Inactive' ? 'bg-slate-500/10 text-slate-400 border-slate-500/20' :
                                    'bg-amber-400/10 text-amber-500 border-amber-500/20'}`}>
                            {client.status}
                        </span>
                    </h1>
                    <p className="text-slate-400 text-sm mt-1">Client ID: {client.id.split('-')[0].toUpperCase()} • Enterprise Subscription</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* Left Column: Profile & Stats */}
                <div className="space-y-6 lg:col-span-1">
                    {/* Company Profile Card */}
                    <div className="bg-shazam-dark border border-slate-800 rounded-3xl p-6 relative overflow-hidden">
                        <div className="absolute right-0 top-0 w-32 h-32 bg-shazam-gold/5 blur-3xl rounded-full"></div>
                        <h3 className="font-semibold text-white mb-4 relative z-10">Company Profile</h3>

                        <div className="space-y-4 relative z-10">
                            <div>
                                <p className="text-xs text-slate-500 uppercase tracking-wider font-semibold mb-1">Industry</p>
                                <p className="text-slate-200">{client.industry}</p>
                            </div>
                            <div>
                                <p className="text-xs text-slate-500 uppercase tracking-wider font-semibold mb-1">Primary Contact</p>
                                <p className="text-slate-200">{client.contact_email || 'No email provided'}</p>
                            </div>
                            <div className="pt-4 border-t border-slate-800">
                                <button className="w-full py-2 bg-shazam-card border border-slate-700 rounded-xl text-sm font-medium text-slate-300 hover:text-shazam-gold hover:border-shazam-gold transition-colors flex justify-center items-center gap-2">
                                    Edit Profile <ExternalLink size={14} />
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Module Usage Breakdown */}
                    <div className="bg-shazam-dark border border-slate-800 rounded-3xl p-6">
                        <h3 className="font-semibold text-white mb-4">Module Utilization</h3>
                        <div className="space-y-3">
                            <div className="flex items-center justify-between p-3 rounded-xl bg-shazam-card border border-slate-800/50">
                                <div className="flex items-center gap-3">
                                    <div className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-400">
                                        <Shield size={16} />
                                    </div>
                                    <span className="text-sm text-slate-200">Legal Brain</span>
                                </div>
                                <span className="text-sm font-bold text-white">45%</span>
                            </div>

                            <div className="flex items-center justify-between p-3 rounded-xl bg-shazam-card border border-slate-800/50">
                                <div className="flex items-center gap-3">
                                    <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400">
                                        <TrendingUp size={16} />
                                    </div>
                                    <span className="text-sm text-slate-200">Marketing Brain</span>
                                </div>
                                <span className="text-sm font-bold text-white">35%</span>
                            </div>

                            <div className="flex items-center justify-between p-3 rounded-xl bg-shazam-card border border-slate-800/50">
                                <div className="flex items-center gap-3">
                                    <div className="p-1.5 rounded-lg bg-amber-500/10 text-amber-400">
                                        <BrainCircuit size={16} />
                                    </div>
                                    <span className="text-sm text-slate-200">Adviser Brain</span>
                                </div>
                                <span className="text-sm font-bold text-white">20%</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Column: PDF Reports Repository */}
                <div className="lg:col-span-2">
                    <div className="bg-shazam-dark border border-slate-800 rounded-3xl h-full flex flex-col overflow-hidden">

                        <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-shazam-card/30">
                            <h3 className="font-semibold text-white">Generated Output Reports</h3>
                            <div className="flex gap-2">
                                <button className="p-2 border border-slate-700 rounded-lg text-slate-400 hover:text-shazam-gold transition-colors">
                                    <Filter size={16} />
                                </button>
                                <div className="relative">
                                    <input
                                        type="text"
                                        placeholder="Search documents..."
                                        className="w-48 bg-shazam-dark border border-slate-700 rounded-lg py-1.5 px-3 text-sm focus:outline-none focus:border-shazam-gold/50 text-slate-200 placeholder-slate-500"
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="flex-1 overflow-auto p-6">
                            <div className="space-y-3">
                                {client.reports.length === 0 && (
                                    <div className="text-center p-8 text-slate-500">
                                        No reports have been generated for this client yet.
                                    </div>
                                )}
                                {client.reports.map((report) => (
                                    <div key={report.id} className="flex items-center justify-between p-4 rounded-2xl border border-slate-800 bg-shazam-card/50 hover:bg-shazam-card hover:border-slate-700 transition-colors group">
                                        <div className="flex items-center gap-4">
                                            <div className={`p-3 rounded-xl ${report.module.includes('Legal') ? 'bg-indigo-500/10 text-indigo-400' :
                                                report.module.includes('Marketing') ? 'bg-emerald-500/10 text-emerald-400' :
                                                    'bg-amber-500/10 text-amber-400'
                                                }`}>
                                                <FileText size={24} />
                                            </div>
                                            <div>
                                                <h4 className="text-slate-200 font-medium group-hover:text-shazam-gold transition-colors">{report.title}</h4>
                                                <div className="flex items-center gap-3 mt-1 text-xs text-slate-500">
                                                    <span className={`font-semibold ${report.module.includes('Legal') ? 'text-indigo-400/70' :
                                                        report.module.includes('Marketing') ? 'text-emerald-400/70' :
                                                            'text-amber-400/70'
                                                        }`}>{report.module}</span>
                                                    <span>•</span>
                                                    <span>{new Date(report.created_at).toLocaleDateString()}</span>
                                                    <span>•</span>
                                                    <span>{report.size_mb} MB</span>
                                                </div>
                                            </div>
                                        </div>

                                        <button className="flex items-center gap-2 px-4 py-2 bg-shazam-dark border border-slate-700 rounded-xl text-sm font-medium text-slate-300 hover:text-shazam-dark hover:bg-shazam-gold hover:border-shazam-gold transition-all shadow-sm">
                                            <Download size={16} />
                                            <span>{report.file_type}</span>
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>

                    </div>
                </div>

            </div>
        </div>
    );
};

export default ClientDetails;
