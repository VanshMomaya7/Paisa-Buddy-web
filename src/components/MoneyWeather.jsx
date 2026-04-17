"use client";
import React, { useState } from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, ReferenceLine } from 'recharts';
import { Sun, Cloud, AlertTriangle, ShieldAlert, Zap, Clock, TrendingDown, TrendingUp } from 'lucide-react';
import { useFirestoreUserId, useMoneyWeather, useTransactions, transactionsForWeatherApi, persistMoneyWeatherAnalytics } from '../lib/useFirestore';

export default function MoneyWeather() {
    const [horizon, setHorizon] = useState('30 Days');
    const { userId, loading: seedLoading } = useFirestoreUserId();
    const { data: weather, loading } = useMoneyWeather(userId);
    const { transactions } = useTransactions(userId);

    React.useEffect(() => {
        if (!userId || transactions.length === 0) return;
        const refresh = async () => {
            try {
                const payload = transactionsForWeatherApi(transactions);
                const res = await fetch('/api/weather-forecast', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        userId,
                        txCount: transactions.length,
                        transactions: payload,
                    }),
                });
                const data = await res.json();
                if (!res.ok || data.error) throw new Error(data.error || res.statusText);
                await persistMoneyWeatherAnalytics(userId, data, transactions.length);
            } catch (e) {
                console.error(e);
            }
        };
        if (!weather || weather.lastTxCount !== transactions.length) refresh();
    }, [userId, transactions.length, weather]);

    // Build chart data from transactions
    const buildChartData = () => {
        if (!weather?.forecastData) return [];
        const count = horizon === '7 Days' ? 7 : horizon === '30 Days' ? 30 : 90;
        return weather.forecastData.slice(0, Math.min(count, weather.forecastData.length));
    };

    const weatherColor = weather?.confidenceNearTerm >= 80
        ? { bg: 'from-emerald-500 to-teal-700', icon: <Sun className="text-yellow-300" size={28} />, label: 'Safe', desc: 'Liquidity stable. No storm in sight.' }
        : weather?.confidenceNearTerm >= 60
        ? { bg: 'from-amber-400 to-orange-600', icon: <Cloud className="text-white" size={28} />, label: 'Caution', desc: 'Mild volatility expected this month.' }
        : { bg: 'from-rose-500 to-rose-900', icon: <AlertTriangle className="text-white" size={28} />, label: 'Storm', desc: 'High default risk detected. Take action.' };

    return (
        <div className="flex-1 p-8 ml-0 md:ml-64 bg-[#FAFAF7] min-h-screen">
            <header className="mb-8 flex justify-between items-end">
                <div>
                    <h1 className="text-3xl font-black text-[#1E3A2F] tracking-tight">Money Weather</h1>
                    <p className="text-sm font-medium text-gray-500 mt-1">
                        Cash flow forecasting & risk assessment · {loading ? 'Loading...' : 'Live from Firebase'}
                    </p>
                </div>
                <div className="flex gap-2">
                    {['7 Days', '30 Days', '90 Days'].map(h => (
                        <button key={h} onClick={() => setHorizon(h)}
                            className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${horizon === h ? 'bg-[#1E3A2F] text-white shadow-md' : 'bg-white text-gray-400 hover:bg-gray-100'}`}>
                            {h}
                        </button>
                    ))}
                </div>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
                {/* Weather Status Card */}
                <div className={`col-span-1 bg-gradient-to-br ${weatherColor.bg} rounded-3xl p-6 text-white shadow-xl relative overflow-hidden`}>
                    <div className="relative z-10">
                        <div className="flex items-center gap-3 mb-1">
                            {weatherColor.icon}
                            <h2 className="text-lg font-bold opacity-90">Current Climate</h2>
                        </div>
                        <p className="text-4xl font-black mt-4">{weather?.weatherStatus || weatherColor.label}</p>
                        <p className="text-sm opacity-80 mt-2 font-medium">{weather?.weatherReason || weatherColor.desc}</p>
                        <div className="mt-6 flex items-center justify-between text-sm bg-white/20 px-4 py-3 rounded-2xl backdrop-blur-md">
                            <span className="font-semibold">Buffer Status:</span>
                            <span className="font-bold flex items-center gap-1">
                                <ShieldAlert size={16} />
                                {loading ? '...' : `~${weather?.emergencyBufferDays || 45} days`}
                            </span>
                        </div>

                        {/* Key numbers */}
                        <div className="mt-4 grid grid-cols-2 gap-3">
                            <div className="bg-white/10 rounded-2xl p-3 backdrop-blur-sm">
                                <p className="text-[10px] font-bold uppercase tracking-widest opacity-70">Monthly Income</p>
                                <p className="text-xl font-black">₹{(weather?.monthlyIncome || 0).toLocaleString('en-IN')}</p>
                            </div>
                            <div className="bg-white/10 rounded-2xl p-3 backdrop-blur-sm">
                                <p className="text-[10px] font-bold uppercase tracking-widest opacity-70">Monthly Spend</p>
                                <p className="text-xl font-black">₹{(weather?.monthlyExpenses || 0).toLocaleString('en-IN')}</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Main Forecast Chart */}
                <div className="col-span-2 bg-white rounded-3xl p-6 shadow-sm border border-emerald-100 relative">
                    <h3 className="text-sm font-bold text-gray-500 mb-6 flex items-center gap-2 uppercase tracking-widest">
                        <Cloud size={16} /> Probabilistic Balance Projection
                    </h3>
                    <div className="h-64 px-2">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={buildChartData()}>
                                <defs>
                                    <linearGradient id="colorBalance" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.8} />
                                        <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#9CA3AF' }} interval={4} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#9CA3AF' }} tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`} />
                                <Tooltip formatter={(v) => `₹${v.toLocaleString('en-IN')}`} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1)' }} />
                                <ReferenceLine y={weather?.survivalLine || 2000} label={{ value: 'Survival Line', position: 'right', fontSize: 10, fill: '#EF4444' }} stroke="#EF4444" strokeDasharray="4 4" />
                                <Area type="monotone" dataKey="balance" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorBalance)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Cash Burn Simulator */}
                <div className="bg-white rounded-3xl p-6 shadow-sm border border-emerald-100">
                    <h3 className="text-sm font-bold text-gray-500 mb-4 flex items-center gap-2"><Zap size={18} /> Cash Burn Simulator</h3>
                    <div className="space-y-4">
                        <div className="flex justify-between items-center bg-[#FAFAF7] p-4 rounded-2xl">
                            <div>
                                <p className="text-sm font-bold text-[#1E3A2F]">Emergency Buffer</p>
                                <p className="text-xs text-gray-500 font-medium">
                                    Lasts ~{loading ? '...' : weather?.emergencyBufferDays || 45} Days
                                </p>
                            </div>
                            <div className="text-right">
                                <p className="text-sm font-black text-emerald-600">₹{(weather?.emergencyBufferAmount || 8000).toLocaleString('en-IN')}</p>
                                <div className="h-2 w-24 bg-gray-200 rounded-full overflow-hidden mt-1">
                                    <div className="h-full bg-teal-500 rounded-full" style={{ width: `${Math.min(100, ((weather?.emergencyBufferDays || 45) / 60) * 100)}%` }} />
                                </div>
                            </div>
                        </div>
                        <div className="flex justify-between items-center bg-[#FAFAF7] p-4 rounded-2xl">
                            <div>
                                <p className="text-sm font-bold text-[#1E3A2F]">Burn Rate</p>
                                <p className="text-xs text-gray-500 font-medium">Currently stable</p>
                            </div>
                            <span className="font-black text-rose-500">₹{(weather?.burnRatePerDay || 850).toLocaleString('en-IN')}/day</span>
                        </div>
                        <div className="flex justify-between items-center bg-[#FAFAF7] p-4 rounded-2xl">
                            <div>
                                <p className="text-sm font-bold text-[#1E3A2F]">Net Monthly Surplus</p>
                                <p className="text-xs text-gray-500 font-medium">After all expenses</p>
                            </div>
                            <span className="font-black text-emerald-600">
                                ₹{((weather?.monthlyIncome || 18450) - (weather?.monthlyExpenses || 13680)).toLocaleString('en-IN')}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Risk Assessment */}
                <div className="bg-white rounded-3xl p-6 shadow-sm border border-emerald-100">
                    <h3 className="text-sm font-bold text-gray-500 mb-4 flex items-center gap-2"><Clock size={18} /> Risk Assessment (Bayesian)</h3>
                    <div className="space-y-4">
                        <div className="bg-[#FAFAF7] p-4 rounded-2xl">
                            <h4 className="text-sm font-bold text-[#1E3A2F] mb-1">Near-Term (0–30 Days)</h4>
                            <p className="text-xs text-emerald-600 font-bold mb-2">{weather?.confidenceNearTerm || 94}% Confidence of Survival</p>
                            <div className="w-full bg-gray-200 h-2 rounded-full">
                                <div className="bg-emerald-500 h-2 rounded-full transition-all duration-700" style={{ width: `${weather?.confidenceNearTerm || 94}%` }} />
                            </div>
                        </div>
                        <div className="bg-[#FAFAF7] p-4 rounded-2xl">
                            <h4 className="text-sm font-bold text-[#1E3A2F] mb-1">Mid-Term (30–90 Days)</h4>
                            <p className="text-xs text-amber-500 font-bold mb-2">{weather?.confidenceMidTerm || 68}% Confidence — Volatility expected</p>
                            <div className="w-full bg-gray-200 h-2 rounded-full">
                                <div className="bg-amber-400 h-2 rounded-full transition-all duration-700" style={{ width: `${weather?.confidenceMidTerm || 68}%` }} />
                            </div>
                        </div>
                        <div className="bg-[#FAFAF7] p-4 rounded-2xl">
                            <h4 className="text-sm font-bold text-[#1E3A2F] mb-1">Transaction Volume</h4>
                            <div className="flex justify-between items-center">
                                <span className="text-xs text-gray-500 font-medium">{transactions.length} tracked entries</span>
                                <div className="flex gap-2">
                                    <span className="text-[10px] bg-emerald-100 text-emerald-700 font-black px-2 py-1 rounded-lg">
                                        {transactions.filter(t => t.type === 'income').length} income
                                    </span>
                                    <span className="text-[10px] bg-rose-100 text-rose-700 font-black px-2 py-1 rounded-lg">
                                        {transactions.filter(t => t.type === 'expense').length} expense
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
