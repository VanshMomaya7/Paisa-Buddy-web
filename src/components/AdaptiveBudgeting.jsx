"use client";
import React, { useState, useEffect } from 'react';
import { Target, TrendingDown, Layers, Zap, ArrowUpRight, ArrowRight, Brain, Sparkles, RefreshCw, Globe, ExternalLink, AlertTriangle, TrendingUp, ShieldCheck } from 'lucide-react';
import { useFirestoreUserId, useBudgets, useMoneyWeather, useTransactions } from '../lib/useFirestore';

// ── Mode Definitions ─────────────────────────────────────────────────────────
const MODES = {
  Survival: {
    label: 'Survival',
    tagline: 'Bare essentials only',
    color: 'bg-rose-500',
    textColor: 'text-rose-600',
    bgLight: 'bg-rose-50 border-rose-100',
    icon: <AlertTriangle size={18} />,
    dailyCap: 1800,
    description: 'Emergency protocol: Only housing, food, fuel. All discretionary spend frozen.',
    envelopeMultiplier: { Housing: 1.0, 'Vehicle & Fuel': 0.8, 'Groceries & Food': 0.7, 'Health & Medical': 0.9, Communication: 1.0, Utilities: 1.0, 'Safety Buffer': 1.0, Flexible: 0.1 },
    tip: 'You are in crisis mode. Swipe delivery 12+ hrs/day to exit this mode within 10 days.',
    savingsTarget: '40%',
  },
  Normal: {
    label: 'Normal',
    tagline: 'Balanced spending',
    color: 'bg-amber-500',
    textColor: 'text-amber-600',
    bgLight: 'bg-amber-50 border-amber-100',
    icon: <Target size={18} />,
    dailyCap: 4250,
    description: 'Standard protocol: All envelopes funded. Moderate discretionary spend allowed.',
    envelopeMultiplier: { Housing: 1.0, 'Vehicle & Fuel': 1.0, 'Groceries & Food': 1.0, 'Health & Medical': 1.0, Communication: 1.0, Utilities: 1.0, 'Safety Buffer': 1.0, Flexible: 0.8 },
    tip: 'Stable month. Hit 8+ daily deliveries to accelerate to Growth mode.',
    savingsTarget: '25%',
  },
  Growth: {
    label: 'Growth',
    tagline: 'Invest in growth',
    color: 'bg-emerald-500',
    textColor: 'text-emerald-600',
    bgLight: 'bg-emerald-50 border-emerald-100',
    icon: <TrendingUp size={18} />,
    dailyCap: 6500,
    description: 'Abundance protocol: Safety buffer fully funded. Extra income redirected to skills and assets.',
    envelopeMultiplier: { Housing: 1.0, 'Vehicle & Fuel': 1.1, 'Groceries & Food': 1.2, 'Health & Medical': 1.2, Communication: 1.0, Utilities: 1.0, 'Safety Buffer': 1.5, Flexible: 2.0 },
    tip: 'Great month! Consider a ₹2,000 SIP in ELSS mutual funds for 80C deduction.',
    savingsTarget: '35%',
  },
};

const COLOR_MAP = {
  indigo: 'bg-indigo-500', emerald: 'bg-emerald-500', teal: 'bg-teal-500',
  amber: 'bg-amber-500', rose: 'bg-rose-500', blue: 'bg-blue-500',
  slate: 'bg-slate-500', purple: 'bg-purple-500',
};

const INSIGHT_STYLES = {
  warning: { bg: 'bg-amber-50 border-amber-100', icon: 'bg-amber-100 text-amber-600', title: 'text-amber-900', text: 'text-amber-700' },
  success: { bg: 'bg-emerald-50 border-emerald-100', icon: 'bg-emerald-100 text-emerald-600', title: 'text-emerald-900', text: 'text-emerald-700' },
  tip: { bg: 'bg-blue-50 border-blue-100', icon: 'bg-blue-100 text-blue-600', title: 'text-blue-900', text: 'text-blue-700' },
};

// ── Market Intel Card (SerpAPI) ───────────────────────────────────────────────
const SERP_QUERIES = [
  { label: '⛽ Petrol Pune', q: 'petrol price Pune today 2026' },
  { label: '🛒 Grocery Prices', q: 'vegetable grocery prices Maharashtra today' },
  { label: '🏍️ Bike Servicing', q: 'bike servicing cost 2-wheeler Pune 2026' },
  { label: '📱 Jio Plans', q: 'Jio prepaid recharge plans 2026' },
];

function MarketIntelCard() {
  const [selected, setSelected] = useState(0);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchData = async (idx) => {
    setSelected(idx);
    setLoading(true);
    setData(null);
    try {
      const res = await fetch(`/api/market-data?q=${encodeURIComponent(SERP_QUERIES[idx].q)}`);
      const json = await res.json();
      setData(json);
    } catch (e) {
      setData({ error: true });
    }
    setLoading(false);
  };

  useEffect(() => { fetchData(0); }, []);

  return (
    <div className="bg-white rounded-3xl p-6 shadow-sm border border-[#CFE3D8] col-span-1 md:col-span-2">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-bold text-gray-500 flex items-center gap-2">
          <Globe size={18} /> Live Market Intel · SerpAPI
        </h3>
        <button onClick={() => fetchData(selected)} className="text-[10px] font-black uppercase tracking-widest text-gray-400 hover:text-[#1E3A2F] flex items-center gap-1 transition-colors">
          <RefreshCw size={12} className={loading ? 'animate-spin' : ''} /> Refresh
        </button>
      </div>

      {/* Query Tabs */}
      <div className="flex gap-2 flex-wrap mb-5">
        {SERP_QUERIES.map((q, i) => (
          <button key={i} onClick={() => fetchData(i)}
            className={`px-3 py-1.5 rounded-xl text-[11px] font-black transition-all ${selected === i ? 'bg-[#1E3A2F] text-white shadow-md' : 'bg-[#FAFAF7] text-gray-500 border border-[#CFE3D8] hover:border-[#1E3A2F]'}`}>
            {q.label}
          </button>
        ))}
      </div>

      {loading && (
        <div className="space-y-3">
          {[1, 2].map(i => <div key={i} className="h-14 bg-[#FAFAF7] rounded-2xl animate-pulse" />)}
        </div>
      )}

      {!loading && data && !data.error && (
        <div className="space-y-3">
          {data.answer && (
            <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-100">
              <p className="text-[10px] font-black uppercase tracking-widest text-emerald-600 mb-1">Direct Answer</p>
              <p className="text-sm font-bold text-[#1E3A2F]">{data.answer}</p>
            </div>
          )}
          {(data.results || []).map((r, i) => (
            <div key={i} className="p-4 bg-[#FAFAF7] rounded-2xl border border-[#CFE3D8] hover:border-[#1E3A2F]/30 transition-colors">
              <p className="text-xs font-bold text-[#1E3A2F] mb-1 leading-snug">{r.title}</p>
              {r.snippet && <p className="text-[11px] text-gray-500 font-medium leading-relaxed">{r.snippet}</p>}
            </div>
          ))}
        </div>
      )}

      {!loading && data?.error && (
        <p className="text-xs text-gray-400 font-medium text-center py-4">Could not fetch live data. Check SerpAPI key.</p>
      )}

      <p className="text-[10px] text-gray-300 font-medium mt-4">Powered by SerpAPI · Prices impact your budget envelopes in real-time ↑</p>
    </div>
  );
}

// ── AI Insights Panel ─────────────────────────────────────────────────────────
function AIInsightsPanel({ budgets, settings, transactions, weather, mode }) {
  const [insights, setInsights] = useState(null);
  const [loading, setLoading] = useState(false);
  const [score, setScore] = useState(null);
  const [summary, setSummary] = useState('');
  const [error, setError] = useState('');

  const fetchInsights = async () => {
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/budget-insights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ budgets, settings, transactions, weather, mode }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Request failed');
      }
      setInsights(data.insights || []);
      setScore(typeof data.score === 'number' ? data.score : null);
      setSummary(data.summary || '');
    } catch (e) {
      console.error(e);
      setError('Could not load insights. Check your connection and Groq API key.');
      setInsights(null);
      setScore(null);
      setSummary('');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (budgets.length > 0 && !insights && !loading) fetchInsights();
  }, [budgets.length]);

  const scoreBg = score >= 75 ? 'from-emerald-500 to-teal-600' : score >= 50 ? 'from-amber-400 to-orange-500' : 'from-rose-500 to-rose-700';

  return (
    <div className="bg-white rounded-3xl p-6 shadow-sm border border-[#CFE3D8]">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-bold text-gray-500 flex items-center gap-2"><Brain size={18} /> Agentic AI insights</h3>
        <button onClick={fetchInsights} disabled={loading} className="text-[10px] font-black uppercase tracking-widest text-gray-400 hover:text-[#1E3A2F] flex items-center gap-1 transition-colors disabled:opacity-50">
          <RefreshCw size={12} className={loading ? 'animate-spin' : ''} /> {loading ? 'Analyzing...' : 'Refresh'}
        </button>
      </div>

      {score !== null && !loading && (
        <div className="mb-4 flex items-center gap-4">
          <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${scoreBg} flex items-center justify-center shrink-0`}>
            <span className="text-white font-black text-lg">{score}</span>
          </div>
          <div>
            <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-0.5">Budget Health Score</p>
            <p className="text-sm font-bold text-[#1E3A2F] leading-snug">{summary}</p>
          </div>
        </div>
      )}

      {error && (
        <p className="text-xs text-rose-600 font-medium mb-3 rounded-xl border border-rose-100 bg-rose-50 px-3 py-2">{error}</p>
      )}

      {loading && (
        <div className="space-y-3">
          {[1, 2, 3].map(i => <div key={i} className="h-16 bg-[#FAFAF7] rounded-2xl animate-pulse" />)}
          <p className="text-center text-xs text-gray-400"><Sparkles size={12} className="inline mr-1" />Agentic AI analyzing your data...</p>
        </div>
      )}

      {!loading && insights && insights.length > 0 && (
        <div className="space-y-3">
          {insights.map((ins, i) => {
            const s = INSIGHT_STYLES[ins.type] || INSIGHT_STYLES.tip;
            return (
              <div key={i} className={`p-4 rounded-2xl border flex gap-3 items-start ${s.bg}`}>
                <div className={`p-2 rounded-xl shrink-0 ${s.icon}`}>
                  {ins.type === 'warning' ? <TrendingDown size={16} /> : ins.type === 'success' ? <ArrowUpRight size={16} /> : <Sparkles size={16} />}
                </div>
                <div>
                  <p className={`text-xs font-bold mb-0.5 ${s.title}`}>{ins.title}</p>
                  <p className={`text-[11px] font-medium leading-relaxed ${s.text}`}>{ins.detail}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {!loading && (!insights || insights.length === 0) && (
        <button
          type="button"
          onClick={fetchInsights}
          disabled={loading}
          className="w-full bg-[#1E3A2F] text-white px-6 py-3 rounded-2xl font-black text-sm flex items-center gap-2 justify-center hover:bg-emerald-900 transition-all disabled:opacity-60"
        >
          <Brain size={16} /> Generate AI insights
        </button>
      )}
    </div>
  );
}

// ── Main Component ─────────────────────────────────────────────────────────────
export default function AdaptiveBudgeting() {
  const { userId } = useFirestoreUserId();
  const { budgets, settings, loading } = useBudgets(userId);
  const { data: weather } = useMoneyWeather(userId);
  const { transactions } = useTransactions(userId);
  const [mode, setMode] = useState('Normal');

  const modeConfig = MODES[mode];
  const dailyCap = modeConfig.dailyCap;
  const spentToday = settings?.spentToday || 1180;
  const spentPct = Math.min(100, Math.round((spentToday / dailyCap) * 100));

  const totalIncome = transactions.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const totalExpenses = transactions.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const savingsRate = totalIncome > 0 ? Math.round(((totalIncome - totalExpenses) / totalIncome) * 100) : 0;

  // Compute per-mode envelope allocations
  const modeEnvelopes = budgets.map(b => {
    const mult = modeConfig.envelopeMultiplier[b.name] || 1.0;
    return { ...b, modeAllocated: Math.round(b.max * mult), modeMax: Math.round(b.max * mult) };
  });
  const totalModeAllocated = modeEnvelopes.reduce((s, b) => s + b.modeAllocated, 0);

  return (
    <div className="flex-1 p-8 ml-0 md:ml-64 bg-[#FAFAF7] min-h-screen">
      <header className="mb-8">
        <h1 className="text-3xl font-black text-[#1E3A2F] tracking-tight">Adaptive Budgeting</h1>
        <p className="text-sm font-medium text-gray-500 mt-1">
          Dynamic constraints for volatile incomes · {loading ? 'Syncing...' : `${budgets.length} envelopes · Firebase + Agentic AI + SerpAPI`}
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">

        {/* ── Mode Selector ── */}
        <div className="col-span-1 bg-white rounded-3xl p-6 shadow-sm border border-[#CFE3D8]">
          <h3 className="text-sm font-bold text-gray-400 mb-4 flex items-center gap-2 uppercase tracking-widest">
            <Zap size={16} /> Budget Mode
          </h3>
          <div className="space-y-3">
            {Object.entries(MODES).map(([key, cfg]) => (
              <button key={key} onClick={() => setMode(key)}
                className={`w-full flex items-center justify-between px-5 py-4 rounded-2xl border-2 transition-all ${mode === key
                  ? `border-current ${cfg.bgLight}`
                  : 'border-transparent bg-[#FAFAF7] hover:bg-gray-50'}`}>
                <div className="flex items-center gap-3">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-white ${cfg.color}`}>
                    {cfg.icon}
                  </div>
                  <div className="text-left">
                    <span className={`text-sm font-black block ${mode === key ? cfg.textColor : 'text-[#1E3A2F]'}`}>{cfg.label}</span>
                    <span className="text-[10px] text-gray-400 font-medium">{cfg.tagline}</span>
                  </div>
                </div>
                <div className="text-right">
                  <span className={`text-xs font-black ${mode === key ? cfg.textColor : 'text-gray-400'}`}>₹{cfg.dailyCap.toLocaleString('en-IN')}</span>
                  <span className="text-[9px] text-gray-300 block">/day cap</span>
                </div>
              </button>
            ))}
          </div>

          {/* Mode Stats */}
          <div className="mt-5 pt-5 border-t border-[#CFE3D8] space-y-2.5">
            <div className="flex justify-between text-xs font-bold">
              <span className="text-gray-400">Mode Budget</span>
              <span className="text-[#1E3A2F]">₹{totalModeAllocated.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between text-xs font-bold">
              <span className="text-gray-400">Savings Target</span>
              <span className={modeConfig.textColor}>{modeConfig.savingsTarget}</span>
            </div>
            <div className="flex justify-between text-xs font-bold">
              <span className="text-gray-400">Actual Savings</span>
              <span className="text-[#1E3A2F]">{savingsRate}%</span>
            </div>
          </div>

          {/* Mode Tip */}
          <div className={`mt-4 p-3 rounded-2xl border text-[11px] font-bold leading-relaxed ${modeConfig.bgLight} ${modeConfig.textColor}`}>
            💡 {modeConfig.tip}
          </div>
        </div>

        {/* ── Spend Velocity ── */}
        <div className="col-span-2 bg-[#1E3A2F] rounded-3xl p-6 shadow-xl relative overflow-hidden text-white">
          <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
            <Target size={120} />
          </div>

          {/* Mode badge */}
          <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl mb-4 text-[10px] font-black uppercase tracking-widest ${mode === 'Survival' ? 'bg-rose-500/20 text-rose-300' : mode === 'Growth' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-amber-500/20 text-amber-300'}`}>
            {modeConfig.icon} {mode} Protocol Active
          </div>

          <div className="relative z-10">
            <h2 className="text-2xl font-black mb-1">Spend Velocity</h2>
            <p className="text-sm text-white/60 font-medium mb-6">{modeConfig.description}</p>

            <div className="flex justify-between items-end mb-3">
              <div>
                <p className="text-4xl font-black tracking-tighter">₹{dailyCap.toLocaleString('en-IN')}</p>
                <p className="text-xs text-emerald-300 font-medium mt-1">Daily Cap · {mode} Mode</p>
              </div>
              <div className="text-right">
                <p className={`text-xl font-bold ${spentPct > 80 ? 'text-rose-400' : 'text-white/70'}`}>-₹{spentToday.toLocaleString('en-IN')}</p>
                <p className="text-xs text-white/50 font-medium">Spent Today</p>
              </div>
            </div>

            <div className="w-full bg-white/10 h-3 rounded-full overflow-hidden">
              <div className={`h-full rounded-full transition-all duration-1000 ease-out ${spentPct > 80 ? 'bg-rose-400' : mode === 'Growth' ? 'bg-emerald-400' : mode === 'Survival' ? 'bg-rose-400' : 'bg-amber-400'}`}
                style={{ width: `${spentPct}%` }} />
            </div>
            <p className="text-[10px] text-white/50 mt-2 font-medium">{spentPct}% of daily cap · ₹{(dailyCap - spentToday).toLocaleString('en-IN')} remaining</p>

            {/* Stats row */}
            <div className="mt-6 grid grid-cols-3 gap-3">
              {[
                { label: 'Total Transactions', value: transactions.length },
                { label: 'Income Events', value: transactions.filter(t => t.type === 'income').length },
                { label: 'Expense Events', value: transactions.filter(t => t.type === 'expense').length },
              ].map((s, i) => (
                <div key={i} className="bg-white/10 rounded-2xl p-3 backdrop-blur-sm">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-white/50">{s.label}</p>
                  <p className="text-2xl font-black mt-1">{s.value}</p>
                </div>
              ))}
            </div>

            {/* Mode comparison hint */}
            <div className="mt-4 flex gap-3">
              {Object.entries(MODES).filter(([k]) => k !== mode).map(([k, c]) => (
                <button key={k} onClick={() => setMode(k)}
                  className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-white/40 hover:text-white/80 transition-colors">
                  Switch to {k} (₹{c.dailyCap.toLocaleString('en-IN')}/day) →
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── Bottom Grid ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

        {/* Budget Envelopes — mode-adjusted */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-[#CFE3D8]">
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-sm font-bold text-gray-500 flex items-center gap-2">
              <ShieldCheck size={18} /> Envelopes · {mode} Mode
            </h3>
            <span className={`text-[10px] font-black uppercase tracking-widest px-2 py-1 rounded-lg ${modeConfig.bgLight} ${modeConfig.textColor}`}>{mode}</span>
          </div>
          <div className="space-y-4">
            {loading
              ? [1, 2, 3, 4].map(i => <div key={i} className="h-10 bg-[#FAFAF7] rounded-xl animate-pulse" />)
              : modeEnvelopes.map((env) => {
                  const mult = modeConfig.envelopeMultiplier[env.name] || 1.0;
                  const pct = Math.min(100, Math.round((env.spent || 0) / env.modeAllocated * 100)) || Math.round((env.allocated / env.max) * 100);
                  const colorClass = COLOR_MAP[env.color] || 'bg-emerald-500';
                  return (
                    <div key={env.id}>
                      <div className="flex justify-between items-center mb-1.5">
                        <p className="text-sm font-bold text-[#1E3A2F] flex items-center gap-2">
                          <span>{env.icon}</span>{env.name}
                          {mult !== 1.0 && (
                            <span className={`text-[9px] font-black px-1.5 py-0.5 rounded ${mult > 1 ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                              {mult > 1 ? `+${Math.round((mult - 1) * 100)}%` : `${Math.round((mult - 1) * 100)}%`}
                            </span>
                          )}
                        </p>
                        <p className="text-xs font-bold text-gray-500">₹{env.modeAllocated.toLocaleString('en-IN')}</p>
                      </div>
                      <div className="w-full bg-[#FAFAF7] h-2.5 rounded-full overflow-hidden">
                        <div className={`h-full ${colorClass} rounded-full transition-all duration-700`} style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
          </div>
        </div>

        {/* AI Insights */}
        <AIInsightsPanel budgets={budgets} settings={settings} transactions={transactions} weather={weather} mode={mode} />

        {/* SerpAPI Market Intel */}
        <MarketIntelCard />
      </div>
    </div>
  );
}
