"use client";
import React, { useState } from 'react';
import { ShieldCheck, BookOpen, UserCheck, FileBadge, ArrowRight, ExternalLink, CheckCircle, Calendar, Award } from 'lucide-react';
import { useFirestoreUserId, useEShram } from '../lib/useFirestore';

export default function EShram() {
    const { userId } = useFirestoreUserId();
    const { profile, loading } = useEShram(userId);
    const [step, setStep] = useState(1);

    const formatDate = (ts) => {
        if (!ts?.seconds) return 'N/A';
        return new Date(ts.seconds * 1000).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
    };

    return (
        <div className="flex-1 p-8 ml-0 md:ml-64 bg-[#FAFAF7] min-h-screen">
            <header className="mb-8">
                <h1 className="text-3xl font-black text-[#1E3A2F] tracking-tight">Social Security Hub</h1>
                <p className="text-sm font-medium text-gray-500 mt-1">e-Shram registration & education toolkit</p>
            </header>

            {/* REGISTERED BANNER - shown when profile exists */}
            {!loading && profile?.registered && (
                <div className="mb-6 bg-emerald-500 text-white rounded-3xl p-5 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center">
                            <ShieldCheck size={24} className="text-white" />
                        </div>
                        <div>
                            <p className="text-[10px] font-black uppercase tracking-widest text-emerald-100">e-Shram Registered (Firebase)</p>
                            <p className="text-lg font-black">UAN: {profile.uan}</p>
                            <p className="text-xs text-emerald-100 font-medium">{profile.occupation} · {profile.district}, {profile.state}</p>
                        </div>
                    </div>
                    <div className="text-right hidden md:block">
                        <p className="text-[10px] text-emerald-200 font-bold uppercase tracking-widest">Registered</p>
                        <p className="text-sm font-black">{formatDate(profile.registrationDate)}</p>
                        <p className="text-[10px] text-emerald-200 mt-1">Renewal: {formatDate(profile.nextRenewal)}</p>
                    </div>
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-8">
                {/* Educational Toolkit */}
                <div className="col-span-1 lg:col-span-5 flex flex-col gap-6">
                    <div className="bg-gradient-to-br from-indigo-600 to-purple-800 rounded-3xl p-8 text-white shadow-xl relative overflow-hidden">
                        <div className="relative z-10">
                            <BookOpen size={40} className="mb-4 text-indigo-300" />
                            <h2 className="text-2xl font-black mb-2">Why register?</h2>
                            <p className="text-sm font-medium opacity-90 mb-6">
                                Gain access to labor laws protections and social security benefits officially designed for gig workers.
                            </p>
                            <ul className="space-y-3">
                                {[
                                    { label: '₹2 Lakh Accidental Insurance Cover', sub: 'PM Suraksha Bima Yojana' },
                                    { label: 'Pension from age 60', sub: 'PM-SYM · ₹3,000/month' },
                                    { label: 'Direct Benefit Transfers', sub: 'Emergency cash disbursals' },
                                ].map((item, i) => (
                                    <li key={i} className="flex gap-3 items-start text-sm font-bold bg-white/10 p-3 rounded-xl backdrop-blur-sm">
                                        <CheckCircle size={16} className="text-indigo-300 mt-0.5 shrink-0" />
                                        <div>
                                            <p>{item.label}</p>
                                            <p className="text-xs font-normal opacity-60">{item.sub}</p>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>

                    {/* Profile from Firestore */}
                    {!loading && profile && (
                        <div className="bg-white rounded-3xl p-6 shadow-sm border border-[#CFE3D8] space-y-3">
                            <h3 className="text-sm font-bold text-gray-500 flex items-center gap-2">
                                <Award size={16} /> Your Benefits (Firebase)
                            </h3>
                            <div className="flex justify-between items-center p-3 bg-[#FAFAF7] rounded-2xl">
                                <span className="text-sm font-bold text-[#1E3A2F]">Accidental Insurance</span>
                                <span className="text-sm font-black text-emerald-600">₹{(profile.accidentInsurance / 100000).toFixed(0)} Lakh</span>
                            </div>
                            <div className="flex justify-between items-center p-3 bg-[#FAFAF7] rounded-2xl">
                                <span className="text-sm font-bold text-[#1E3A2F]">Pension Scheme</span>
                                <span className="text-sm font-black text-emerald-600">{profile.scheme}</span>
                            </div>
                        </div>
                    )}

                    <div className="bg-white rounded-3xl p-6 shadow-sm border border-[#CFE3D8]">
                        <h3 className="text-sm font-bold text-gray-500 mb-4 flex items-center gap-2"><UserCheck size={18} /> Official Portal</h3>
                        <p className="text-sm text-gray-600 font-medium mb-4">Ready to register for real? Use the official government portal.</p>
                        <a href="https://eshram.gov.in" target="_blank" rel="noopener noreferrer"
                            className="flex items-center justify-center gap-2 w-full py-3 bg-[#FAFAF7] border border-gray-200 rounded-xl text-[#1E3A2F] font-bold hover:bg-gray-100 transition-colors">
                            Visit eshram.gov.in <ExternalLink size={16} />
                        </a>
                    </div>
                </div>

                {/* Mock Registration Interface */}
                <div className="col-span-1 lg:col-span-7 bg-white rounded-3xl p-8 shadow-sm border border-[#CFE3D8]">
                    <div className="flex items-center gap-3 mb-8 pb-6 border-b border-gray-100">
                        <div className="p-3 bg-emerald-100 rounded-xl"><FileBadge size={24} className="text-emerald-600" /></div>
                        <div>
                            <h2 className="text-xl font-black text-[#1E3A2F]">Mock Registration</h2>
                            <p className="text-sm font-medium text-gray-400">Practice filling the form safely here.</p>
                        </div>
                    </div>

                    <div className="flex gap-2 mb-8">
                        {[1, 2, 3].map(s => (
                            <div key={s} className={`h-2 flex-1 rounded-full transition-all duration-500 ${s <= step ? 'bg-emerald-500' : 'bg-gray-100'}`} />
                        ))}
                    </div>

                    {step === 1 && (
                        <div className="space-y-6">
                            <div>
                                <label className="block text-sm font-bold text-[#1E3A2F] mb-2">Aadhaar Number</label>
                                <input type="text" defaultValue="XXXX XXXX 1234" className="w-full bg-[#FAFAF7] border border-gray-200 rounded-xl px-4 py-3 font-medium outline-none focus:border-emerald-500 transition-colors" />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-[#1E3A2F] mb-2">Aadhaar Linked Mobile</label>
                                <input type="text" defaultValue="+91 98765 43210" className="w-full bg-[#FAFAF7] border border-gray-200 rounded-xl px-4 py-3 font-medium outline-none focus:border-emerald-500 transition-colors" />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-[#1E3A2F] mb-2">Full Name (as per Aadhaar)</label>
                                <input type="text" defaultValue={profile?.name || "Ketan Gaikwad"} className="w-full bg-[#FAFAF7] border border-gray-200 rounded-xl px-4 py-3 font-medium outline-none focus:border-emerald-500 transition-colors" />
                            </div>
                        </div>
                    )}

                    {step === 2 && (
                        <div className="space-y-6">
                            <div>
                                <label className="block text-sm font-bold text-[#1E3A2F] mb-2">Primary Occupation (NCO Code)</label>
                                <select defaultValue={profile?.occupation} className="w-full bg-[#FAFAF7] border border-gray-200 rounded-xl px-4 py-3 font-medium outline-none focus:border-emerald-500 transition-colors">
                                    <option>Delivery Partner / Gig Worker</option>
                                    <option>Driver / Cab Aggregator</option>
                                    <option>Freelancer</option>
                                    <option>Construction Worker</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-[#1E3A2F] mb-2">Bank Account (DBT)</label>
                                <input type="text" placeholder="Account Number" defaultValue="KOTAK 811 ···" className="w-full bg-[#FAFAF7] border border-gray-200 rounded-xl px-4 py-3 font-medium outline-none focus:border-emerald-500 transition-colors mb-3" />
                                <input type="text" placeholder="IFSC Code" defaultValue={profile ? "KKBK0000958" : ""} className="w-full bg-[#FAFAF7] border border-gray-200 rounded-xl px-4 py-3 font-medium outline-none focus:border-emerald-500 transition-colors" />
                            </div>
                        </div>
                    )}

                    {step === 3 && (
                        <div className="flex flex-col items-center justify-center py-10">
                            <ShieldCheck size={80} className="text-emerald-500 mb-6" />
                            <h3 className="text-2xl font-black text-[#1E3A2F] mb-2">You are ready!</h3>
                            <p className="text-center text-gray-500 font-medium max-w-sm mb-4">
                                You successfully navigated the mock setup. In the real portal, you'd receive your UAN like:
                            </p>
                            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl px-6 py-4 text-center mb-6">
                                <p className="text-[10px] font-black uppercase tracking-widest text-emerald-500 mb-1">Your UAN (Sample)</p>
                                <p className="text-xl font-black text-[#1E3A2F]">{profile?.uan || "UAN-MH-28-2024-XXXXXXX"}</p>
                            </div>
                            <button onClick={() => setStep(1)} className="text-emerald-600 font-bold hover:underline">Restart Mock Form</button>
                        </div>
                    )}

                    {step < 3 && (
                        <div className="mt-8 pt-6 border-t border-gray-100 flex justify-end">
                            <button onClick={() => setStep(step + 1)} className="bg-[#1E3A2F] text-white px-8 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-emerald-900 transition-colors">
                                Next Step <ArrowRight size={18} />
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
