import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Shield, BrainCircuit, TrendingUp, Search, Bell, User, Users, LogOut, Maximize, Minimize, Image as ImageIcon } from 'lucide-react';
import { useState } from 'react';

const MainLayout = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const [isLoggingOut, setIsLoggingOut] = useState(false);
    const [isFullscreen, setIsFullscreen] = useState(false);

    const toggleFullScreen = () => {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen().catch((err) => {
                console.error(`Error attempting to enable fullscreen: ${err.message}`);
            });
            setIsFullscreen(true);
        } else {
            if (document.exitFullscreen) {
                document.exitFullscreen();
                setIsFullscreen(false);
            }
        }
    };

    const navItems = [
        { name: 'Shazam Legal', path: '/legal', icon: Shield, color: 'text-shazam-gold', bg: 'bg-shazam-gold/10' },
        { name: 'Shazam Adviser', path: '/adviser', icon: BrainCircuit, color: 'text-shazam-gold', bg: 'bg-shazam-gold/10' },
        { name: 'Shazam Marketing', path: '/marketing', icon: TrendingUp, color: 'text-shazam-gold', bg: 'bg-shazam-gold/10' },
        { name: 'Shazam Generator', path: '/generator', icon: ImageIcon, color: 'text-shazam-gold', bg: 'bg-shazam-gold/10' },
        { name: 'Client Management', path: '/clients', icon: Users, color: 'text-indigo-400', bg: 'bg-indigo-400/10' },
    ];

    const handleLogout = async () => {
        setIsLoggingOut(true);
        try {
            await fetch('/api/v1/auth/logout', {
                method: 'POST',
            });
        } catch (error) {
            console.error('Logout error:', error);
        } finally {
            // Always clear local session and redirect
            localStorage.removeItem('user'); // Or whatever auth state you hold
            navigate('/login');
        }
    };

    return (
        <div className="flex h-screen w-full bg-shazam-dark text-slate-200 overflow-hidden font-sans">

            {/* Sidebar */}
            <aside className="w-64 border-r border-slate-800 bg-shazam-card flex flex-col transition-all duration-300">
                <div className="p-6 flex flex-col items-center gap-3">
                    <img
                        src="/logo.png"
                        alt="Shazam Brain"
                        className="w-[130px] h-auto mx-auto mb-5 block rounded-full object-contain shadow-[0_0_30px_rgba(197,160,89,0.2)]"
                        onError={(e) => {
                            e.currentTarget.style.display = 'none';
                            e.currentTarget.nextElementSibling!.classList.remove('hidden');
                        }}
                    />
                    <div className="hidden flex items-center ">
                        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-shazam-gold to-shazam-gold-400 flex items-center justify-center shadow-lg shadow-shazam-gold/20">
                            <BrainCircuit size={20} className="text-shazam-dark" />
                        </div>
                        <h1 className="text-xl font-bold ml-3 bg-clip-text text-transparent bg-gradient-to-r from-shazam-gold to-shazam-gold-400 tracking-tight">
                            Shazam Brain
                        </h1>
                    </div>
                </div>

                <nav className="flex-1 px-4 py-6 space-y-2">
                    {navItems.map((item) => {
                        const isActive = location.pathname.startsWith(item.path);
                        return (
                            <NavLink
                                key={item.name}
                                to={item.path}
                                className={`flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-300 group
                  ${isActive
                                        ? `bg-shazam-gold/10 shadow-[0_0_10px_rgba(210,161,84,0.05)] border border-shazam-gold/20 text-shazam-gold`
                                        : 'text-slate-400 hover:text-shazam-gold hover:bg-slate-800/30'}`}
                            >
                                <div className={`p-2 rounded-lg transition-colors ${isActive ? item.bg : 'group-hover:bg-slate-800'} ${isActive ? item.color : ''}`}>
                                    <item.icon size={18} />
                                </div>
                                <span className="font-medium text-sm">{item.name}</span>
                            </NavLink>
                        );
                    })}
                </nav>

                <div className="p-4 border-t border-slate-800/50 flex flex-col gap-2">
                    <div className="flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-slate-800/30 transition-colors cursor-pointer text-sm text-slate-400">
                        <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center">
                            <User size={14} className="text-slate-300" />
                        </div>
                        <div>
                            <p className="text-slate-200 font-medium">Administrator</p>
                            <p className="text-xs">admin@shazam.ai</p>
                        </div>
                    </div>

                    <button
                        onClick={handleLogout}
                        disabled={isLoggingOut}
                        className="flex items-center gap-3 px-3 py-2 mt-2 rounded-xl text-red-400 hover:text-red-300 hover:bg-red-400/10 transition-colors w-full text-sm font-medium disabled:opacity-50"
                    >
                        <LogOut size={16} />
                        {isLoggingOut ? 'Logging out...' : 'Log out'}
                    </button>
                </div>
            </aside>

            {/* Main Content Area */}
            <main className="flex-1 flex flex-col h-full overflow-hidden bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] bg-blend-soft-light" style={{ backgroundImage: "radial-gradient(ellipse at top right, rgba(210, 161, 84, 0.05), transparent 50%), radial-gradient(ellipse at bottom left, rgba(8, 12, 22, 0.8), transparent 50%)" }}>

                {/* Top Header */}
                <header className="h-16 border-b border-slate-800/50 bg-shazam-card/80 backdrop-blur-md flex items-center justify-between px-8 z-10 sticky top-0">
                    <div className="flex items-center gap-2 text-sm text-slate-400">
                        <span className="font-medium text-slate-300">
                            {navItems.find(n => location.pathname.startsWith(n.path))?.name || 'Dashboard'}
                        </span>
                        <span className="text-slate-600">/</span>
                        <span>Overview</span>
                    </div>

                    <div className="flex items-center gap-4">
                        <div className="relative group">
                            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-shazam-gold transition-colors" />
                            <input
                                type="text"
                                placeholder="Search across modules..."
                                className="w-64 bg-shazam-dark/50 border border-slate-700/50 rounded-full py-1.5 pl-9 pr-4 text-sm focus:outline-none focus:border-shazam-gold/50 focus:ring-1 focus:ring-shazam-gold/50 transition-all text-slate-200 placeholder-slate-500"
                            />
                        </div>
                        <button
                            onClick={toggleFullScreen}
                            className="p-2 rounded-full hover:bg-slate-800 transition-colors relative text-slate-400 hover:text-shazam-gold"
                            title={isFullscreen ? "Exit Fullscreen" : "Enter Fullscreen"}
                        >
                            {isFullscreen ? <Minimize size={18} /> : <Maximize size={18} />}
                        </button>
                        <button className="p-2 rounded-full hover:bg-slate-800 transition-colors relative text-slate-400 hover:text-shazam-gold">
                            <Bell size={18} />
                            <span className="absolute top-1.5 right-2 w-2 h-2 bg-shazam-gold rounded-full border-2 border-shazam-card"></span>
                        </button>
                    </div>
                </header>

                {/* Page Content */}
                <div className="flex-1 overflow-auto p-8 z-0 relative">
                    <Outlet />
                </div>
            </main>
        </div>
    );
};

export default MainLayout;
