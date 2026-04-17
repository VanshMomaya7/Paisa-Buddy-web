"use client";
import React, { useState } from 'react';
import useAuthStore from '../store/useAuthStore';
import { FileText, Search, Sparkles, CheckCircle2, AlertCircle, Info, ArrowLeft, RefreshCcw, LayoutGrid, ListChecks, ShieldAlert } from 'lucide-react';
import { useRouter } from 'next/navigation';

const INTENTS = [
    "Vehicle Loan (Bike/Scooter)",
    "Personal Loan for Emergencies",
    "ITR Filing (Tax Returns)",
    "Health Insurance Application",
    "Life Insurance Application",
    "Credit Card Application",
    "Bank Account Opening",
    "Home Rent Agreement"
];

const PROFILE_TYPES = [
    "Delivery Partner (Gig Worker)",
    "Freelancer / Self-Employed",
    "Contract Employee",
    "Salaried Professional"
];

const LEVEL_COLORS = {
    High: "text-rose-500 bg-rose-50 border-rose-100",
    Medium: "text-amber-500 bg-amber-50 border-amber-100",
    Low: "text-emerald-500 bg-emerald-50 border-emerald-100"
};

const DocumentAssistant = () => {
    const { user } = useAuthStore();
    const router = useRouter();
    const [profileType, setProfileType] = useState(PROFILE_TYPES[0]);
    const [intent, setIntent] = useState(INTENTS[0]);
    const [loading, setLoading] = useState(false);
    const [analysis, setAnalysis] = useState(null);

    const handleAnalyze = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/document-analysis', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ profileType, intent }),
            });
            const data = await res.json();
            setAnalysis(data);
        } catch (e) {
            console.error(e);
            alert("Analysis failed. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#FAFAF7] text-[#1E3A2F] font-sans md:ml-64">
            <div className="p-8 max-w-6xl mx-auto">
                {/* Header */}
                <header className="flex justify-between items-center mb-10">
                    <div className="flex items-center gap-4">
                        <button onClick={() => router.push('/agents')}
                            className="w-10 h-10 bg-white border border-[#CFE3D8] rounded-full flex items-center justify-center hover:bg-[#E6EFEA] transition-colors shadow-sm">
                            <ArrowLeft size={20} />
                        </button>
                        <div>
                            <h1 className="text-3xl font-black uppercase tracking-tight">Document Assistant</h1>
                            <p className="text-xs text-gray-400 font-bold uppercase tracking-widest mt-0.5">Automated Documentation Strategist</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="bg-[#1E3A2F] text-white px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center gap-2 shadow-lg shadow-emerald-900/10">
                            <Sparkles size={12} className="text-emerald-400" /> Agentic AI active
                        </div>
                    </div>
                </header>

                <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                    {/* Sidebar Configuration */}
                    <div className="lg:col-span-1 space-y-6">
                        <div className="bg-white rounded-[32px] p-6 border border-[#CFE3D8] shadow-sm">
                            <h3 className="text-sm font-bold uppercase tracking-widest text-gray-400 mb-6">Configuration</h3>
                            
                            <div className="space-y-6">
                                <div>
                                    <label className="text-[10px] font-black uppercase tracking-widest text-[#1E3A2F]/60 mb-2 block">Your Profile</label>
                                    <div className="space-y-2">
                                        {PROFILE_TYPES.map(p => (
                                            <button key={p} onClick={() => setProfileType(p)}
                                                className={`w-full text-left px-4 py-3 rounded-xl text-xs font-bold transition-all border ${profileType === p ? 'bg-[#1E3A2F] text-white border-[#1E3A2F]' : 'bg-[#FAFAF7] text-gray-400 border-[#CFE3D8] hover:border-[#1E3A2F]/30'}`}>
                                                {p}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div>
                                    <label className="text-[10px] font-black uppercase tracking-widest text-[#1E3A2F]/60 mb-2 block">Application Intent</label>
                                    <select value={intent} onChange={(e) => setIntent(e.target.value)}
                                        className="w-full bg-[#FAFAF7] border border-[#CFE3D8] rounded-xl px-4 py-3 text-xs font-bold focus:outline-none focus:border-[#1E3A2F] appearance-none">
                                        {INTENTS.map(i => <option key={i} value={i}>{i}</option>)}
                                    </select>
                                </div>

                                <button onClick={handleAnalyze} disabled={loading}
                                    className="w-full py-4 bg-[#1E3A2F] text-white rounded-2xl text-xs font-black uppercase tracking-widest shadow-xl hover:bg-[#2A4D3F] transition-all flex items-center justify-center gap-2 disabled:opacity-70 group">
                                    {loading ? <RefreshCcw size={16} className="animate-spin" /> : <><Search size={16} /> Run Analysis</>}
                                </button>
                            </div>
                        </div>

                        {/* Quick Hint */}
                        <div className="bg-emerald-50 rounded-[32px] p-6 border border-emerald-100">
                            <div className="flex items-center gap-2 text-emerald-700 mb-3">
                                <Info size={16} />
                                <span className="text-[10px] font-black uppercase tracking-widest">Expert Tip</span>
                            </div>
                            <p className="text-xs text-emerald-800/80 font-medium leading-relaxed italic">
                                "Gig workers often benefit by providing 12 months of bank statements instead of 6 to show income stability across seasons."
                            </p>
                        </div>
                    </div>

                    {/* Main Analysis Area */}
                    <div className="lg:col-span-3 space-y-8">
                        {!analysis && !loading && (
                            <div className="h-full flex flex-col items-center justify-center py-20 bg-white rounded-[48px] border-2 border-dashed border-[#CFE3D8]">
                                <div className="w-20 h-20 bg-[#FAFAF7] rounded-full flex items-center justify-center mb-6">
                                    <FileText size={40} className="text-[#CFE3D8]" />
                                </div>
                                <h2 className="text-xl font-black text-[#1E3A2F] mb-2">Ready for Strategy?</h2>
                                <p className="text-sm text-gray-400 font-medium max-w-xs text-center">Select your profile and intent to generate a personalized document strategy.</p>
                            </div>
                        )}

                        {loading && (
                            <div className="space-y-6">
                                <div className="h-48 bg-white rounded-[32px] animate-pulse" />
                                <div className="grid grid-cols-3 gap-6">
                                    <div className="h-64 bg-white rounded-[32px] animate-pulse" />
                                    <div className="h-64 bg-white rounded-[32px] animate-pulse" />
                                    <div className="h-64 bg-white rounded-[32px] animate-pulse" />
                                </div>
                            </div>
                        )}

                        {analysis && (
                            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
                                {/* Objective & Checklist Row */}
                                <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
                                    {/* Objective Overview */}
                                    <div className="md:col-span-2 bg-[#1E3A2F] text-white rounded-[40px] p-8 relative overflow-hidden flex flex-col justify-between shadow-2xl shadow-emerald-900/20">
                                        <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-3xl -mr-10 -mt-10" />
                                        <div>
                                            <div className="flex items-center gap-2 text-emerald-400 mb-4">
                                                <LayoutGrid size={18} />
                                                <span className="text-[10px] font-black uppercase tracking-widest">Strategy Objective</span>
                                            </div>
                                            <h2 className="text-2xl font-black leading-tight mb-4">{analysis.objective}</h2>
                                        </div>
                                        <div className="bg-white/10 p-5 rounded-2xl backdrop-blur-md border border-white/10">
                                            <p className="text-[10px] font-black uppercase tracking-widest text-emerald-400 mb-2 flex items-center gap-1.5">
                                                <Sparkles size={10} /> Pro Recommendation
                                            </p>
                                            <p className="text-sm font-medium leading-relaxed italic">"{analysis.expertTip}"</p>
                                        </div>
                                    </div>

                                    {/* Checklist Section */}
                                    <div className="md:col-span-3 bg-white rounded-[40px] p-8 border border-[#CFE3D8] shadow-sm">
                                        <div className="flex items-center justify-between mb-6">
                                            <div className="flex items-center gap-2 text-gray-400">
                                                <ListChecks size={20} />
                                                <span className="text-[10px] font-black uppercase tracking-widest">Document Checklist</span>
                                            </div>
                                            <span className="text-[10px] font-black bg-emerald-100 text-emerald-700 px-3 py-1 rounded-full">{analysis.documentChecklist.length} Categories</span>
                                        </div>
                                        
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                            {analysis.documentChecklist.map((cat, i) => (
                                                <div key={i}>
                                                    <h4 className="text-xs font-black uppercase tracking-widest text-[#1E3A2F] mb-3 pb-2 border-b border-[#CFE3D8]/50">{cat.category}</h4>
                                                    <ul className="space-y-2.5">
                                                        {cat.list.map((doc, j) => (
                                                            <li key={j} className="flex items-start gap-2.5 text-xs font-bold text-gray-500 group">
                                                                <CheckCircle2 size={14} className="text-emerald-500 shrink-0 mt-0.5" />
                                                                <span className="group-hover:text-[#1E3A2F] transition-colors">{doc}</span>
                                                            </li>
                                                        ))}
                                                    </ul>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>

                                {/* ANALYSIS AT BOTTOM - COLUMN PLACEMENTS (As requested) */}
                                <div className="space-y-6">
                                    <div className="flex items-center gap-2 text-gray-400 px-4">
                                        <ShieldAlert size={18} />
                                        <span className="text-[10px] font-black uppercase tracking-widest">Deep Risk Analysis & Verification Strategy</span>
                                    </div>
                                    
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                        {analysis.riskAnalysis.map((risk, i) => (
                                            <div key={i} className="bg-white rounded-[32px] p-6 border border-[#CFE3D8] shadow-sm hover:shadow-md transition-all group flex flex-col h-full">
                                                <div className="flex justify-between items-start mb-4">
                                                    <h4 className="font-black text-sm uppercase tracking-tight group-hover:text-emerald-700 transition-colors pr-2">
                                                        {risk.title}
                                                    </h4>
                                                    <span className={`text-[9px] font-black uppercase tracking-widest px-2 py-1 rounded-lg border shrink-0 ${LEVEL_COLORS[risk.level]}`}>
                                                        {risk.level} Risk
                                                    </span>
                                                </div>
                                                <p className="text-xs font-medium text-gray-500 leading-relaxed flex-1 italic">
                                                    "{risk.detail}"
                                                </p>
                                                <div className="mt-4 pt-4 border-t border-[#CFE3D8]/50 flex items-center justify-between">
                                                    <span className="text-[9px] font-black text-gray-300 uppercase tracking-widest">Analysis Engine</span>
                                                    <ArrowLeft size={12} className="text-emerald-400 rotate-180" />
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DocumentAssistant;
