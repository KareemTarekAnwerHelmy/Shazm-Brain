
import { TrendingUp, Loader2 } from 'lucide-react';
import { useState, useEffect } from 'react';

interface ModuleStatus {
    name: string;
    status: string;
    phase: string;
    description: string;
    progress: number;
}

const MarketingDashboard = () => {
    const [module, setModule] = useState<ModuleStatus | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStatus = async () => {
            try {
                const userStr = localStorage.getItem('user');
                let token = '';
                if (userStr) {
                    const userObj = JSON.parse(userStr);
                    token = userObj.access_token || '';
                }

                const response = await fetch('/api/v1/modules/Marketing Brain', {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });
                if (response.ok) {
                    const data = await response.json();
                    setModule(data);
                }
            } catch (err) {
                console.error("Failed to fetch module status:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchStatus();
    }, []);

    if (loading) {
        return (
            <div className="h-full flex items-center justify-center">
                <Loader2 className="animate-spin text-emerald-500" size={32} />
            </div>
        );
    }

    if (!module) return null;

    return (
        <div className="h-full flex flex-col items-center justify-center text-center max-w-md mx-auto animate-in fade-in zoom-in duration-500">
            <div className="w-20 h-20 mb-6 rounded-2xl bg-gradient-to-br from-emerald-400/20 to-teal-500/20 flex items-center justify-center border border-emerald-500/30 shadow-lg shadow-emerald-500/10 relative">
                <div className="absolute inset-0 bg-emerald-500/10 blur-xl rounded-full animate-pulse"></div>
                <TrendingUp size={40} className="text-emerald-400 relative z-10" />
            </div>
            <h2 className="text-3xl font-bold text-white mb-1">Shazam {module.name}</h2>
            <div className="flex items-center gap-2 mb-4">
                <span className="px-2 py-0.5 rounded text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-mono uppercase tracking-widest">{module.phase}</span>
                <span className="text-slate-500 font-mono text-[10px] tracking-widest uppercase">[{module.status}]</span>
            </div>
            <p className="text-slate-400 mb-8 leading-relaxed">
                {module.description}
            </p>

            <div className="w-full bg-slate-800/50 rounded-full h-1.5 mb-8 overflow-hidden border border-slate-700/50">
                <div
                    className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-all duration-1000 ease-out"
                    style={{ width: `${module.progress}%` }}
                ></div>
            </div>

            <button className="px-6 py-2.5 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors text-sm font-medium border border-slate-700">
                Learn More
            </button>
        </div>
    );
};

export default MarketingDashboard;
