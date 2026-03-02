import React, { useState, useEffect } from 'react';
import { X, Save, Building2, Mail, Briefcase, DollarSign, Activity } from 'lucide-react';

interface ClientModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (clientData: any) => Promise<void>;
    client?: any; // If provided, we're editing
}

const ClientModal: React.FC<ClientModalProps> = ({ isOpen, onClose, onSave, client }) => {
    const [formData, setFormData] = useState({
        name: '',
        industry: '',
        status: 'Onboarding',
        mrr: 0,
        contact_email: '',
        projects_active: 0
    });
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (client) {
            setFormData({
                name: client.name || '',
                industry: client.industry || '',
                status: client.status || 'Onboarding',
                mrr: client.mrr || 0,
                contact_email: client.contact_email || '',
                projects_active: client.projects_active || 0
            });
        } else {
            setFormData({
                name: '',
                industry: '',
                status: 'Onboarding',
                mrr: 0,
                contact_email: '',
                projects_active: 0
            });
        }
    }, [client, isOpen]);

    if (!isOpen) return null;

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: name === 'mrr' || name === 'projects_active' ? Number(value) : value
        }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            await onSave(formData);
            onClose();
        } catch (error) {
            console.error('Error saving client:', error);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-shazam-dark/80 backdrop-blur-sm animate-in fade-in duration-300">
            <div className="bg-shazam-dark border border-slate-800 rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl animate-in zoom-in-95 duration-300">
                {/* Header */}
                <div className="px-6 py-4 border-b border-slate-800 flex justify-between items-center bg-shazam-card/30">
                    <h2 className="text-xl font-bold text-white flex items-center gap-2">
                        {client ? 'Edit Client Profile' : 'Onboard New Client'}
                    </h2>
                    <button
                        onClick={onClose}
                        className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-colors"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    <div className="grid grid-cols-1 gap-4">
                        {/* Client Name */}
                        <div className="space-y-1.5">
                            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider ml-1">Client Identity</label>
                            <div className="relative">
                                <Building2 size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                                <input
                                    required
                                    type="text"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    placeholder="Enter company name"
                                    className="w-full bg-shazam-card border border-slate-700 rounded-xl py-2.5 pl-11 pr-4 text-sm focus:outline-none focus:border-shazam-gold/50 focus:ring-1 focus:ring-shazam-gold/50 transition-all text-slate-200"
                                />
                            </div>
                        </div>

                        {/* Industry & Email */}
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-1.5">
                                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider ml-1">Industry</label>
                                <div className="relative">
                                    <Briefcase size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                                    <input
                                        required
                                        type="text"
                                        name="industry"
                                        value={formData.industry}
                                        onChange={handleChange}
                                        placeholder="e.g. Fintech"
                                        className="w-full bg-shazam-card border border-slate-700 rounded-xl py-2.5 pl-11 pr-4 text-sm focus:outline-none focus:border-shazam-gold/50 focus:ring-1 focus:ring-shazam-gold/50 transition-all text-slate-200"
                                    />
                                </div>
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider ml-1">Contact Email</label>
                                <div className="relative">
                                    <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                                    <input
                                        required
                                        type="email"
                                        name="contact_email"
                                        value={formData.contact_email}
                                        onChange={handleChange}
                                        placeholder="poc@company.com"
                                        className="w-full bg-shazam-card border border-slate-700 rounded-xl py-2.5 pl-11 pr-4 text-sm focus:outline-none focus:border-shazam-gold/50 focus:ring-1 focus:ring-shazam-gold/50 transition-all text-slate-200"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* MRR & Projects */}
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-1.5">
                                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider ml-1">Active MRR</label>
                                <div className="relative">
                                    <DollarSign size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                                    <input
                                        required
                                        type="number"
                                        name="mrr"
                                        value={formData.mrr}
                                        onChange={handleChange}
                                        className="w-full bg-shazam-card border border-slate-700 rounded-xl py-2.5 pl-11 pr-4 text-sm focus:outline-none focus:border-shazam-gold/50 focus:ring-1 focus:ring-shazam-gold/50 transition-all text-slate-200"
                                    />
                                </div>
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider ml-1">Active Modules</label>
                                <div className="relative">
                                    <Activity size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                                    <input
                                        required
                                        type="number"
                                        name="projects_active"
                                        value={formData.projects_active}
                                        onChange={handleChange}
                                        className="w-full bg-shazam-card border border-slate-700 rounded-xl py-2.5 pl-11 pr-4 text-sm focus:outline-none focus:border-shazam-gold/50 focus:ring-1 focus:ring-shazam-gold/50 transition-all text-slate-200"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Status */}
                        <div className="space-y-1.5">
                            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider ml-1">Operational Status</label>
                            <select
                                name="status"
                                value={formData.status}
                                onChange={handleChange}
                                className="w-full bg-shazam-card border border-slate-700 rounded-xl py-2.5 px-4 text-sm focus:outline-none focus:border-shazam-gold/50 focus:ring-1 focus:ring-shazam-gold/50 transition-all text-slate-200"
                            >
                                <option value="Active">Active</option>
                                <option value="Onboarding">Onboarding</option>
                                <option value="Inactive">Inactive</option>
                            </select>
                        </div>
                    </div>

                    {/* Footer Actions */}
                    <div className="pt-4 flex gap-3">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 px-4 py-2.5 border border-slate-700 bg-shazam-dark rounded-xl text-slate-300 text-sm hover:border-slate-600 transition-colors font-semibold"
                        >
                            Cancel
                        </button>
                        <button
                            disabled={isSubmitting}
                            type="submit"
                            className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-shazam-gold to-shazam-gold-400 hover:opacity-90 disabled:opacity-50 text-shazam-dark px-4 py-2.5 rounded-xl text-sm font-bold transition-all shadow-[0_0_15px_rgba(210,161,84,0.2)]"
                        >
                            <Save size={18} />
                            <span>{isSubmitting ? 'Saving...' : (client ? 'Update Account' : 'Confirm Onboarding')}</span>
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ClientModal;
