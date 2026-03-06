import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';
import { UploadCloud, FileText, AlertTriangle, ShieldCheck, Clock, CheckCircle2, Scale, Activity, BrainCircuit, Terminal, ChevronDown } from 'lucide-react';
import { useState, useEffect } from 'react';
import NewAnalysisModal from '../../components/legal/NewAnalysisModal';

// Static types for data structures
interface DashboardData {
    monthly_risk_exposure: any[];
    threat_vectors: any[];
    clause_volumes: any[];
    documents: any[];
    clients: any[];
    stats: {
        risk_index: number;
        nodes_mapped: string;
        anomalies: number;
        reg_apis: number;
    };
}

const KPICard = ({ title, value, icon: Icon, trend, trendUp, bgClass, textClass, detail }: any) => (
    <div className="bg-slate-900/40 backdrop-blur-xl border border-slate-700/50 rounded-xl p-5 relative overflow-hidden group hover:border-shazam-gold/30 hover:shadow-[0_0_20px_rgba(210,161,84,0.1)] transition-all">
        {/* Subtle glowing orb in background */}
        <div className={`absolute -right-8 -top-8 w-32 h-32 ${bgClass} blur-[40px] opacity-10 group-hover:opacity-30 transition-opacity rounded-full z-0 animate-pulse`}></div>

        {/* Top bar with icon */}
        <div className="flex justify-between items-start relative z-10 mb-4">
            <p className="text-slate-400 text-xs font-mono tracking-wider uppercase flex items-center gap-2">
                <span className={`w-1.5 h-1.5 rounded-full ${bgClass} animate-pulse`}></span>
                {title}
            </p>
            <div className={`p-2 rounded-lg bg-slate-800/50 border border-slate-700/50 ${textClass}`}>
                <Icon size={16} />
            </div>
        </div>

        {/* Value */}
        <div className="relative z-10 flex items-baseline gap-2">
            <h3 className="text-3xl font-light text-white font-mono tracking-tight">{value}</h3>
            {detail && <span className="text-xs text-slate-500 font-mono">{detail}</span>}
        </div>

        {/* Footer trend */}
        <div className="mt-4 flex items-center justify-between text-xs relative z-10 border-t border-slate-800/50 pt-3">
            <div className="flex items-center gap-2">
                <Activity size={12} className={trendUp ? 'text-emerald-400' : 'text-rose-400'} />
                <span className={`font-mono ${trendUp ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {trend}
                </span>
            </div>
            <span className="text-slate-500 font-mono text-[10px] uppercase">Lifetime</span>
        </div>
    </div>
);

const LegalDashboard = () => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [selectedClientId, setSelectedClientId] = useState<string>('');
    const [selectedDocumentId, setSelectedDocumentId] = useState<string>('');

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const userStr = localStorage.getItem('user');
                let token = '';
                if (userStr) {
                    const userObj = JSON.parse(userStr);
                    token = userObj.access_token || '';
                }

                let url = '/api/v1/legal/dashboard?';
                const params = new URLSearchParams();
                if (selectedClientId) params.append('client_id', selectedClientId);
                if (selectedDocumentId) params.append('document_id', selectedDocumentId);

                url += params.toString();

                const response = await fetch(url, {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });

                if (response.ok) {
                    const data = await response.json();
                    setDashboardData(data);
                } else {
                    console.error('Failed to fetch dashboard data', response.status);
                }
            } catch (error) {
                console.error('Error fetching dashboard data:', error);
            } finally {
                setIsLoading(false);
            }
        };

        fetchDashboardData();
    }, [selectedClientId, selectedDocumentId]);

    // Reset document filter when client changes
    const handleClientChange = (clientId: string) => {
        setSelectedClientId(clientId);
        setSelectedDocumentId('');
    };

    if (isLoading) {
        return (
            <div className="flex h-[50vh] items-center justify-center">
                <div className="animate-pulse flex flex-col items-center gap-4">
                    <div className="w-10 h-10 border-4 border-shazam-gold border-t-transparent rounded-full animate-spin"></div>
                    <p className="text-slate-400 font-mono text-sm tracking-widest uppercase">Initializing Neural Core...</p>
                </div>
            </div>
        );
    }

    if (!dashboardData) {
        return (
            <div className="flex h-[50vh] items-center justify-center">
                <p className="text-slate-400 font-mono text-sm tracking-widest uppercase">Critical Failure: Unable to sync with Neural Core</p>
            </div>
        );
    }

    const selectedClientName = dashboardData.clients.find(c => c.id === selectedClientId)?.name || 'All Scanned Profiles';
    const stats = dashboardData.stats || { risk_index: 0, nodes_mapped: "0", anomalies: 0, reg_apis: 0 };

    return (
        <div className="space-y-6 max-w-[1400px] mx-auto animate-in fade-in slide-in-from-bottom-4 duration-700 relative z-10">

            {/* Background Grid Effect */}
            <div className="fixed inset-0 pointer-events-none z-[-1]" style={{
                backgroundImage: `linear-gradient(rgba(255, 255, 255, 0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(255, 255, 255, 0.02) 1px, transparent 1px)`,
                backgroundSize: '30px 30px',
                maskImage: 'radial-gradient(ellipse at center, black 20%, transparent 80%)'
            }}></div>

            {/* Page Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end border-b border-slate-800/60 pb-6 gap-6">
                <div className="flex-1">
                    <div className="flex items-center gap-3 mb-1">
                        <Terminal size={18} className="text-shazam-gold" />
                        <h1 className="text-2xl font-semibold text-white tracking-tight">Legal AI Core View</h1>
                    </div>
                    <p className="text-slate-400 text-sm font-mono flex items-center gap-2">
                        <span className="text-emerald-500 animate-pulse">●</span> System Status: Nominal | Mapping {selectedClientName}
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-4 w-full md:w-auto">
                    {/* Client Selector Dropdown */}
                    <div className="relative group min-w-[200px]">
                        <label className="absolute -top-2 left-3 px-1 bg-[#0b0f17] text-[10px] text-slate-500 font-mono z-10">SELECT NEURAL PROFILE</label>
                        <select
                            value={selectedClientId}
                            onChange={(e) => handleClientChange(e.target.value)}
                            className="w-full bg-slate-900/50 border border-slate-700 text-white text-sm font-mono rounded-xl px-4 py-2.5 focus:outline-none focus:border-shazam-gold transition-all appearance-none cursor-pointer group-hover:border-slate-600"
                        >
                            <option value="">All Scanned Profiles</option>
                            {dashboardData.clients.map(client => (
                                <option key={client.id} value={client.id}>{client.name}</option>
                            ))}
                        </select>
                        <ChevronDown size={14} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none group-hover:text-shazam-gold transition-colors" />
                    </div>

                    {/* File Selector Dropdown */}
                    <div className={`relative group min-w-[200px] transition-all duration-300 ${!selectedClientId ? 'opacity-50 pointer-events-none' : 'opacity-100'}`}>
                        <label className="absolute -top-2 left-3 px-1 bg-[#0b0f17] text-[10px] text-slate-500 font-mono z-10">ANALYSIS FILE</label>
                        <select
                            value={selectedDocumentId}
                            onChange={(e) => setSelectedDocumentId(e.target.value)}
                            disabled={!selectedClientId}
                            className="w-full bg-slate-900/50 border border-slate-700 text-white text-sm font-mono rounded-xl px-4 py-2.5 focus:outline-none focus:border-shazam-gold transition-all appearance-none cursor-pointer group-hover:border-slate-600"
                        >
                            <option value="">Aggregate client Data</option>
                            {dashboardData.documents.map(doc => (
                                <option key={doc.id} value={doc.id}>{doc.name}</option>
                            ))}
                        </select>
                        <ChevronDown size={14} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none group-hover:text-shazam-gold transition-colors" />
                    </div>

                    <button
                        onClick={() => setIsModalOpen(true)}
                        className="flex items-center gap-2 bg-shazam-gold/10 hover:bg-shazam-gold/20 text-shazam-gold border border-shazam-gold/30 hover:border-shazam-gold/50 px-5 py-2.5 rounded-xl text-sm font-bold transition-all shadow-lg backdrop-blur-md">
                        <UploadCloud size={16} />
                        <span>Ingest Document</span>
                    </button>
                </div>
            </div>

            {/* KPI HUD */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <KPICard title="Risk Index" value={stats.risk_index} detail="/ 100" icon={ShieldCheck} trend="Live" trendUp={true} bgClass="bg-emerald-500" textClass="text-emerald-400" />
                <KPICard title="Nodes Mapped" value={stats.nodes_mapped} icon={BrainCircuit} trend="Verified" trendUp={true} bgClass="bg-shazam-gold" textClass="text-shazam-gold" />
                <KPICard title="Anomalies detected" value={stats.anomalies} detail="critical" icon={AlertTriangle} trend={stats.anomalies > 0 ? "Active" : "None"} trendUp={stats.anomalies === 0} bgClass="bg-rose-500" textClass="text-rose-400" />
                <KPICard title="Regulation APIs" value={stats.reg_apis} detail="active" icon={Scale} trend="Stable" trendUp={true} bgClass="bg-cyan-500" textClass="text-cyan-400" />
            </div>

            {/* Main Diagnostics Area */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* Risk Trending Chart */}
                <div className="lg:col-span-2 bg-slate-900/40 backdrop-blur-xl border border-slate-700/50 rounded-2xl p-6 relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-4 opacity-10 pointer-events-none">
                        <Activity size={200} />
                    </div>
                    <div className="flex justify-between items-center mb-6 relative z-10 border-b border-slate-800/60 pb-4">
                        <h3 className="font-mono text-sm tracking-widest text-slate-300 uppercase">Risk Exposure Telemetry</h3>
                        <div className="flex gap-2">
                            <span className="px-3 py-1 text-[10px] font-mono border border-slate-700 rounded text-slate-400 hover:text-shazam-gold hover:border-shazam-gold/50 cursor-pointer transition-colors">7D</span>
                            <span className="px-3 py-1 text-[10px] font-mono border border-shazam-gold/50 rounded bg-shazam-gold/10 text-shazam-gold cursor-pointer transition-colors">30D</span>
                        </div>
                    </div>
                    <div className="h-[280px] w-full relative z-10">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={dashboardData.monthly_risk_exposure} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                <defs>
                                    <linearGradient id="colorRisk" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#d2a154" stopOpacity={0.4} />
                                        <stop offset="95%" stopColor="#d2a154" stopOpacity={0.05} />
                                    </linearGradient>
                                    <linearGradient id="colorThreshold" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#ef4444" stopOpacity={0.1} />
                                        <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={true} />
                                <XAxis dataKey="day" stroke="#475569" fontSize={11} fontFamily="monospace" tickLine={false} axisLine={false} />
                                <YAxis stroke="#475569" fontSize={11} fontFamily="monospace" tickLine={false} axisLine={false} />
                                <Tooltip
                                    contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', backdropFilter: 'blur(8px)', borderColor: '#d2a154', borderRadius: '8px', color: '#f8fafc', fontSize: '12px', fontFamily: 'monospace' }}
                                    itemStyle={{ color: '#d2a154' }}
                                />
                                <Area type="monotone" dataKey="score" stroke="#d2a154" strokeWidth={3} fillOpacity={1} fill="url(#colorRisk)" activeDot={{ r: 6, stroke: '#d2a154', strokeWidth: 2, fill: '#0f172a' }} />
                                <Area type="monotone" dataKey="threshold" stroke="#ef4444" strokeWidth={1} strokeDasharray="5 5" fillOpacity={1} fill="url(#colorThreshold)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Radar Chart for Vectors */}
                <div className="bg-slate-900/40 backdrop-blur-xl border border-slate-700/50 rounded-2xl p-6 flex flex-col relative overflow-hidden">
                    <h3 className="font-mono text-sm tracking-widest text-slate-300 uppercase mb-6 border-b border-slate-800/60 pb-4">Threat Vectors</h3>
                    <div className="flex-1 h-[250px] w-full relative z-10">
                        <ResponsiveContainer width="100%" height="100%">
                            <RadarChart cx="50%" cy="50%" outerRadius="70%" data={dashboardData.threat_vectors}>
                                <PolarGrid stroke="#334155" />
                                <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 10, fontFamily: 'monospace' }} />
                                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                                <Radar name="Current Scan" dataKey="A" stroke="#d2a154" strokeWidth={2} fill="#d2a154" fillOpacity={0.3} />
                                <Tooltip
                                    contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', borderColor: '#d2a154', borderRadius: '8px', fontFamily: 'monospace', fontSize: '11px' }}
                                />
                            </RadarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Clause Extraction Bar Chart */}
                <div className="bg-slate-900/40 backdrop-blur-xl border border-slate-700/50 rounded-2xl p-6 lg:col-span-2">
                    <h3 className="font-mono text-sm tracking-widest text-slate-300 uppercase mb-6 border-b border-slate-800/60 pb-4">Clause Pattern Recognition</h3>
                    <div className="h-[250px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={dashboardData.clause_volumes} margin={{ top: 10, right: 10, left: -20, bottom: 0 }} barSize={30}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                                <XAxis dataKey="name" stroke="#475569" fontSize={11} fontFamily="monospace" tickLine={false} axisLine={false} />
                                <YAxis stroke="#475569" fontSize={11} fontFamily="monospace" tickLine={false} axisLine={false} />
                                <Tooltip
                                    cursor={{ fill: 'rgba(30, 41, 59, 0.5)' }}
                                    contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', backdropFilter: 'blur(8px)', borderColor: '#0ea5e9', borderRadius: '8px', color: '#f8fafc', fontFamily: 'monospace', fontSize: '11px' }}
                                    itemStyle={{ color: '#0ea5e9' }}
                                />
                                <Bar dataKey="volume" fill="#0ea5e9" radius={[4, 4, 0, 0]} className="hover:opacity-80 transition-opacity" />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Upload HUD */}
                <div
                    onClick={() => setIsModalOpen(true)}
                    className="bg-slate-900/40 backdrop-blur-xl border border-slate-700/50 border-dashed rounded-2xl p-6 flex flex-col justify-center items-center text-center group cursor-pointer hover:bg-slate-800/60 hover:border-shazam-gold/60 transition-all relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-b from-transparent to-shazam-gold/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>

                    <div className="w-16 h-16 bg-slate-800/80 border border-slate-700 rounded-xl flex items-center justify-center mb-5 group-hover:scale-110 transition-transform duration-500 shadow-inner relative z-10">
                        <div className="absolute inset-0 bg-shazam-gold/20 blur-md rounded-xl opacity-0 group-hover:opacity-100 transition-opacity"></div>
                        <UploadCloud size={24} className="text-shazam-gold relative z-10" />
                    </div>

                    <h3 className="font-mono text-white mb-2 tracking-wide">Initialize Analysis</h3>
                    <p className="text-xs text-slate-400 max-w-[200px] mb-6 font-mono leading-relaxed">
                        Drop neural configuration or document payload here to begin mapping.
                    </p>

                    <button className="px-6 py-2 rounded-lg bg-slate-800 text-slate-300 text-xs font-mono tracking-widest uppercase border border-slate-700 pointer-events-none group-hover:text-shazam-gold group-hover:border-shazam-gold/50 group-hover:bg-shazam-gold/10 transition-all">
                        Execute
                    </button>
                </div>

            </div>

            {/* Neural Ingestion Log */}
            <div className="bg-slate-900/40 backdrop-blur-xl border border-slate-700/50 rounded-2xl overflow-hidden mt-6">
                <div className="p-5 border-b border-slate-700/50 flex justify-between items-center bg-slate-800/30">
                    <h3 className="font-mono text-sm tracking-widest text-slate-300 uppercase flex items-center gap-2">
                        <ListIcon />
                        Ingestion Log
                    </h3>
                    <button className="text-shazam-gold text-xs font-mono uppercase hover:text-shazam-gold-400 transition-colors tracking-widest">Query All</button>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-xs text-left font-mono">
                        <thead className="text-slate-500 bg-slate-900/50 border-b border-slate-700/50 uppercase tracking-widest">
                            <tr>
                                <th className="px-6 py-4 font-medium">Payload ID / Name</th>
                                <th className="px-6 py-4 font-medium">Processing State</th>
                                <th className="px-6 py-4 font-medium">Threat Level</th>
                                <th className="px-6 py-4 font-medium">Nodes</th>
                                <th className="px-6 py-4 font-medium">Timestamp</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/60">
                            {dashboardData.documents.map((doc) => (
                                <tr key={doc.id} className="hover:bg-slate-800/40 transition-colors group cursor-default">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <FileText size={14} className="text-slate-500 group-hover:text-shazam-gold transition-colors" />
                                            <div>
                                                <div className="text-slate-200">{doc.name}</div>
                                                <div className="text-[10px] text-slate-500 mt-0.5">ID: {doc.id.split('-')[0].toUpperCase()}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-2">
                                            {doc.status === 'Analyzed' && <CheckCircle2 size={14} className="text-emerald-500" />}
                                            {doc.status === 'Processing' && <Clock size={14} className="text-amber-500 animate-spin-slow" />}
                                            {doc.status === 'Action Required' && <AlertTriangle size={14} className="text-rose-500 animate-pulse" />}
                                            <span className={doc.status === 'Processing' ? 'text-amber-400' : 'text-slate-300'}>{doc.status}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`px-2 py-1 rounded text-[10px] uppercase tracking-widest border
                                            ${doc.risk === 'Low' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                                                doc.risk === 'High' ? 'bg-rose-500/10 text-rose-400 border-rose-500/20 shadow-[0_0_10px_rgba(244,63,94,0.2)]' :
                                                    'bg-amber-500/10 text-amber-400 border-amber-500/20'}`}>
                                            [{doc.risk}]
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-slate-400">
                                        {doc.nodes}
                                    </td>
                                    <td className="px-6 py-4 text-slate-500">
                                        {doc.timestamp}
                                    </td>
                                </tr>
                            ))}
                            {dashboardData.documents.length === 0 && (
                                <tr>
                                    <td colSpan={5} className="px-6 py-12 text-center text-slate-600 italic">
                                        No payloads ingested in the current cycle.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* New Analysis Modal */}
            <NewAnalysisModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                clientId={selectedClientId}
            />

        </div>
    );
};

const ListIcon = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-slate-500">
        <line x1="8" y1="6" x2="21" y2="6"></line>
        <line x1="8" y1="12" x2="21" y2="12"></line>
        <line x1="8" y1="18" x2="21" y2="18"></line>
        <line x1="3" y1="6" x2="3.01" y2="6"></line>
        <line x1="3" y1="12" x2="3.01" y2="12"></line>
        <line x1="3" y1="18" x2="3.01" y2="18"></line>
    </svg>
)

export default LegalDashboard;
