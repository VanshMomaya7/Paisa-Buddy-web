"use client";
import React, { useState, useRef, useEffect } from 'react';
import useAuthStore from '../store/useAuthStore';
import { FileText, MessageSquare, Sparkles, ArrowRight, AlertCircle, X, Send, Globe } from 'lucide-react';
import { useRouter } from 'next/navigation';

const TaxationPage = () => {
    const { user } = useAuthStore();
    const router = useRouter();

    // ── ITR State ──────────────────────────────────────────────────────────────
    const [itrData, setItrData] = useState({
        pan: '', aadhaar: '', assessmentYear: '2025-26',
        grossIncome: '', deductions80C: '', deductions80D: '', tdsDeducted: ''
    });
    const [isAutoFilling, setIsAutoFilling] = useState(false);
    const [isFiling, setIsFiling] = useState(false);
    const [filedSuccess, setFiledSuccess] = useState(false);

    // ── Chat State ─────────────────────────────────────────────────────────────
    const [chatHistory, setChatHistory] = useState([
        { role: 'model', text: "Hello! I am your AI Chartered Accountant powered by agentic AI. Ask me anything about Indian taxes, ITR filing, Section 80C, gig worker deductions, or anything tax-related." }
    ]);
    const [chatInput, setChatInput] = useState('');
    const [isChatThinking, setIsChatThinking] = useState(false);
    const chatEndRef = useRef(null);

    // ── Tax Updates ────────────────────────────────────────────────────────────
    const [selectedUpdate, setSelectedUpdate] = useState(null);
    const [updateSummary, setUpdateSummary] = useState('');
    const [isGeneratingSummary, setIsGeneratingSummary] = useState(false);

    const taxUpdates = [
        { id: 1, title: 'New Tax Regime Default', desc: 'The new tax regime is now the default for FY 2024-25 with revised slabs.', color: 'bg-orange-50 text-orange-700 border-orange-200', emoji: '📋' },
        { id: 2, title: 'LTCG Tax Rate Change', desc: 'Long Term Capital Gains tax revised to 12.5% for equity — no indexation.', color: 'bg-blue-50 text-blue-700 border-blue-200', emoji: '📈' },
        { id: 3, title: 'Standard Deduction Hike', desc: 'Standard deduction for salaried/pensioners raised to ₹75,000 in new regime.', color: 'bg-emerald-50 text-emerald-700 border-emerald-200', emoji: '💰' },
        { id: 4, title: 'Gig Worker TDS Rules', desc: 'Platforms like Swiggy/Zomato must deduct TDS @2% on payments above ₹30,000/year.', color: 'bg-purple-50 text-purple-700 border-purple-200', emoji: '🏍️' },
    ];

    // ── Handlers ───────────────────────────────────────────────────────────────

    // Auto-fill via agentic AI API
    const handleAutoFill = async () => {
        setIsAutoFilling(true);
        try {
            const res = await fetch('/api/itr-autofill', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: user?.email }),
            });
            const { data } = await res.json();
            setItrData(data);
        } catch (e) {
            console.error(e);
            alert("Auto-fill failed. Please try again.");
        } finally {
            setIsAutoFilling(false);
        }
    };

    // Simulate ITR filing
    const handleFileITR = async (e) => {
        e.preventDefault();
        setIsFiling(true);
        await new Promise(r => setTimeout(r, 1800));
        setFiledSuccess(true);
        setIsFiling(false);
        setTimeout(() => setFiledSuccess(false), 5000);
        setItrData({ pan: '', aadhaar: '', assessmentYear: '2025-26', grossIncome: '', deductions80C: '', deductions80D: '', tdsDeducted: '' });
    };

    // Agentic AI chatbot
    const handleChatSubmit = async (e) => {
        e.preventDefault();
        if (!chatInput.trim()) return;
        const userMsg = chatInput.trim();
        setChatHistory(prev => [...prev, { role: 'user', text: userMsg }]);
        setChatInput('');
        setIsChatThinking(true);
        try {
            const res = await fetch('/api/tax-chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message: userMsg, history: chatHistory }),
            });
            const { reply } = await res.json();
            setChatHistory(prev => [...prev, { role: 'model', text: reply }]);
        } catch {
            setChatHistory(prev => [...prev, { role: 'model', text: "Connection error. Please try again." }]);
        } finally {
            setIsChatThinking(false);
        }
    };

    // Agentic AI + SerpAPI tax update summary
    const handleUpdateClick = async (update) => {
        setSelectedUpdate(update);
        setUpdateSummary('');
        setIsGeneratingSummary(true);
        try {
            const res = await fetch('/api/tax-update', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ title: update.title, desc: update.desc }),
            });
            const { summary } = await res.json();
            setUpdateSummary(summary);
        } catch {
            setUpdateSummary("Unable to fetch details. Please check your connection.");
        } finally {
            setIsGeneratingSummary(false);
        }
    };

    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [chatHistory]);

    // Compute tax estimate from form
    const taxableIncome = Math.max(0,
        Number(itrData.grossIncome)
        - Number(itrData.deductions80C)
        - Number(itrData.deductions80D)
        - 75000 // standard deduction
    );
    const estimatedTax = taxableIncome <= 300000 ? 0
        : taxableIncome <= 700000 ? (taxableIncome - 300000) * 0.05
        : taxableIncome <= 1000000 ? 20000 + (taxableIncome - 700000) * 0.10
        : 50000 + (taxableIncome - 1000000) * 0.15;

    const inputClass = "w-full bg-[#FAFAF7] border border-[#CFE3D8] rounded-xl px-4 py-3 text-sm font-semibold focus:outline-none focus:border-[#1E3A2F] transition-colors";

    return (
        <div className="min-h-screen bg-[#FAFAF7] text-[#1E3A2F] font-sans md:ml-64">
            <div className="p-6 overflow-y-auto">

                {/* ── Header ────────────────────────────────────────────────── */}
                <header className="flex justify-between items-center mb-8">
                    <div className="flex items-center gap-4">
                        <button onClick={() => router.push('/agents')}
                            className="w-10 h-10 bg-white border border-[#CFE3D8] rounded-full flex items-center justify-center hover:bg-[#E6EFEA] transition-colors shadow-sm">
                            <span className="font-bold text-lg">←</span>
                        </button>
                        <div>
                            <h1 className="text-3xl font-black uppercase tracking-tight">Taxation Agent</h1>
                            <p className="text-xs text-gray-400 font-medium mt-0.5">Agentic AI · SerpAPI · ITR Filing Assistant</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-full border border-[#CFE3D8] shadow-sm">
                            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                            <span className="text-xs font-bold uppercase tracking-widest">FY 2024-25</span>
                        </div>
                        <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center font-bold border border-white shadow-sm">
                            {user?.email?.[0].toUpperCase() || 'K'}
                        </div>
                    </div>
                </header>

                {/* ── Success Banner ────────────────────────────────────────── */}
                {filedSuccess && (
                    <div className="mb-6 bg-emerald-500 text-white rounded-2xl px-6 py-4 flex items-center gap-3 shadow-xl animate-bounce">
                        <span className="text-2xl">✅</span>
                        <div>
                            <p className="font-black">ITR Filed Successfully!</p>
                            <p className="text-xs text-emerald-100">Acknowledgment reference generated. Keep for your records.</p>
                        </div>
                    </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">

                    {/* ── LEFT: ITR Form ──────────────────────────────────────── */}
                    <div className="lg:col-span-2 flex flex-col gap-6">

                        {/* ITR Filing Form */}
                        <div className="bg-white rounded-[32px] p-8 border border-[#CFE3D8] shadow-lg">
                            <div className="flex justify-between items-start mb-6 border-b border-[#CFE3D8]/50 pb-4">
                                <div>
                                    <h3 className="text-lg font-black uppercase tracking-tight mb-1">ITR Filing Assistant</h3>
                                    <p className="text-xs text-gray-400 font-bold uppercase tracking-widest">E-File your returns · Powered by Agentic AI</p>
                                </div>
                                <button onClick={handleAutoFill} disabled={isAutoFilling}
                                    className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-xl text-xs font-bold uppercase tracking-wide shadow-lg hover:scale-105 transition-all disabled:opacity-70">
                                    {isAutoFilling ? <><span className="animate-spin">⚡</span> Agentic AI working...</> : <><Sparkles size={14} /> Auto-fill with Agentic AI</>}
                                </button>
                            </div>

                            <form onSubmit={handleFileITR} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-4">
                                    {[
                                        ['pan', 'PAN Number', 'text', 'ABCDG1234F', true],
                                        ['aadhaar', 'Aadhaar Number', 'text', 'XXXX-XXXX-XXXX', true],
                                    ].map(([name, label, type, ph, req]) => (
                                        <div key={name}>
                                            <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wide block mb-1">{label}</label>
                                            <input required={req} name={name} value={itrData[name]} onChange={e => setItrData(p => ({ ...p, [name]: e.target.value }))}
                                                type={type} placeholder={ph} className={`${inputClass} ${name === 'pan' ? 'uppercase' : ''}`} />
                                        </div>
                                    ))}
                                    <div>
                                        <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wide block mb-1">Assessment Year</label>
                                        <select value={itrData.assessmentYear} onChange={e => setItrData(p => ({ ...p, assessmentYear: e.target.value }))} className={inputClass}>
                                            <option>2025-26</option><option>2024-25</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <div>
                                        <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wide block mb-1">Gross Total Income (₹)</label>
                                        <input required value={itrData.grossIncome} onChange={e => setItrData(p => ({ ...p, grossIncome: e.target.value }))}
                                            type="number" placeholder="420000" className={inputClass} />
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wide block mb-1">Sec 80C (₹)</label>
                                            <input value={itrData.deductions80C} onChange={e => setItrData(p => ({ ...p, deductions80C: e.target.value }))}
                                                type="number" placeholder="30000" className={inputClass} />
                                        </div>
                                        <div>
                                            <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wide block mb-1">Sec 80D (₹)</label>
                                            <input value={itrData.deductions80D} onChange={e => setItrData(p => ({ ...p, deductions80D: e.target.value }))}
                                                type="number" placeholder="15000" className={inputClass} />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wide block mb-1">TDS Deducted (₹)</label>
                                        <input required value={itrData.tdsDeducted} onChange={e => setItrData(p => ({ ...p, tdsDeducted: e.target.value }))}
                                            type="number" placeholder="0" className={inputClass} />
                                    </div>
                                </div>

                                {/* Live Tax Estimate */}
                                {itrData.grossIncome && (
                                    <div className="md:col-span-2 bg-[#FAFAF7] rounded-2xl p-4 border border-[#CFE3D8] grid grid-cols-3 gap-4">
                                        <div>
                                            <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-1">Taxable Income</p>
                                            <p className="text-lg font-black text-[#1E3A2F]">₹{taxableIncome.toLocaleString('en-IN')}</p>
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-1">Est. Tax (New Regime)</p>
                                            <p className="text-lg font-black text-rose-500">₹{Math.round(estimatedTax).toLocaleString('en-IN')}</p>
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-1">Refund / Due</p>
                                            <p className={`text-lg font-black ${Number(itrData.tdsDeducted) > estimatedTax ? 'text-emerald-500' : 'text-amber-500'}`}>
                                                {Number(itrData.tdsDeducted) > estimatedTax ? `+₹${Math.round(Number(itrData.tdsDeducted) - estimatedTax).toLocaleString('en-IN')} refund` : `₹${Math.round(estimatedTax - Number(itrData.tdsDeducted)).toLocaleString('en-IN')} due`}
                                            </p>
                                        </div>
                                    </div>
                                )}

                                <div className="md:col-span-2">
                                    <button type="submit" disabled={isFiling}
                                        className="w-full py-4 bg-[#1E3A2F] text-white font-bold rounded-2xl text-sm uppercase tracking-widest shadow-xl hover:bg-[#2A4D3F] transition-all active:scale-[0.99] flex items-center justify-center gap-2 disabled:opacity-70">
                                        {isFiling
                                            ? <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Filing Returns...</>
                                            : <><FileText size={16} /> Submit ITR Filing</>}
                                    </button>
                                </div>
                            </form>
                        </div>

                        {/* Tax Policy Updates */}
                        <div className="bg-white rounded-[32px] p-6 border border-[#CFE3D8] shadow-lg">
                            <div className="flex justify-between items-center mb-5">
                                <div>
                                    <h3 className="text-sm font-bold uppercase tracking-widest text-gray-400">Recent Policy Updates</h3>
                                    <p className="text-[10px] text-gray-300 font-medium">Click any card → Agentic AI + SerpAPI explains impact</p>
                                </div>
                                <div className="flex items-center gap-1.5 text-[10px] font-bold text-gray-400">
                                    <Globe size={12} /> Live
                                </div>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {taxUpdates.map((update) => (
                                    <div key={update.id} onClick={() => handleUpdateClick(update)}
                                        className={`cursor-pointer group p-5 rounded-2xl border transition-all hover:-translate-y-1 hover:shadow-md ${update.color}`}>
                                        <div className="flex items-start gap-3">
                                            <span className="text-2xl">{update.emoji}</span>
                                            <div>
                                                <h4 className="font-bold text-sm mb-1.5 group-hover:underline">{update.title}</h4>
                                                <p className="text-[10px] font-medium opacity-80 leading-relaxed">{update.desc}</p>
                                            </div>
                                        </div>
                                        <div className="mt-3 flex items-center gap-1 text-[10px] font-black opacity-60">
                                            <Sparkles size={10} /> Click for AI summary <ArrowRight size={10} className="group-hover:translate-x-1 transition-transform" />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* ── RIGHT: Agentic AI tax chatbot ─────────────────────────────── */}
                    <div className="lg:col-span-1 bg-white rounded-[32px] border border-[#CFE3D8] shadow-lg overflow-hidden flex flex-col" style={{ height: '680px' }}>
                        <div className="p-5 border-b border-[#CFE3D8] bg-[#FAFAF7]">
                            <h3 className="text-base font-black uppercase tracking-tight flex items-center gap-2">
                                <MessageSquare size={18} className="text-emerald-600" /> AI Tax CA
                            </h3>
                            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-0.5">Agentic AI · Instant responses</p>
                        </div>

                        {/* Suggested questions */}
                        <div className="px-4 pt-3 flex flex-wrap gap-1.5">
                            {['80C for gig workers?', 'TDS on Swiggy pay?', 'Should I file ITR?'].map(q => (
                                <button key={q} onClick={() => { setChatInput(q); }}
                                    className="text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-100 rounded-lg px-2 py-1 hover:bg-emerald-100 transition-colors">
                                    {q}
                                </button>
                            ))}
                        </div>

                        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#FAFAF7]/30">
                            {chatHistory.map((msg, idx) => (
                                <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                    <div className={`max-w-[88%] p-3 rounded-2xl text-xs font-medium leading-relaxed ${msg.role === 'user'
                                        ? 'bg-[#1E3A2F] text-white rounded-br-none shadow-md'
                                        : 'bg-white border border-[#CFE3D8] text-[#1E3A2F] rounded-bl-none shadow-sm'}`}>
                                        {msg.text}
                                    </div>
                                </div>
                            ))}
                            {isChatThinking && (
                                <div className="flex justify-start">
                                    <div className="bg-white border border-[#CFE3D8] p-3 rounded-2xl rounded-bl-none shadow-sm flex items-center gap-1.5">
                                        {[0, 0.15, 0.3].map((delay, i) => (
                                            <span key={i} className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce" style={{ animationDelay: `${delay}s` }} />
                                        ))}
                                        <span className="text-[10px] text-gray-400 font-medium ml-1">Agentic AI thinking...</span>
                                    </div>
                                </div>
                            )}
                            <div ref={chatEndRef} />
                        </div>

                        <form onSubmit={handleChatSubmit} className="p-4 bg-white border-t border-[#CFE3D8]">
                            <div className="relative">
                                <input type="text" value={chatInput} onChange={e => setChatInput(e.target.value)}
                                    placeholder="E.g. What is 80C limit for gig workers?"
                                    className="w-full bg-[#FAFAF7] border border-[#CFE3D8] rounded-xl px-4 py-3 pr-10 text-xs font-semibold focus:outline-none focus:border-[#1E3A2F]" />
                                <button type="submit" disabled={isChatThinking}
                                    className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-lg bg-[#1E3A2F] text-white hover:bg-[#2A4D3F] transition-colors disabled:opacity-50">
                                    <Send size={14} />
                                </button>
                            </div>
                        </form>
                    </div>
                </div>

                {/* ── Tax Update Detail Modal ─────────────────────────────────── */}
                {selectedUpdate && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
                        <div className="absolute inset-0 bg-[#1E3A2F]/80 backdrop-blur-sm" onClick={() => setSelectedUpdate(null)} />
                        <div className="bg-white rounded-[32px] p-8 max-w-lg w-full relative z-10 shadow-2xl border border-[#CFE3D8]">
                            <button onClick={() => setSelectedUpdate(null)} className="absolute top-6 right-6 p-2 rounded-full bg-[#FAFAF7] hover:bg-[#E6EFEA] transition-colors">
                                <X size={20} className="text-[#1E3A2F]" />
                            </button>

                            <div className="flex items-center gap-3 mb-4">
                                <span className="text-3xl">{selectedUpdate.emoji}</span>
                                <h2 className="text-xl font-black text-[#1E3A2F] pr-8">{selectedUpdate.title}</h2>
                            </div>

                            <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-gray-400 mb-4">
                                <Sparkles size={10} className="text-emerald-500" /> Agentic AI + SerpAPI · Live Summary
                                <Globe size={10} />
                            </div>

                            <div className="bg-[#FAFAF7] p-5 rounded-2xl border border-[#CFE3D8] mb-6 min-h-[80px]">
                                {isGeneratingSummary ? (
                                    <div className="flex items-center gap-3">
                                        <div className="flex gap-1">
                                            {[0, 0.15, 0.3].map((d, i) => <span key={i} className="w-2 h-2 bg-emerald-500 rounded-full animate-bounce" style={{ animationDelay: `${d}s` }} />)}
                                        </div>
                                        <span className="text-xs font-bold text-gray-400">Agentic AI + SerpAPI analyzing impact...</span>
                                    </div>
                                ) : (
                                    <p className="text-sm text-[#1E3A2F]/80 leading-relaxed">{updateSummary}</p>
                                )}
                            </div>

                            <button onClick={() => setSelectedUpdate(null)} className="w-full py-3 bg-[#1E3A2F] text-white text-xs font-bold uppercase tracking-widest rounded-xl hover:bg-[#2A4D3F] transition-colors">
                                Close
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default TaxationPage;
