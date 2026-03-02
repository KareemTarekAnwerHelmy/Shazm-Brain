import { useState } from 'react';
import { Image as ImageIcon, Wand2, Settings2, Trash2, Download, Zap, Sparkles, Code2 } from 'lucide-react';

const ShazmGenerator = () => {
    const [prompts, setPrompts] = useState<string>('');
    const [aspectRatio, setAspectRatio] = useState('1:1');
    const [imagesPerPrompt, setImagesPerPrompt] = useState(1);
    const [isGenerating, setIsGenerating] = useState(false);
    const [generatedImages, setGeneratedImages] = useState<{ prompt: string, url: string }[]>([]);

    const [totalPrompts, setTotalPrompts] = useState(0);
    const [completedImages, setCompletedImages] = useState(0);
    const [activeTab, setActiveTab] = useState<'gallery' | 'json'>('gallery');

    const getImageUrl = (url: string) => {
        if (url && url.includes('filemanager.pro-shazmlc.cloud')) {
            return `/api/v1/generator/proxy-image?url=${encodeURIComponent(url)}`;
        }
        return url;
    };

    const handleGenerate = async () => {
        if (!prompts.trim()) return;
        setIsGenerating(true);
        setGeneratedImages([]);

        const promptLines = prompts.split('\n').filter(p => p.trim() !== '');

        try {
            const userStr = localStorage.getItem('user');
            let token = '';
            if (userStr) {
                const userObj = JSON.parse(userStr);
                token = userObj.access_token || '';
            }

            // 1. Start Job
            const startRes = await fetch('/api/v1/generator/start', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    prompts: promptLines,
                    images_per_prompt: imagesPerPrompt,
                    aspect_ratio: aspectRatio
                })
            });

            if (!startRes.ok) throw new Error('Failed to start generation job');

            const jobData = await startRes.json();
            const jobId = jobData.id;

            setTotalPrompts(promptLines.length * imagesPerPrompt);
            setCompletedImages(0);

            // 2. Poll Status
            const pollInterval = setInterval(async () => {
                try {
                    const statusRes = await fetch(`/api/v1/generator/${jobId}`, {
                        headers: {
                            'Authorization': `Bearer ${token}`
                        }
                    });
                    if (!statusRes.ok) return;

                    const statusData = await statusRes.json();

                    if (statusData.images && statusData.images.length > 0) {
                        setGeneratedImages(statusData.images);
                        setCompletedImages(statusData.images.length);
                    }

                    if (statusData.status === 'completed' || statusData.status === 'failed') {
                        clearInterval(pollInterval);
                        setIsGenerating(false);
                    }
                } catch (err) {
                    console.error("Polling error:", err);
                }
            }, 3000);

        } catch (error) {
            console.error("Failed to generate:", error);
            setIsGenerating(false);
            alert("Error starting generation job.");
        }
    };

    const handleDownloadZip = () => {
        if (generatedImages.length === 0) return;
        // @ts-ignore
        const jobId = generatedImages[0].job_id;
        window.open(`/api/v1/generator/${jobId}/download/zip`, '_blank');
    };

    const handleDownloadJson = () => {
        if (generatedImages.length === 0) return;
        // @ts-ignore
        const jobId = generatedImages[0].job_id;
        window.open(`/api/v1/generator/${jobId}/download/json`, '_blank');
    };

    const clearAll = () => {
        if (window.confirm('Are you sure you want to clear all inputs and generated images?')) {
            setPrompts('');
            setGeneratedImages([]);
            setTotalPrompts(0);
            setCompletedImages(0);
        }
    };

    return (
        <div className="flex flex-col gap-6 h-full pb-10">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-shazam-gold to-shazam-gold-400 flex items-center gap-3">
                        <Sparkles className="text-shazam-gold" size={32} />
                        Shazam Generator
                    </h1>
                    <p className="text-slate-400 mt-2">Bulk create stunning images powered by AI. Enter one prompt per line.</p>
                </div>
                {generatedImages.length > 0 && (
                    <button
                        onClick={clearAll}
                        className="flex items-center gap-2 px-4 py-2 rounded-xl text-red-400 hover:text-red-300 hover:bg-red-400/10 transition-colors border border-red-500/20 shadow-lg shadow-red-500/5 group"
                    >
                        <Trash2 size={16} className="group-hover:scale-110 transition-transform" />
                        Clear All
                    </button>
                )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1 min-h-0">
                {/* Left Column: Inputs & Settings */}
                <div className="lg:col-span-1 flex flex-col gap-6 overflow-y-auto" style={{ scrollbarWidth: 'none' }}>
                    {/* Input Area */}
                    <div className="bg-shazam-card/80 backdrop-blur-md rounded-2xl border border-slate-800/50 p-6 shadow-xl shadow-black/20 flex flex-col">
                        <div className="flex items-center gap-2 mb-4">
                            <Zap className="text-shazam-gold" size={20} />
                            <h2 className="text-lg font-semibold text-slate-200">Bulk Prompts</h2>
                        </div>
                        <textarea
                            value={prompts}
                            onChange={(e) => setPrompts(e.target.value)}
                            placeholder="A cybernetic cat in neon city, highly detailed, 4k...&#10;A peaceful landscape with mountains at sunset...&#10;Futuristic flying cars above clouds..."
                            className="w-full flex-1 min-h-[250px] bg-shazam-dark/50 border border-slate-700/50 rounded-xl p-4 text-sm text-slate-200 focus:outline-none focus:border-shazam-gold/50 focus:ring-1 focus:ring-shazam-gold/50 transition-all placeholder-slate-500 resize-none font-sans shadow-inner"
                        ></textarea>
                        <div className="mt-3 flex justify-between items-center text-xs text-slate-500 bg-slate-800/30 py-2 px-4 rounded-lg border border-slate-800">
                            <span className="font-medium text-slate-400">{prompts.split('\n').filter(p => p.trim()).length} prompts detected</span>
                            <span>{prompts.length} characters</span>
                        </div>
                    </div>

                    {/* Settings Area */}
                    <div className="bg-shazam-card/80 backdrop-blur-md rounded-2xl border border-slate-800/50 p-6 shadow-xl shadow-black/20 shrink-0">
                        <div className="flex items-center gap-2 mb-6">
                            <Settings2 className="text-shazam-gold" size={20} />
                            <h2 className="text-lg font-semibold text-slate-200">Generation Settings</h2>
                        </div>

                        <div className="space-y-6">
                            <div>
                                <label className="block text-sm font-medium text-slate-400 mb-3">Aspect Ratio</label>
                                <div className="grid grid-cols-3 gap-3">
                                    {['1:1', '16:9', '9:16'].map(ratio => (
                                        <button
                                            key={ratio}
                                            onClick={() => setAspectRatio(ratio)}
                                            className={`py-2 rounded-xl text-sm font-medium transition-all ${aspectRatio === ratio
                                                ? 'bg-shazam-gold/20 text-shazam-gold border border-shazam-gold/50 shadow-[0_0_15px_rgba(210,161,84,0.15)] ring-1 ring-shazam-gold/30'
                                                : 'bg-shazam-dark/50 text-slate-400 border border-slate-700/50 hover:border-slate-600 hover:bg-slate-800/50'
                                                }`}
                                        >
                                            {ratio}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="pb-4">
                                <label className="block text-sm font-medium text-slate-400 mb-3 flex justify-between items-center">
                                    <span>Images per Prompt</span>
                                    <span className="w-8 h-8 flex items-center justify-center bg-shazam-dark border border-slate-700 rounded-lg text-shazam-gold font-bold shadow-inner">
                                        {imagesPerPrompt}
                                    </span>
                                </label>
                                <input
                                    type="range"
                                    min="1"
                                    max="4"
                                    value={imagesPerPrompt}
                                    onChange={(e) => setImagesPerPrompt(parseInt(e.target.value))}
                                    className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-shazam-gold"
                                    title="Choose between 1 and 4 images"
                                />
                                <div className="flex justify-between text-xs text-slate-500 mt-2 px-1">
                                    <span>1</span>
                                    <span>2</span>
                                    <span>3</span>
                                    <span>4</span>
                                </div>
                            </div>

                            <button
                                onClick={handleGenerate}
                                disabled={isGenerating || !prompts.trim()}
                                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-shazam-gold to-shazam-gold-400 text-shazam-dark font-bold text-lg flex items-center justify-center gap-2 hover:opacity-95 active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_0_20px_rgba(210,161,84,0.3)] hover:shadow-[0_0_25px_rgba(210,161,84,0.5)] group overflow-hidden relative"
                            >
                                <div className="absolute inset-0 bg-white/20 w-1/2 -skew-x-12 -translate-x-full group-hover:translate-x-[250%] transition-transform duration-700 ease-out"></div>
                                {isGenerating ? (
                                    <>
                                        <div className="w-5 h-5 border-2 border-shazam-dark border-t-transparent rounded-full animate-spin"></div>
                                        <span>Generating...</span>
                                    </>
                                ) : (
                                    <>
                                        <Wand2 size={20} className="group-hover:rotate-12 transition-transform" />
                                        <span>Generate Images</span>
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>

                {/* Right Column: Output / Grid */}
                <div className="lg:col-span-2 bg-shazam-card/80 backdrop-blur-md rounded-2xl border border-slate-800/50 p-6 flex flex-col shadow-xl shadow-black/20 min-h-[500px]">
                    <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-6">
                        <div className="flex items-center gap-2 bg-shazam-dark/50 p-1.5 rounded-xl border border-slate-700/50">
                            <button
                                onClick={() => setActiveTab('gallery')}
                                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === 'gallery' ? 'bg-shazam-card text-shazam-gold shadow-md border border-shazam-gold/20' : 'text-slate-400 hover:text-slate-200'
                                    }`}
                            >
                                <ImageIcon size={16} /> Gallery View
                            </button>
                            <button
                                onClick={() => setActiveTab('json')}
                                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === 'json' ? 'bg-shazam-card text-shazam-gold shadow-md border border-shazam-gold/20' : 'text-slate-400 hover:text-slate-200'
                                    }`}
                            >
                                <Code2 size={16} /> JSON API View
                            </button>
                        </div>

                        {(isGenerating || generatedImages.length > 0) && (
                            <div className="ml-auto flex items-center gap-3">
                                {isGenerating && totalPrompts > 0 && (
                                    <span className="text-shazam-gold text-sm font-medium animate-pulse">
                                        Generating... {completedImages} / {totalPrompts}
                                    </span>
                                )}
                                {!isGenerating && generatedImages.length > 0 && (
                                    <>
                                        <span className="text-slate-400 text-sm hidden sm:inline mr-2">{generatedImages.length} generated</span>
                                        <button
                                            onClick={handleDownloadZip}
                                            className="px-3 py-1.5 bg-shazam-dark border border-slate-700 hover:border-shazam-gold/50 rounded-lg text-sm text-slate-300 hover:text-shazam-gold transition-colors shadow-inner flex items-center gap-2"
                                            title="Download ZIP with folders per prompt"
                                        >
                                            <Download size={14} /> ZIP
                                        </button>
                                        <button
                                            onClick={handleDownloadJson}
                                            className="px-3 py-1.5 bg-shazam-dark border border-slate-700 hover:border-shazam-gold/50 rounded-lg text-sm text-slate-300 hover:text-shazam-gold transition-colors shadow-inner flex items-center gap-2"
                                            title="Download JSON manifest of all images"
                                        >
                                            <Download size={14} /> JSON
                                        </button>
                                    </>
                                )}
                            </div>
                        )}
                    </div>

                    {activeTab === 'json' ? (
                        <div className="flex-1 overflow-auto bg-[#0d1117] rounded-xl border border-slate-700/50 p-6 font-mono text-sm text-slate-300 relative group shadow-inner min-h-[400px]">
                            <pre className="whitespace-pre-wrap break-all">
                                {JSON.stringify({
                                    success: true,
                                    total_images: generatedImages.length,
                                    images: generatedImages.map((img, index) => ({ id: index + 1, prompt: img.prompt, url: img.url }))
                                }, null, 2)}
                            </pre>
                            <button
                                onClick={() => {
                                    navigator.clipboard.writeText(JSON.stringify({
                                        success: true,
                                        total_images: generatedImages.length,
                                        images: generatedImages.map((img, index) => ({ id: index + 1, prompt: img.prompt, url: img.url }))
                                    }, null, 2));
                                    alert('JSON copied to clipboard!');
                                }}
                                className="absolute top-4 right-4 bg-shazam-card/80 backdrop-blur-sm border border-slate-700 hover:border-shazam-gold/50 text-slate-400 hover:text-shazam-gold px-3 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-all text-xs flex items-center gap-2"
                            >
                                Copy JSON
                            </button>
                        </div>
                    ) : generatedImages.length === 0 ? (
                        <div className="flex-1 flex flex-col items-center justify-center text-slate-500 border-2 border-dashed border-slate-700/50 rounded-xl bg-shazam-dark/20 relative overflow-hidden group">
                            <div className="absolute inset-0 bg-gradient-to-br from-shazam-gold/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                            <ImageIcon size={64} className="mb-4 text-slate-600 group-hover:text-shazam-gold/50 transition-colors duration-500 drop-shadow-lg" />
                            <p className="text-lg font-medium text-slate-300">Your generated images will appear here</p>
                            <p className="text-sm mt-2 opacity-70">Enter your prompts and unleash the magic</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6 overflow-y-auto pr-2 pb-2" style={{ scrollbarWidth: 'thin' }}>
                            {generatedImages.map((img, idx) => (
                                <div key={idx} className="group relative rounded-xl overflow-hidden border border-slate-700/50 bg-shazam-dark/50 aspect-square transform hover:-translate-y-1 transition-all duration-300 shadow-lg hover:shadow-shazam-gold/20 hover:border-shazam-gold/50">
                                    <div className="absolute inset-0 bg-slate-800 animate-pulse -z-10"></div>
                                    <img
                                        src={getImageUrl(img.url)}
                                        alt={img.prompt}
                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                                        loading="lazy"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-shazam-dark via-shazam-dark/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4">
                                        <p className="text-sm text-slate-200 line-clamp-3 mb-4 font-medium leading-relaxed drop-shadow-md" title={img.prompt}>
                                            "{img.prompt}"
                                        </p>
                                        <div className="flex gap-2">
                                            <button className="flex-1 bg-shazam-gold text-shazam-dark py-2 rounded-lg text-sm font-bold flex items-center justify-center gap-2 hover:bg-shazam-gold-400 transition-colors shadow-lg active:scale-95">
                                                <Download size={16} /> Save
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ShazmGenerator;
