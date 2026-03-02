import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const Login = () => {
    const [isLoading, setIsLoading] = useState(false);
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState<string | null>(null);
    const navigate = useNavigate();

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError(null);

        try {
            const formData = new URLSearchParams();
            formData.append('username', username);
            formData.append('password', password);

            const response = await fetch('/api/v1/auth/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
                body: formData,
            });

            const data = await response.json();

            if (response.ok) {
                // Login successful
                console.log('Login Success:', data);
                // Save user session to localStorage
                localStorage.setItem('user', JSON.stringify(data));
                navigate('/legal');
            } else {
                // Login failed
                let errorMessage = 'Login failed. Please check your credentials.';
                if (typeof data.detail === 'string') {
                    errorMessage = data.detail;
                } else if (Array.isArray(data.detail) && data.detail.length > 0) {
                    errorMessage = data.detail[0].msg || JSON.stringify(data.detail);
                }
                setError(errorMessage);
            }
        } catch (err) {
            console.error('Login Error:', err);
            setError('Unable to connect to the server. Please try again later.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div
            className="min-h-screen flex items-center justify-center bg-[#0b1120] font-sans selection:bg-shazam-gold/30 p-4"
        >
            <div className="w-full max-w-[400px] bg-[#0f172a] border !border-shazam-gold/60 rounded-2xl p-8 shadow-[0_10px_40px_rgba(0,0,0,0.5)] animate-in zoom-in-95 fade-in duration-500 relative overflow-hidden">

                {/* Top Inner Glow */}
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-shazam-gold to-transparent opacity-50"></div>

                {/* Content */}
                <div className="flex flex-col items-center mb-8">
                    {/* Glowing Logo */}
                    <div className="relative mb-6">
                        <div className="absolute inset-0 bg-shazam-gold/30 blur-xl rounded-full scale-110"></div>
                        <img
                            src="/logo.png"
                            alt="Shazam Brain Logo"
                            className="w-24 h-24 rounded-full border border-shazam-gold/30 shadow-[0_0_30px_rgba(210,161,84,0.4)] relative z-10 object-cover"
                        />
                    </div>
                    <h1 className="text-2xl font-bold text-shazam-gold mb-2">Login</h1>
                    <p className="text-[#94a3b8] text-sm text-center">Enter your username and password to continue</p>
                </div>

                {error && (
                    <div className="mb-6 bg-red-500/10 border border-red-500/50 text-red-500 text-sm p-3 rounded-lg text-center animate-in fade-in">
                        {error}
                    </div>
                )}

                <form onSubmit={handleLogin} className="space-y-6">
                    <div className="space-y-4">
                        <div className="space-y-2">
                            <label className="block text-sm font-bold text-white text-left">Username</label>
                            <input
                                type="text"
                                required
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                placeholder="Enter Username (e.g. Administrator)"
                                className="w-full bg-[#080c16] border border-slate-700/80 rounded-xl py-3.5 px-4 text-white placeholder-slate-500 focus:outline-none focus:border-shazam-gold focus:ring-1 focus:ring-shazam-gold transition-all text-left"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="block text-sm font-bold text-white text-left">Password</label>
                            <input
                                type="password"
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="••••••••"
                                className="w-full bg-[#080c16] border border-slate-700/80 rounded-xl py-3.5 px-4 text-white placeholder-slate-500 focus:outline-none focus:border-shazam-gold focus:ring-1 focus:ring-shazam-gold transition-all text-left"
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full mt-2 bg-[#cca35e] hover:bg-[#b89150] text-[#080c16] font-extrabold text-base py-3.5 rounded-xl transition-all shadow-lg active:scale-[0.98] disabled:opacity-70 disabled:active:scale-100 disabled:cursor-wait"
                    >
                        {isLoading ? 'Authenticating...' : 'Login'}
                    </button>
                </form>

            </div>
        </div>
    );
};

export default Login;
