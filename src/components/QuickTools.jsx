"use client";
import React, { useState } from 'react';
import { Zap, ShieldAlert, BadgeInfo, AlertTriangle, ArrowRight, CheckCircle2, XCircle, RefreshCw, Globe } from 'lucide-react';
import { useFirestoreUserId, useLiquidity, useTransactions } from '../lib/useFirestore';

export default function QuickTools() {
    const { userId } = useFirestoreUserId();
    const liquidity = useLiquidity(userId);
    const { transactions } = useTransactions(userId);
    const [purchaseAmount, setPurchaseAmount] = useState('');
    const [verdict, setVerdict] = useState(null);
    const [loading, setLoading] = useState(false);
    const [marketData, setMarketData] = useState([]);
    const [loadingMarket, setLoadingMarket] = useState(false);

    const fetchMarketData = async () => {
        setLoadingMarket(true);
        try {
            const res = await fetch('/api/market-intel');
            const data = await res.json();
            setMarketData(data.marketData || []);
        } catch (e) {
            console.error(e);
        } finally {
            setLoadingMarket(false);
        }
    };

    React.useEffect(() => {
        fetchMarketData();
    }, []);

    const handleVerdict = async (e) => {
        e.preventDefault();
        const amt = parseInt(purchaseAmount);
        if (!amt || !userId) return;

        setLoading(true);
        try {
            const totalIncome = transactions.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
            const totalExpenses = transactions.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
            const currentBalance = totalIncome - totalExpenses;

            const res = await fetch('/api/evaluate-purchase', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    userId,
                    amount: amt,
                    liquidity: {
                        ...liquidity,
                        currentBalance
                    },
                    transactions: transactions.slice(0, 10)
                }),
            });
            const data = await res.json();
            setVerdict(data);
        } catch (e) {
            console.error(e);
            alert("Evaluation failed.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex-1 p-8 ml-0 md:ml-64 bg-[#FAFAF7] min-h-screen">
            <header className="mb-8">
                <h1 className="text-3xl font-black text-[#1E3A2F] tracking-tight">Quick Tools</h1>
                <p className="text-sm font-medium text-gray-500 mt-1">
                    Micro-utilities for rapid financial management · Live from Firebase
                </p>
            </header>

            {/* Live Liquidity Banner */}
            {liquidity && (
                <div className="mb-6 bg-[#1E3A2F] text-white rounded-3xl p-5 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className="w-3 h-3 bg-emerald-400 rounded-full animate-pulse" />
                        <div>
                            <p className="text-[10px] font-black uppercase tracking-widest text-emerald-300">Live Liquidity Status (Firebase)</p>
                            <p className="text-sm font-bold text-white mt-0.5">
                                Flexible remaining: <span className="text-emerald-400">₹{(liquidity.flexibleBudgetRemaining || 0).toLocaleString('en-IN')}</span>
                                &nbsp;·&nbsp; Daily cap left: <span className="text-emerald-400">₹{(liquidity.dailyCapRemaining || 0).toLocaleString('en-IN')}</span>
                            </p>
                        </div>
                    </div>
                    <button onClick={() => setVerdict(null)} className="p-2 hover:bg-white/10 rounded-xl transition-colors">
                        <RefreshCw size={16} className="text-emerald-300" />
                    </button>
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Split-Second Verdict */}
                <div className="bg-white rounded-3xl p-6 shadow-sm border border-[#CFE3D8] col-span-1 md:col-span-2 lg:col-span-1">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="bg-amber-100 p-2.5 rounded-xl text-amber-600"><Zap size={24} /></div>
                        <div>
                            <h2 className="text-lg font-black text-[#1E3A2F]">Split-Second Verdict</h2>
                            <p className="text-xs font-bold text-gray-400">Can I afford this right now?</p>
                        </div>
                    </div>

                    <form onSubmit={handleVerdict} className="mb-6">
                        <div className="relative">
                            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 font-black text-xl">₹</span>
                            <input type="number" value={purchaseAmount}
                                onChange={(e) => { setPurchaseAmount(e.target.value); setVerdict(null); }}
                                placeholder="Enter purchase amount..."
                                className="w-full bg-[#FAFAF7] border border-gray-200 rounded-2xl pl-10 pr-4 py-4 text-xl font-black text-[#1E3A2F] outline-none focus:border-amber-500 transition-colors"
                            />
                        </div>
                        <button type="submit" disabled={loading || !purchaseAmount}
                            className={`w-full mt-4 bg-[#1E3A2F] text-white py-4 rounded-2xl font-bold tracking-wide transition-all flex justify-center items-center gap-2 ${loading ? 'opacity-70 cursor-wait' : 'hover:shadow-lg'}`}>
                            {loading ? <RefreshCw className="animate-spin" size={20} /> : 'Evaluate Purchase'}
                        </button>
                    </form>

                    {verdict && !loading && (
                        <div className={`p-6 rounded-[32px] border animate-in fade-in slide-in-from-top-2 duration-500 ${verdict.decision === 'Approved' ? 'bg-emerald-50 border-emerald-100 text-emerald-900' :
                                verdict.decision === 'Warning' ? 'bg-amber-50 border-amber-100 text-amber-900' :
                                    'bg-rose-50 border-rose-100 text-rose-900'
                            }`}>
                            <div className="flex items-center gap-3 mb-4">
                                {verdict.decision === 'Approved' ? <CheckCircle2 className="text-emerald-500" /> :
                                    verdict.decision === 'Warning' ? <AlertTriangle className="text-amber-500" /> :
                                        <XCircle className="text-rose-500" />}
                                <h3 className="font-black text-lg uppercase tracking-tight">{verdict.decision} Verdict</h3>
                            </div>

                            <p className="text-sm font-bold mb-4 opacity-80 leading-relaxed italic">"{verdict.shortVerdict}"</p>

                            <div className="space-y-3 mb-6">
                                {verdict.reasoningPoints.map((point, i) => (
                                    <div key={i} className="flex items-start gap-2 text-xs font-medium">
                                        <div className="w-1.5 h-1.5 rounded-full bg-current mt-1.5 opacity-40 shrink-0" />
                                        <span>{point}</span>
                                    </div>
                                ))}
                            </div>

                            <div className="pt-4 border-t border-current/10">
                                <p className="text-[10px] font-black uppercase tracking-widest opacity-40 mb-1">AI Recommendation</p>
                                <p className="text-xs font-bold">{verdict.suggestion}</p>
                            </div>
                        </div>
                    )}
                </div>

                {/* Fraud Awareness */}
                <div className="bg-gradient-to-br from-rose-600 to-rose-900 text-white rounded-3xl p-6 shadow-xl col-span-1">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="bg-white/20 p-2.5 rounded-xl text-rose-100"><ShieldAlert size={24} /></div>
                        <div>
                            <h2 className="text-lg font-black">Fraud Radar</h2>
                            <p className="text-xs font-medium text-rose-200">Interactive scam awareness</p>
                        </div>
                    </div>

                    <div className="space-y-3">
                        {[
                            {
                                title: '"KYC Suspended" SMS Scam',
                                badge: 'Most Common in Pune',
                                msg: '"Dear Customer, your HDFC bank a/c will be blocked today. Click here to update PAN: http://bit.ly/kyc-update-now"',
                            },
                            {
                                title: '"Gig Incentive" UPI Scam',
                                badge: 'Targets Delivery Workers',
                                msg: '"Congratulations! You won ₹500 Swiggy bonus. Share your UPI PIN to claim: ..."',
                            },
                        ].map((scam, i) => (
                            <div key={i} className="bg-white/10 rounded-2xl p-4 backdrop-blur-sm border border-white/10">
                                <div className="flex items-center gap-2 mb-2">
                                    <BadgeInfo size={14} className="text-amber-300" />
                                    <span className="text-[10px] font-bold uppercase tracking-widest text-amber-300">{scam.badge}</span>
                                </div>
                                <h3 className="font-bold text-base mb-2">{scam.title}</h3>
                                <div className="bg-black/20 p-3 rounded-xl border border-white/5 relative">
                                    <div className="absolute top-2 right-2 text-rose-400"><AlertTriangle size={12} /></div>
                                    <p className="font-mono text-xs text-rose-200">{scam.msg}</p>
                                </div>
                            </div>
                        ))}
                    </div>

                    <button className="mt-4 flex items-center gap-2 text-sm font-bold hover:text-rose-200 transition-colors">
                        Take 90-sec Quiz <ArrowRight size={16} />
                    </button>
                </div>
            </div>
        </div>
    );
}
