"use client";
import React, { useState } from 'react';
import useAuthStore from '../store/useAuthStore';
import { Clock, Check, X, Star, Filter, MoreHorizontal, Plus, ChevronLeft, ChevronRight, Sparkles, ExternalLink } from 'lucide-react';
import { useRouter } from 'next/navigation';
import ApplicationFormModal from './ApplicationFormModal';



// Simple custom mini-calendar — no extra deps
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const policyEvents = [
    { date: new Date(2026, 3, 10), title: 'Life Insurance Premium', type: 'payment' },
    { date: new Date(2026, 3, 15), title: 'Health Policy Renewal', type: 'policy' },
    { date: new Date(2026, 3, 28), title: 'Car Insurance Due', type: 'payment' },
    { date: new Date(2026, 4, 5), title: 'Meeting with Agent', type: 'policy' },
    { date: new Date(2026, 4, 20), title: 'Tax Planning Review', type: 'policy' },
];

function MiniCalendar() {
    const [current, setCurrent] = useState(new Date());
    const year = current.getFullYear();
    const month = current.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const todayStr = new Date().toDateString();

    const getEventsForDay = (d) => policyEvents.filter(e => e.date.getDate() === d && e.date.getMonth() === month && e.date.getFullYear() === year);

    const cells = [];
    for (let i = 0; i < firstDay; i++) cells.push(null);
    for (let i = 1; i <= daysInMonth; i++) cells.push(i);

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-[#1E3A2F]">Policy Timeline</h3>
                <div className="flex items-center gap-2">
                    <button onClick={() => setCurrent(new Date(year, month - 1, 1))} className="w-8 h-8 rounded-full bg-[#FAFAF7] border border-[#CFE3D8] flex items-center justify-center hover:bg-[#E6EFEA] transition-colors">
                        <ChevronLeft size={16} className="text-[#1E3A2F]" />
                    </button>
                    <span className="text-sm font-bold text-[#1E3A2F] min-w-[120px] text-center">{MONTHS[month]} {year}</span>
                    <button onClick={() => setCurrent(new Date(year, month + 1, 1))} className="w-8 h-8 rounded-full bg-[#FAFAF7] border border-[#CFE3D8] flex items-center justify-center hover:bg-[#E6EFEA] transition-colors">
                        <ChevronRight size={16} className="text-[#1E3A2F]" />
                    </button>
                </div>
            </div>

            {/* Day Headers */}
            <div className="grid grid-cols-7 mb-2">
                {DAYS.map(d => <div key={d} className="text-center text-[10px] font-black uppercase tracking-widest text-gray-400 py-2">{d}</div>)}
            </div>

            {/* Date Grid */}
            <div className="grid grid-cols-7 gap-1">
                {cells.map((d, i) => {
                    if (!d) return <div key={`empty-${i}`} />;
                    const dayEvents = getEventsForDay(d);
                    const isToday = new Date(year, month, d).toDateString() === todayStr;
                    return (
                        <div key={d} className={`relative p-1.5 rounded-xl min-h-[48px] flex flex-col items-center transition-colors ${isToday ? 'bg-[#E6EFEA]' : 'hover:bg-[#FAFAF7]'}`}>
                            <span className={`text-xs font-bold ${isToday ? 'text-[#1E3A2F]' : 'text-gray-600'}`}>{d}</span>
                            <div className="flex flex-col gap-0.5 w-full mt-1">
                                {dayEvents.map((ev, j) => (
                                    <div key={j} className={`text-[8px] font-bold px-1 py-0.5 rounded truncate ${ev.type === 'payment' ? 'bg-orange-100 text-orange-700' : 'bg-emerald-100 text-emerald-700'}`} title={ev.title}>
                                        {ev.title.split(' ')[0]}
                                    </div>
                                ))}
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Legend */}
            <div className="mt-4 pt-4 border-t border-[#CFE3D8] flex gap-4">
                <span className="flex items-center gap-1.5 text-[10px] font-bold text-gray-500"><span className="w-3 h-3 rounded bg-orange-100 border border-orange-200" /> Payment Due</span>
                <span className="flex items-center gap-1.5 text-[10px] font-bold text-gray-500"><span className="w-3 h-3 rounded bg-emerald-100 border border-emerald-200" /> Policy Event</span>
            </div>

            {/* Upcoming Events */}
            <div className="mt-4 space-y-2">
                <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">Upcoming this month</p>
                {policyEvents.filter(e => e.date.getMonth() === month && e.date.getFullYear() === year)
                    .sort((a, b) => a.date - b.date)
                    .map((ev, i) => (
                        <div key={i} className={`flex items-center gap-3 p-3 rounded-2xl text-xs font-bold ${ev.type === 'payment' ? 'bg-orange-50 text-orange-700' : 'bg-emerald-50 text-emerald-700'}`}>
                            <Clock size={12} /> {ev.date.getDate()} {MONTHS[ev.date.getMonth()]} — {ev.title}
                        </div>
                    ))}
                {policyEvents.filter(e => e.date.getMonth() === month && e.date.getFullYear() === year).length === 0 &&
                    <p className="text-xs text-gray-400 font-medium">No events this month</p>}
            </div>
        </div>
    );
}

const PolicyPage = () => {
    const { user } = useAuthStore();
    const router = useRouter();
    const [premiumAmount, setPremiumAmount] = useState('');
    const [insuranceType, setInsuranceType] = useState('Health');
    const [loading, setLoading] = useState(false);
    const [generatedPolicies, setGeneratedPolicies] = useState([]);
    const [selectedPolicy, setSelectedPolicy] = useState(null);

    const suggestedPolicies = [
        { id: 1, name: 'Arogya Sanjeevani', provider: 'Star Health', premium: '₹8k/yr', coverage: '₹5L', match: 94, link: 'https://www.starhealth.in/health-insurance-plans/arogya-sanjeevani-policy' },
        { id: 2, name: 'e-Term II', provider: 'LIC', premium: '₹6k/yr', coverage: '₹50L', match: 88, link: 'https://licindia.in/lics-e-term-online-term-insurance-plan-825' },
        { id: 3, name: 'Two-Wheeler Pkg', provider: 'Bajaj Allianz', premium: '₹3k/yr', coverage: 'Bike+PA', match: 91, link: 'https://www.bajajallianz.com/motor-insurance/two-wheeler-insurance-online.html' },
        { id: 4, name: 'PM-SYM Pension', provider: 'Govt. Scheme', premium: '₹55/mo', coverage: '₹3k/mo@60', match: 96, link: 'https://www.licindia.in/Products/Pension-Plans/Pradhan-Mantri-Shram-Yogi-Maandhan' },
    ];

    // Uses /api/policy-finder — Agentic AI (India-realistic policies)
    const fetchPolicies = async () => {
        if (!premiumAmount || !insuranceType) return;
        setLoading(true);
        try {
            const res = await fetch('/api/policy-finder', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ premiumAmount, insuranceType }),
            });
            const data = await res.json();
            setGeneratedPolicies(data.policies || []);
        } catch (e) {
            console.error(e);
            alert('Failed to find policies. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#FAFAF7] text-[#1E3A2F] font-sans md:ml-64">
            <div className="p-6 overflow-y-auto">
                {/* Header */}
                <header className="flex justify-between items-center mb-8">
                    <div className="flex items-center gap-4">
                        <button onClick={() => router.push('/agents')}
                            className="w-10 h-10 bg-white border border-[#CFE3D8] rounded-full flex items-center justify-center hover:bg-[#E6EFEA] transition-colors shadow-sm">
                            <span className="font-bold text-lg">←</span>
                        </button>
                        <div>
                            <h1 className="text-3xl font-black uppercase tracking-tight">Policy Agent</h1>
                            <p className="text-xs text-gray-400 font-medium mt-0.5">Agentic AI · India-focused policy picks</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-full border border-[#CFE3D8] shadow-sm">
                            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                            <span className="text-xs font-bold uppercase tracking-widest">Monitoring Active</span>
                        </div>
                        <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center font-bold border border-white shadow-sm">
                            {user?.email?.[0].toUpperCase() || 'K'}
                        </div>
                    </div>
                </header>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-12">
                    {/* LEFT: Policy Config + Suggested */}
                    <div className="lg:col-span-1 flex flex-col gap-6">
                        {/* Config */}
                        <div className="bg-white rounded-[32px] p-6 border border-[#CFE3D8] shadow-lg">
                            <div className="flex justify-between items-center mb-6">
                                <h3 className="text-sm font-bold uppercase tracking-widest text-gray-400">Policy Config</h3>
                                <MoreHorizontal size={16} className="text-gray-400" />
                            </div>
                            <div className="space-y-6">
                                <div>
                                    <label className="text-xs font-bold text-[#1E3A2F]/60 mb-2 block uppercase tracking-wider">Affordable Premium (Yearly)</label>
                                    <div className="relative">
                                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[#1E3A2F] font-bold">₹</span>
                                        <input type="number" value={premiumAmount} onChange={e => setPremiumAmount(e.target.value)} placeholder="25,000"
                                            className="w-full bg-[#FAFAF7] border border-[#CFE3D8] rounded-2xl py-4 pl-10 pr-4 text-xl font-bold text-[#1E3A2F] focus:outline-none focus:border-[#1E3A2F] placeholder:text-gray-300" />
                                    </div>
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-[#1E3A2F]/60 mb-2 block uppercase tracking-wider">Insurance Type</label>
                                    <div className="grid grid-cols-2 gap-3">
                                        {['Health', 'Life', 'Motor', 'Home'].map(type => (
                                            <button key={type} onClick={() => setInsuranceType(type)}
                                                className={`py-3 px-4 rounded-xl text-sm font-bold transition-all border ${insuranceType === type
                                                    ? 'bg-[#1E3A2F] text-white border-[#1E3A2F] shadow-lg'
                                                    : 'bg-white text-gray-400 border-[#CFE3D8] hover:border-[#1E3A2F] hover:text-[#1E3A2F]'}`}>
                                                {type}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                                <button onClick={fetchPolicies} disabled={loading || !premiumAmount}
                                    className={`w-full py-4 rounded-2xl text-sm font-bold uppercase tracking-widest transition-all flex items-center justify-center gap-2 ${loading || !premiumAmount
                                        ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                                        : 'bg-[#1E3A2F] text-white hover:bg-[#2A4D3F] shadow-lg hover:scale-[1.02]'}`}>
                                    {loading ? <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Agentic AI analyzing...</> : <><Sparkles size={14} /> Find Best Policies</>}
                                </button>
                                <p className="text-[10px] text-gray-400 text-center font-medium">IRDAI-style realistic options — verify on insurer site before buying</p>
                            </div>
                        </div>

                        {/* Suggested Policies */}
                        <div className="bg-white rounded-[32px] p-6 border border-[#CFE3D8] shadow-lg flex flex-col">
                            <div className="flex justify-between items-center mb-6">
                                <h3 className="text-sm font-bold uppercase tracking-widest text-gray-400">Suggested Policies</h3>
                                <Filter size={14} className="text-gray-400" />
                            </div>
                            <div className="space-y-3">
                                {suggestedPolicies.map((policy) => (
                                    <div key={policy.id} onClick={() => setSelectedPolicy(policy)}
                                        className="bg-[#FAFAF7] p-4 rounded-2xl flex items-center justify-between border border-[#CFE3D8] hover:border-[#1E3A2F]/30 transition-all cursor-pointer group">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-xs font-bold text-[#1E3A2F] border border-[#CFE3D8] group-hover:scale-110 transition-transform shadow-sm">
                                                {policy.match}%
                                            </div>
                                            <div>
                                                <h4 className="font-bold text-sm text-[#1E3A2F] group-hover:text-emerald-600 transition-colors">{policy.name}</h4>
                                                <p className="text-[10px] text-gray-400 uppercase tracking-wide">{policy.provider}</p>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-sm font-bold">{policy.premium}</p>
                                            <p className="text-[10px] text-gray-400 uppercase">{policy.coverage}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* RIGHT: Calendar */}
                    <div className="lg:col-span-2 bg-white rounded-[32px] p-8 border border-[#CFE3D8] shadow-lg relative">
                        <MiniCalendar />
                        <button className="absolute bottom-8 right-8 w-12 h-12 bg-[#1E3A2F] hover:bg-[#2A4D3F] rounded-full flex items-center justify-center text-white shadow-xl transition-all hover:scale-110">
                            <Plus size={24} />
                        </button>
                    </div>
                </div>

                {/* AI Generated Results */}
                {generatedPolicies.length > 0 && (
                    <div className="pb-12">
                        <div className="flex items-center gap-4 mb-8">
                            <div className="h-[1px] flex-1 bg-[#CFE3D8]" />
                            <div className="text-center">
                                <h2 className="text-xl font-black uppercase tracking-tight flex items-center gap-2">
                                    <Star size={20} className="text-emerald-500 fill-emerald-500" /> AI Recommendations
                                </h2>
                                <p className="text-[10px] text-gray-400 font-medium mt-0.5 flex items-center justify-center gap-1">
                                    Modelled for Indian insurers & gig-worker profiles
                                </p>
                            </div>
                            <div className="h-[1px] flex-1 bg-[#CFE3D8]" />
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {generatedPolicies.map((policy) => (
                                <div key={policy.id} className="bg-white p-6 rounded-[32px] border border-[#CFE3D8] hover:border-[#1E3A2F]/30 transition-all group flex flex-col gap-4 shadow-lg hover:shadow-xl hover:-translate-y-1 duration-300">
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <h4 className="font-bold text-lg text-[#1E3A2F] group-hover:text-emerald-600 transition-colors">{policy.name}</h4>
                                            <p className="text-xs text-gray-500 uppercase tracking-wide font-bold">{policy.provider}</p>
                                        </div>
                                        <div className="w-10 h-10 rounded-full bg-[#FAFAF7] flex items-center justify-center text-sm font-bold border border-[#CFE3D8] shadow-sm">
                                            {policy.match}%
                                        </div>
                                    </div>
                                    <div className="flex justify-between py-4 border-y border-[#CFE3D8]/50">
                                        <div>
                                            <span className="text-[10px] uppercase tracking-widest text-gray-400 block mb-1">Premium</span>
                                            <span className="text-lg font-black">{policy.premium}</span>
                                        </div>
                                        <div className="text-right">
                                            <span className="text-[10px] uppercase tracking-widest text-gray-400 block mb-1">Coverage</span>
                                            <span className="text-lg font-black text-emerald-600">{policy.coverage}</span>
                                        </div>
                                    </div>
                                    <div className="flex-1 space-y-3 bg-[#FAFAF7] p-4 rounded-2xl border border-[#CFE3D8]/30">
                                        {(policy.pros || []).map((pro, idx) => (
                                            <div key={idx} className="flex items-start gap-3">
                                                <div className="w-5 h-5 rounded-full bg-emerald-100 flex items-center justify-center shrink-0 mt-0.5">
                                                    <Check size={12} className="text-emerald-600" />
                                                </div>
                                                <p className="text-xs text-[#1E3A2F]/80 font-medium leading-relaxed">{pro}</p>
                                            </div>
                                        ))}
                                        {policy.con && (
                                            <div className="flex items-start gap-3">
                                                <div className="w-5 h-5 rounded-full bg-red-50 flex items-center justify-center shrink-0 mt-0.5">
                                                    <X size={12} className="text-red-500" />
                                                </div>
                                                <p className="text-xs text-[#1E3A2F]/80 font-medium">{policy.con}</p>
                                            </div>
                                        )}
                                    </div>
                                    {policy.whyGigWorker && (
                                        <div className="bg-emerald-50 border border-emerald-100 px-4 py-3 rounded-2xl">
                                            <p className="text-[10px] font-black uppercase tracking-widest text-emerald-600 mb-1">🏍️ Why for Gig Workers</p>
                                            <p className="text-xs text-emerald-800 font-medium leading-relaxed">{policy.whyGigWorker}</p>
                                        </div>
                                    )}
                                    <div className="mt-2 flex flex-col gap-2">
                                        <button
                                            type="button"
                                            onClick={() => setSelectedPolicy(policy)}
                                            className="w-full py-4 bg-gradient-to-r from-emerald-600 to-teal-700 text-white text-[10px] font-black uppercase tracking-widest rounded-2xl hover:opacity-95 transition-all shadow-lg flex items-center justify-center gap-2"
                                        >
                                            <Sparkles size={14} /> Agentic auto fill
                                        </button>
                                        {policy.link && (
                                            <a href={policy.link} target="_blank" rel="noopener noreferrer"
                                                className="w-full py-4 bg-[#1E3A2F] text-white text-[10px] font-black uppercase tracking-widest rounded-2xl hover:bg-[#2A4D3F] transition-all shadow-lg flex items-center justify-center gap-2 group">
                                                Visit official site <ExternalLink size={14} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                                            </a>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                <ApplicationFormModal
                    isOpen={!!selectedPolicy}
                    onClose={() => setSelectedPolicy(null)}
                    policy={selectedPolicy}
                    user={user}
                />
            </div>
        </div>
    );
};

export default PolicyPage;
