"use client";
import React, { useState } from 'react';
import useAuthStore from '../store/useAuthStore';
import { ForecastChart } from './dashbord/ForcastChart';
import { Search, Bell, Plus, X, TrendingUp, TrendingDown, Wallet } from 'lucide-react';
import Link from 'next/link';
import SuperMoneyCard from './SuperMoneyCard';
import { useFirestoreUserId, useTransactions, addTransaction } from '../lib/useFirestore';

const CATEGORIES = ['Essentials', 'Vehicle', 'Food', 'Health', 'Communication', 'Utilities', 'Entertainment', 'Other'];

function AddExpenseModal({ userId, onClose }) {
    const [form, setForm] = useState({ title: '', amount: '', category: 'Essentials', type: 'expense' });
    const [saving, setSaving] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.title || !form.amount) return;
        setSaving(true);
        await addTransaction(userId, {
            title: form.title,
            amount: parseFloat(form.amount),
            category: form.category,
            type: form.type,
        });
        setSaving(false);
        onClose();
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
            <div className="bg-white rounded-[32px] p-8 w-full max-w-md shadow-2xl mx-4">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-black text-[#1E3A2F]">Add Transaction</h2>
                    <button onClick={onClose} className="p-2 rounded-xl hover:bg-gray-100 transition-colors">
                        <X size={20} className="text-gray-400" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    {/* Type Toggle */}
                    <div className="flex gap-2 p-1 bg-[#FAFAF7] rounded-2xl border border-[#CFE3D8]">
                        {['expense', 'income'].map(t => (
                            <button key={t} type="button"
                                onClick={() => setForm(f => ({ ...f, type: t }))}
                                className={`flex-1 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${form.type === t
                                    ? t === 'expense' ? 'bg-rose-500 text-white shadow-md' : 'bg-emerald-500 text-white shadow-md'
                                    : 'text-gray-400'}`}
                            >
                                {t === 'expense' ? '− Expense' : '+ Income'}
                            </button>
                        ))}
                    </div>

                    <input
                        type="text"
                        placeholder="Title (e.g. Petrol Pump)"
                        value={form.title}
                        onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                        className="w-full bg-[#FAFAF7] border border-[#CFE3D8] rounded-2xl px-4 py-3 text-sm font-bold text-[#1E3A2F] outline-none focus:border-emerald-400 transition-colors"
                        required
                    />

                    <div className="relative">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 font-black text-lg">₹</span>
                        <input
                            type="number"
                            placeholder="Amount"
                            value={form.amount}
                            onChange={e => setForm(f => ({ ...f, amount: e.target.value }))}
                            className="w-full bg-[#FAFAF7] border border-[#CFE3D8] rounded-2xl pl-10 pr-4 py-3 text-sm font-bold text-[#1E3A2F] outline-none focus:border-emerald-400 transition-colors"
                            required
                        />
                    </div>

                    <select
                        value={form.category}
                        onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
                        className="w-full bg-[#FAFAF7] border border-[#CFE3D8] rounded-2xl px-4 py-3 text-sm font-bold text-[#1E3A2F] outline-none focus:border-emerald-400 transition-colors"
                    >
                        {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                    </select>

                    <button
                        type="submit"
                        disabled={saving}
                        className="w-full bg-[#1E3A2F] text-white py-4 rounded-2xl font-black text-sm tracking-widest uppercase shadow-xl hover:bg-emerald-900 transition-all active:scale-95 disabled:opacity-60"
                    >
                        {saving ? 'Saving...' : 'Save Transaction'}
                    </button>
                </form>
            </div>
        </div>
    );
}

const Dashboard = () => {
    const { user } = useAuthStore();
    const { userId, loading: seedLoading } = useFirestoreUserId();
    const { transactions, loading: txLoading } = useTransactions(userId);
    const [showModal, setShowModal] = useState(false);

    // Compute summary stats from live transactions
    const totalIncome = transactions.filter(t => t.type === 'income').reduce((s, t) => s + (Number(t.amount) || 0), 0);
    const totalExpenses = transactions.filter(t => t.type === 'expense').reduce((s, t) => s + (Number(t.amount) || 0), 0);
    const balance = totalIncome - totalExpenses;

    const formatDate = (ts) => {
        if (!ts) return '';
        if (typeof ts === 'string') return new Date(ts).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
        if (ts instanceof Date) return ts.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
        if (ts?.seconds) return new Date(ts.seconds * 1000).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
        if (ts?.toDate) return ts.toDate().toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
        return '';
    };

    return (
        <>
            {showModal && <AddExpenseModal userId={userId} onClose={() => setShowModal(false)} />}

            <div className="min-h-screen bg-[#FAFAF7] text-[#1E3A2F] md:ml-64">
                <div className="p-8 pt-6">
                    {/* Header */}
                    <header className="flex justify-between items-center mb-8">
                        <div>
                            <h2 className="text-2xl font-black text-[#1E3A2F]">Dashboard</h2>
                            <p className="text-xs text-gray-400 font-medium mt-0.5">
                                {seedLoading ? 'Syncing database...' : `${transactions.length} transactions loaded`}
                            </p>
                        </div>

                        <div className="flex items-center gap-3">
                            <div className="relative hidden md:block">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                                <input type="text" placeholder="Search" className="pl-10 pr-4 py-2 rounded-xl border border-[#CFE3D8] bg-white text-sm focus:outline-none focus:ring-1 focus:ring-[#1E3A2F] w-56" />
                            </div>
                            <button
                                onClick={() => setShowModal(true)}
                                className="flex items-center gap-2 bg-[#1E3A2F] text-white px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-emerald-900 transition-all active:scale-95 shadow-lg"
                            >
                                <Plus size={16} /> Add
                            </button>
                            <button className="p-2 rounded-xl border border-[#CFE3D8] bg-white text-gray-500 hover:text-[#1E3A2F]">
                                <Bell size={18} />
                            </button>
                            <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center text-[#1E3A2F] text-xs font-bold ring-2 ring-white">
                                {user?.email?.[0].toUpperCase() || 'K'}
                            </div>
                        </div>
                    </header>

                    {/* Main Grid */}
                    <main className="grid grid-cols-1 md:grid-cols-3 gap-6">

                        {/* ROW 1: LIVE STATUS CARD */}
                        <div className="md:col-span-3 bg-[#1E3A2F] text-white rounded-[32px] p-10 flex flex-col md:flex-row justify-between items-center min-h-[200px] shadow-2xl shadow-emerald-900/20">
                            <div className="flex-1 mb-6 md:mb-0">
                                <div className="inline-block px-3 py-1 bg-emerald-500/20 text-emerald-300 text-[10px] font-bold uppercase tracking-widest rounded-lg mb-4 animate-pulse">
                                    Live — Firebase Connected
                                </div>
                                <h1 className="text-4xl font-bold mb-2">
                                    Welcome back, <span className="text-emerald-400">{user?.displayName || "Ketan Gaikwad"}</span>
                                </h1>
                                <p className="text-white/60 text-sm max-w-lg">
                                    Delivery Partner · Pune · Kotak 811 · {transactions.length} transactions tracked.
                                </p>
                            </div>

                            <div className="flex gap-6 border-t md:border-t-0 md:border-l border-white/10 pt-6 md:pt-0 md:pl-10 w-full md:w-auto">
                                <div className="flex flex-col">
                                    <span className="text-[10px] uppercase tracking-widest opacity-50 mb-1">Net Balance</span>
                                    <span className={`text-3xl font-mono font-light ${balance >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                                        ₹{Math.abs(balance).toLocaleString('en-IN')}
                                    </span>
                                </div>
                                <div className="w-[1px] h-12 bg-white/10" />
                                <div className="flex flex-col">
                                    <span className="text-[10px] uppercase tracking-widest opacity-50 mb-1">Income</span>
                                    <span className="text-3xl font-mono font-light">₹{totalIncome.toLocaleString('en-IN')}</span>
                                </div>
                                <div className="w-[1px] h-12 bg-white/10 hidden md:block" />
                                <div className="flex flex-col hidden md:flex">
                                    <span className="text-[10px] uppercase tracking-widest opacity-50 mb-1">Spent</span>
                                    <span className="text-3xl font-mono font-light text-rose-300">₹{totalExpenses.toLocaleString('en-IN')}</span>
                                </div>
                            </div>
                        </div>

                        {/* QUICK STAT CARDS */}
                        <div className="bg-white border border-[#CFE3D8] rounded-[28px] p-6 flex items-center gap-4 shadow-sm">
                            <div className="w-12 h-12 bg-emerald-100 rounded-2xl flex items-center justify-center">
                                <TrendingUp size={22} className="text-emerald-600" />
                            </div>
                            <div>
                                <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400">This Month Income</p>
                                <p className="text-2xl font-black text-[#1E3A2F]">₹{totalIncome.toLocaleString('en-IN')}</p>
                            </div>
                        </div>

                        <div className="bg-white border border-[#CFE3D8] rounded-[28px] p-6 flex items-center gap-4 shadow-sm">
                            <div className="w-12 h-12 bg-rose-100 rounded-2xl flex items-center justify-center">
                                <TrendingDown size={22} className="text-rose-500" />
                            </div>
                            <div>
                                <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Total Spent</p>
                                <p className="text-2xl font-black text-rose-500">₹{totalExpenses.toLocaleString('en-IN')}</p>
                            </div>
                        </div>

                        <div className="bg-white border border-[#CFE3D8] rounded-[28px] p-6 flex items-center gap-4 shadow-sm">
                            <div className="w-12 h-12 bg-blue-100 rounded-2xl flex items-center justify-center">
                                <Wallet size={22} className="text-blue-600" />
                            </div>
                            <div>
                                <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Savings Rate</p>
                                <p className="text-2xl font-black text-[#1E3A2F]">
                                    {totalIncome > 0 ? Math.round(((totalIncome - totalExpenses) / totalIncome) * 100) : 0}%
                                </p>
                            </div>
                        </div>

                        {/* CHART */}
                        <div className="md:col-span-2 h-[400px]">
                            <ForecastChart />
                        </div>

                        {/* CARD */}
                        <div className="md:col-span-1 flex flex-col gap-4">
                            <Link href="/credit" className="block relative flex-1 rounded-[32px] bg-transparent overflow-hidden min-h-[220px]">
                                <div className="absolute inset-0 flex items-center justify-center group-hover:scale-105 transition-transform duration-300">
                                    <div className="transform scale-[0.58] origin-center">
                                        <SuperMoneyCard name={user?.displayName || "KETAN GAIKWAD"} />
                                    </div>
                                </div>
                            </Link>
                            <Link href="/money-weather" className="bg-gradient-to-br from-emerald-500 to-teal-700 text-white rounded-[28px] p-5 flex items-center gap-4 hover:shadow-xl transition-all">
                                <span className="text-3xl">⛅</span>
                                <div>
                                    <p className="text-[10px] font-black uppercase tracking-widest opacity-70">Money Weather</p>
                                    <p className="text-lg font-black">Safe · 94% safe</p>
                                    <p className="text-xs opacity-70">Buffer: ~45 days</p>
                                </div>
                            </Link>
                        </div>

                        {/* TRANSACTIONS TABLE */}
                        <div className="md:col-span-3 bg-white border border-[#CFE3D8] rounded-[32px] p-8 shadow-lg">
                            <div className="flex justify-between items-center mb-6">
                                <div>
                                    <h3 className="text-xl font-black text-[#1E3A2F]">Recent Transactions</h3>
                                    <p className="text-xs text-gray-400 font-medium mt-0.5">Live from Firestore · {transactions.length} total</p>
                                </div>
                                <button
                                    onClick={() => setShowModal(true)}
                                    className="flex items-center gap-2 bg-[#1E3A2F] text-white px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-emerald-900 transition-all"
                                >
                                    <Plus size={14} /> Add Expense
                                </button>
                            </div>

                            {txLoading ? (
                                <div className="space-y-3">
                                    {[1, 2, 3].map(i => (
                                        <div key={i} className="h-16 bg-[#FAFAF7] rounded-2xl animate-pulse" />
                                    ))}
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {transactions.slice(0, 12).map((tx) => (
                                        <div key={tx.id} className="flex items-center justify-between p-4 bg-[#FAFAF7] rounded-2xl hover:bg-emerald-50/40 transition-colors">
                                            <div className="flex items-center gap-4">
                                                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-black text-sm ${tx.type === 'income' ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-500'}`}>
                                                    {tx.type === 'income' ? '↑' : '↓'}
                                                </div>
                                                <div>
                                                    <p className="font-bold text-sm text-[#1E3A2F]">{tx.title}</p>
                                                    <p className="text-[11px] text-gray-400 font-medium">{tx.category} · {formatDate(tx.date)}</p>
                                                </div>
                                            </div>
                                            <p className={`font-black text-sm ${tx.type === 'income' ? 'text-emerald-500' : 'text-rose-500'}`}>
                                                {tx.type === 'income' ? '+' : '-'}₹{(Number(tx.amount) || 0).toLocaleString('en-IN')}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                    </main>
                </div>
            </div>
        </>
    );
};

export default Dashboard;
