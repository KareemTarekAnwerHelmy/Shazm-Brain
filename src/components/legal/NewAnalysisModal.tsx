import { useState, useEffect } from 'react';
import { X, ChevronRight, ChevronLeft, UploadCloud, BrainCircuit, CheckCircle2 } from 'lucide-react';
import Swal from 'sweetalert2';

const aiStatuses = [
    "Ingesting document texts...",
    "Extracting key clauses and obligations...",
    "Running compliance algorithms...",
    "Cross-referencing liability frameworks...",
    "Identifying critical ambiguities...",
    "Scoring risk tolerance parameters...",
    "Building PDF Report..."
];

const steps = [
    "Company Profile",
    "Purpose of Review",
    "Document Collection",
    "Contract Details",
    "Compliance & Exposure",
    "Risk Tolerance",
    "Operational Context",
    "Specific Questions"
];

const FormInput = ({ label, placeholder, type = "text" }: any) => (
    <div>
        <label className="block text-sm font-medium text-slate-400 mb-2">{label}</label>
        <input
            type={type}
            placeholder={placeholder}
            className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-shazam-gold focus:ring-1 focus:ring-shazam-gold transition-colors placeholder-slate-600"
        />
    </div>
);

const FormSelect = ({ label, options }: any) => (
    <div>
        <label className="block text-sm font-medium text-slate-400 mb-2">{label}</label>
        <select className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-shazam-gold focus:ring-1 focus:ring-shazam-gold transition-colors appearance-none">
            {options.map((opt: string, idx: number) => <option key={idx} value={opt}>{opt}</option>)}
        </select>
    </div>
);

const FormRadioGroup = ({ label, options, name }: any) => (
    <div>
        <label className="block text-sm font-medium text-slate-400 mb-2">{label}</label>
        <div className="flex gap-4">
            {options.map((opt: string, idx: number) => (
                <label key={idx} className="flex items-center gap-2 cursor-pointer group">
                    <input type="radio" name={name} value={opt} className="hidden peer" defaultChecked={idx === 0} />
                    <div className="w-5 h-5 rounded-full border border-slate-600 peer-checked:border-shazam-gold peer-checked:bg-shazam-gold/20 flex items-center justify-center transition-all">
                        <div className="w-2.5 h-2.5 rounded-full bg-shazam-gold opacity-0 peer-checked:opacity-100 transition-opacity"></div>
                    </div>
                    <span className="text-slate-300 group-hover:text-white transition-colors">{opt}</span>
                </label>
            ))}
        </div>
    </div>
);

const FormTextArea = ({ label, placeholder, rows = 3 }: any) => (
    <div>
        <label className="block text-sm font-medium text-slate-400 mb-2">{label}</label>
        <textarea
            rows={rows}
            placeholder={placeholder}
            className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-shazam-gold focus:ring-1 focus:ring-shazam-gold transition-colors placeholder-slate-600 resize-none"
        ></textarea>
    </div>
);

interface Props {
    isOpen: boolean;
    onClose: () => void;
    clientId?: string;
}

const NewAnalysisModal = ({ isOpen, onClose, clientId }: Props) => {
    const [currentStep, setCurrentStep] = useState(0);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [statusIndex, setStatusIndex] = useState(0);
    const [file, setFile] = useState<File | null>(null);

    // Animation loop for AI processing texts
    useEffect(() => {
        if (!isAnalyzing) return;
        setStatusIndex(0);
        const interval = setInterval(() => {
            setStatusIndex(prev => (prev < aiStatuses.length - 1 ? prev + 1 : prev));
        }, 1200); // 1.2s per text
        return () => clearInterval(interval);
    }, [isAnalyzing]);

    if (!isOpen) return null;

    const nextStep = () => setCurrentStep(prev => Math.min(prev + 1, steps.length - 1));
    const prevStep = () => setCurrentStep(prev => Math.max(prev - 1, 0));

    const handleFocusBrain = async () => {
        if (!file) {
            alert("Please upload a file in Step 3 to proceed.");
            setCurrentStep(2);
            return;
        }

        setIsAnalyzing(true);
        try {
            // Get token from localStorage
            const userStr = localStorage.getItem('user');
            let token = '';
            if (userStr) {
                const userObj = JSON.parse(userStr);
                token = userObj.access_token || '';
            }

            // 1. Analyze Document (Gemini)
            const formData = new FormData();
            formData.append('file', file);
            formData.append('contractType', 'General Review');
            formData.append('urgency', 'High');
            formData.append('stage', 'Just Reviewing');
            if (clientId) {
                formData.append('client_id', clientId);
            }

            const analysisResponse = await fetch('/api/v1/analysis/analyze', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`
                },
                body: formData,
            });

            if (!analysisResponse.ok) {
                let errText = await analysisResponse.text();
                try {
                    const errJson = JSON.parse(errText);
                    if (errJson.detail) errText = errJson.detail;
                } catch (e) { /* fallback to raw text */ }

                // Clean the error text from technician jargon
                const cleanError = errText.replace(/Gemini processing error: \d+:|Validation Failed:|Failed to analyze document:/gi, '').trim();

                Swal.fire({
                    title: '<span style="color: #d2a154; font-family: mono;">Analysis Intercepted</span>',
                    html: `<div style="color: #cbd5e1; font-family: sans-serif; line-height: 1.6;">${cleanError}</div>`,
                    icon: 'info',
                    background: '#0b1120',
                    confirmButtonColor: '#d2a154',
                    confirmButtonText: 'Got it',
                    customClass: {
                        popup: 'border border-slate-700/50 rounded-2xl shadow-2xl',
                    }
                });

                setIsAnalyzing(false);
                return;
            }

            const analysisData = await analysisResponse.json();

            // 2. Generate PDF Report using AI data
            const reportResponse = await fetch('/api/v1/analysis/generate-report', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(analysisData),
            });

            if (!reportResponse.ok) throw new Error('Failed to generate report');

            // 3. Download PDF
            const blob = await reportResponse.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'Shazam_Brain_Analysis_Report.pdf';
            document.body.appendChild(a);
            a.click();
            a.remove();
            window.URL.revokeObjectURL(url);
        } catch (error: any) {
            console.error('Error in AI Pipeline:', error);
            alert(`Analysis failed: ${error.message || 'Unknown error'}. Please check the console for details.`);
        } finally {
            setIsAnalyzing(false);
            setCurrentStep(0);
            setFile(null);
            onClose(); // Close the modal once done
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 lg:p-8 bg-black/70 backdrop-blur-md animate-in fade-in duration-200">
            <div className="bg-shazam-dark border border-slate-800 rounded-3xl w-full max-w-4xl max-h-full shadow-2xl overflow-hidden flex flex-col relative" onClick={(e) => e.stopPropagation()}>

                {isAnalyzing ? (
                    <div className="flex flex-col items-center justify-center h-[500px] w-full bg-shazam-dark animate-in fade-in duration-500">
                        {/* Glowing orb background */}
                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                            <div className="w-96 h-96 bg-shazam-gold/5 rounded-full blur-[100px] animate-pulse"></div>
                            <div className="absolute w-64 h-64 bg-indigo-500/5 rounded-full blur-[80px] animate-pulse delay-700"></div>
                        </div>

                        {/* Central Icon */}
                        <div className="relative mb-12">
                            <div className="absolute inset-0 border-2 border-shazam-gold/30 rounded-full animate-[spin_3s_linear_infinite]"></div>
                            <div className="absolute inset-[-10px] border border-slate-700 rounded-full animate-[spin_4s_linear_infinite_reverse]"></div>
                            <div className="w-24 h-24 bg-shazam-card border border-shazam-gold/50 rounded-full flex items-center justify-center shadow-[0_0_30px_rgba(210,161,84,0.3)] relative z-10">
                                <BrainCircuit size={40} className="text-shazam-gold animate-pulse" />
                            </div>
                        </div>

                        {/* Status Text Container */}
                        <div className="h-20 flex flex-col items-center justify-center text-center relative z-10 w-full px-8">
                            <h3 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-shazam-gold to-shazam-gold-400 animate-pulse mb-3">
                                Compiling Actionable Legal Intelligence
                            </h3>

                            {/* Animated text carousel */}
                            <div className="h-6 overflow-hidden w-full flex justify-center">
                                <div
                                    className="transition-transform duration-500 ease-in-out flex flex-col items-center"
                                    style={{ transform: `translateY(-${statusIndex * 24}px)` }}
                                >
                                    {aiStatuses.map((status, idx) => (
                                        <div key={idx} className="h-6 text-slate-400 font-mono text-sm whitespace-nowrap">
                                            &gt; {status}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Progress Bar Container */}
                        <div className="w-64 h-1 bg-slate-800 rounded-full mt-8 overflow-hidden relative z-10">
                            <div
                                className="h-full bg-gradient-to-r from-shazam-gold/50 to-shazam-gold rounded-full transition-all duration-1000 ease-out"
                                style={{ width: `${Math.min(((statusIndex + 1) / aiStatuses.length) * 100, 100)}%` }}
                            ></div>
                        </div>
                    </div>
                ) : (
                    <>
                        {/* Header */}
                        <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-shazam-card/30">
                            <h2 className="text-xl font-bold text-white flex items-center gap-3">
                                <div className="p-2 bg-shazam-gold/10 text-shazam-gold rounded-lg">
                                    <BrainCircuit size={20} />
                                </div>
                                New Legal Analysis
                            </h2>
                            <button onClick={onClose} className="text-slate-400 hover:text-white hover:bg-slate-800 p-2 rounded-lg transition-colors">
                                <X size={20} />
                            </button>
                        </div>

                        <div className="flex flex-1 overflow-hidden">
                            {/* Sidebar Progress */}
                            <div className="hidden md:block w-64 bg-slate-900/50 border-r border-slate-800 p-6 overflow-y-auto">
                                <div className="space-y-6">
                                    {steps.map((step, idx) => (
                                        <div key={idx} className="flex gap-3">
                                            <div className="flex flex-col items-center">
                                                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold transition-colors
                      ${idx < currentStep ? 'bg-emerald-500 text-white' :
                                                        idx === currentStep ? 'bg-shazam-gold text-shazam-dark shadow-[0_0_10px_rgba(210,161,84,0.4)]' :
                                                            'bg-slate-800 text-slate-500'}`}>
                                                    {idx < currentStep ? <CheckCircle2 size={12} /> : idx + 1}
                                                </div>
                                                {idx < steps.length - 1 && (
                                                    <div className={`w-0.5 h-10 mt-2 ${idx < currentStep ? 'bg-emerald-500/50' : 'bg-slate-800'}`}></div>
                                                )}
                                            </div>
                                            <span className={`text-sm mt-0.5 font-medium transition-colors cursor-pointer
                    ${idx < currentStep ? 'text-slate-300' :
                                                    idx === currentStep ? 'text-shazam-gold' :
                                                        'text-slate-600'}`}>{step}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Form Content */}
                            <div className="flex-1 overflow-y-auto p-6 lg:p-8">
                                <div className="max-w-xl mx-auto space-y-8 pb-10">

                                    {/* Step 1: Company Profile */}
                                    {currentStep === 0 && (
                                        <div className="space-y-6 animate-in slide-in-from-right-4 fade-in duration-300">
                                            <h3 className="text-xl font-bold text-white mb-6">1. Company Profile</h3>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                                <FormInput label="Legal Company Name" placeholder="Acme Corporation Ltd." />
                                                <FormSelect label="Legal Structure" options={['LLC', 'Corporation', 'Sole Proprietor', 'Partnership', 'Other']} />
                                            </div>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                                <FormInput label="Country of Registration" placeholder="e.g. United States" />
                                                <FormInput label="Industry / Business Activity" placeholder="e.g. Fintech" />
                                            </div>
                                            <FormInput label="Operating Countries" placeholder="e.g. USA, UK, Canada" />
                                            <FormSelect label="Company Size" options={['1-10 (Under $1M)', '11-50 ($1M-$10M)', '51-200 ($10M-$50M)', '201-1000 ($50M-$250M)', '1000+ ($250M+)']} />
                                            <FormRadioGroup label="Do you have in-house legal counsel?" options={['Yes', 'No']} name="inHouseCounsel" />
                                        </div>
                                    )}

                                    {/* Step 2: Purpose of Legal Review */}
                                    {currentStep === 1 && (
                                        <div className="space-y-6 animate-in slide-in-from-right-4 fade-in duration-300">
                                            <h3 className="text-xl font-bold text-white mb-6">2. Purpose of Legal Review</h3>
                                            <FormSelect label="What do you want analyzed?" options={['Contract', 'Policy', 'Agreement', 'Full Compliance Check', 'Other']} />
                                            <FormSelect label="What is the goal?" options={['Risk Reduction', 'Negotiation prep', 'Audit', 'Investment readiness', 'Dispute defense', 'Routine check']} />
                                            <FormSelect label="Deadline or Urgency Level" options={['Low (Within 2 weeks)', 'Medium (Within 1 week)', 'High (Next 48 hours)', 'Critical (ASAP)']} />
                                        </div>
                                    )}

                                    {/* Step 3: Document Collection */}
                                    {currentStep === 2 && (
                                        <div className="space-y-6 animate-in slide-in-from-right-4 fade-in duration-300">
                                            <h3 className="text-xl font-bold text-white mb-6">3. Document Collection</h3>

                                            <div>
                                                <label className="block border-2 border-dashed border-slate-700 rounded-2xl p-10 flex flex-col items-center justify-center text-center hover:bg-slate-800/30 hover:border-shazam-gold transition-colors cursor-pointer group bg-slate-900/50">
                                                    <input
                                                        type="file"
                                                        accept="application/pdf"
                                                        className="hidden"
                                                        onChange={(e) => {
                                                            if (e.target.files && e.target.files[0]) {
                                                                setFile(e.target.files[0]);
                                                            }
                                                        }}
                                                    />
                                                    <div className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center mb-5 group-hover:scale-110 transition-transform shadow-inner">
                                                        <UploadCloud size={32} className="text-shazam-gold" />
                                                    </div>
                                                    <p className="text-white font-medium text-lg mb-2">
                                                        {file ? file.name : "Drag and drop documents here"}
                                                    </p>
                                                    <p className="text-sm text-slate-400 mb-6 max-w-xs">
                                                        {file ? "File selected successfully." : "Upload Contracts, Policies, NDAs, Permits, or Annexes (PDF only)."}
                                                    </p>
                                                    <div className="px-5 py-2.5 rounded-full bg-shazam-card text-slate-300 text-sm font-medium border border-slate-700 group-hover:text-shazam-gold group-hover:border-shazam-gold transition-colors">
                                                        {file ? "Change File" : "Browse Files"}
                                                    </div>
                                                </label>
                                            </div>

                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
                                                <FormRadioGroup label="Are these the latest signed versions?" options={['Yes', 'No']} name="latestSigned" />
                                                <FormInput label="Are any missing or unsigned?" placeholder="Details if applicable..." />
                                            </div>
                                        </div>
                                    )}

                                    {/* Step 4: Contract Details */}
                                    {currentStep === 3 && (
                                        <div className="space-y-6 animate-in slide-in-from-right-4 fade-in duration-300">
                                            <h3 className="text-xl font-bold text-white mb-6">4. Contract Details</h3>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                                <FormSelect label="Contract Type" options={['Vendor', 'Employment', 'Partnership', 'Lease', 'NDA', 'MSA', 'Other']} />
                                                <FormInput label="Counterparty Name" placeholder="e.g. Stark Industries" />
                                            </div>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                                <FormInput label="Contract Value" placeholder="e.g. $150,000" />
                                                <FormInput label="Governing Law / Jurisdiction" placeholder="e.g. Delaware, US" />
                                            </div>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                                <FormInput label="Start Date" type="date" />
                                                <FormInput label="End Date" type="date" />
                                            </div>
                                            <FormInput label="Renewal Terms" placeholder="e.g. Auto-renews annually" />
                                            <FormInput label="Termination Terms" placeholder="e.g. 30 days written notice" />
                                            <FormInput label="Penalties or Liabilities" placeholder="e.g. Capped at contract value" />
                                            <FormTextArea label="Disputes or concerns already known" placeholder="Describe any existing friction or known issues..." />
                                        </div>
                                    )}

                                    {/* Step 5: Compliance & Regulatory Exposure */}
                                    {currentStep === 4 && (
                                        <div className="space-y-6 animate-in slide-in-from-right-4 fade-in duration-300">
                                            <h3 className="text-xl font-bold text-white mb-6">5. Compliance & Regulatory Exposure</h3>
                                            <FormInput label="Which regulations apply to your business?" placeholder="e.g. GDPR, HIPAA, local labor laws..." />
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                                <FormRadioGroup label="Do you handle personal data?" options={['Yes', 'No']} name="personalData" />
                                                <FormRadioGroup label="Do you store financial info?" options={['Yes', 'No']} name="financialInfo" />
                                            </div>
                                            <FormTextArea label="Any previous fines, audits, or legal disputes?" placeholder="Describe past issues..." />
                                            <FormTextArea label="Any active lawsuits or claims?" placeholder="List any ongoing legal action against the company..." />
                                        </div>
                                    )}

                                    {/* Step 6: Risk Tolerance & Priorities */}
                                    {currentStep === 5 && (
                                        <div className="space-y-6 animate-in slide-in-from-right-4 fade-in duration-300">
                                            <h3 className="text-xl font-bold text-white mb-6">6. Risk Tolerance & Priorities</h3>
                                            <FormSelect label="What matters most?" options={['Legal safety (minimize all risk)', 'Speed (close deal fast)', 'Cost reduction', 'Growth / flexibility']} />
                                            <FormSelect label="Preferred Risk Level" options={['Low (Conservative)', 'Medium (Balanced)', 'Aggressive (Accept risk)']} />
                                            <FormTextArea label="Clauses you are most concerned about" placeholder="e.g. IP ownership, liability caps, exclusivity..." />
                                            <FormTextArea label="Any must-have or non-negotiable terms?" placeholder="Dealbreakers..." />
                                        </div>
                                    )}

                                    {/* Step 7: Operational Context */}
                                    {currentStep === 6 && (
                                        <div className="space-y-6 animate-in slide-in-from-right-4 fade-in duration-300">
                                            <h3 className="text-xl font-bold text-white mb-6">7. Operational Context</h3>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                                <FormInput label="Number of Employees" type="number" placeholder="e.g. 150" />
                                                <FormInput label="Use of Contractors/Freelancers" placeholder="e.g. 20% of workforce" />
                                            </div>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                                <FormRadioGroup label="International transactions?" options={['Yes', 'No']} name="intlTrans" />
                                                <FormRadioGroup label="Vendors handling data?" options={['Yes', 'No']} name="vendorData" />
                                            </div>
                                            <FormInput label="Insurance Coverage Type" placeholder="e.g. Cyber liability, General Errors & Omissions..." />
                                        </div>
                                    )}

                                    {/* Step 8: Specific Legal Questions */}
                                    {currentStep === 7 && (
                                        <div className="space-y-6 animate-in slide-in-from-right-4 fade-in duration-300">
                                            <h3 className="text-xl font-bold text-white mb-6">8. Specific Legal Questions</h3>
                                            <FormTextArea label="What specific issues or doubts do you want answered?" placeholder="Ask the AI directly..." rows={4} />
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                                <FormRadioGroup label="Current Stage" options={['Negotiating', 'Just Reviewing']} name="stage" />
                                                <FormRadioGroup label="Want clause rewriting suggestions?" options={['Yes', 'No']} name="rewrite" />
                                                <FormRadioGroup label="Want risk scoring and compliance gaps?" options={['Yes', 'No']} name="scoring" />
                                            </div>
                                        </div>
                                    )}

                                </div>
                            </div>
                        </div>

                        {/* Footer Actions */}
                        <div className="p-6 border-t border-slate-800 bg-shazam-card/50 flex justify-between items-center">
                            <button
                                onClick={prevStep}
                                disabled={currentStep === 0}
                                className={`px-5 py-2.5 rounded-xl text-sm font-medium flex items-center gap-2 transition-colors
              ${currentStep === 0 ? 'text-slate-600 cursor-not-allowed' : 'text-slate-300 hover:text-white hover:bg-slate-800'}`}
                            >
                                <ChevronLeft size={16} /> Back
                            </button>

                            <div className="flex gap-3">
                                <button onClick={onClose} className="px-5 py-2.5 rounded-xl text-sm font-medium text-slate-400 hover:text-white transition-colors">
                                    Cancel
                                </button>
                                {currentStep < steps.length - 1 ? (
                                    <button
                                        onClick={nextStep}
                                        className="px-6 py-2.5 rounded-xl text-sm font-bold bg-shazam-card border border-shazam-gold/50 text-shazam-gold hover:bg-shazam-gold/10 transition-colors flex items-center gap-2"
                                    >
                                        Next Step <ChevronRight size={16} />
                                    </button>
                                ) : (
                                    <button
                                        onClick={handleFocusBrain}
                                        className="px-6 py-2.5 rounded-xl text-sm font-bold bg-gradient-to-r from-shazam-gold to-shazam-gold-400 text-shazam-dark hover:opacity-90 shadow-[0_0_15px_rgba(210,161,84,0.2)] transition-all flex items-center gap-2"
                                    >
                                        <BrainCircuit size={18} /> Focus Legal Brain
                                    </button>
                                )}
                            </div>
                        </div>

                    </>
                )}
            </div>
        </div>
    );
};

export default NewAnalysisModal;
