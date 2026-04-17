"use client"

import React, { useState } from "react"
import { TrendingUp } from "lucide-react"
import { CartesianGrid, Area, AreaChart, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts"
import { useFirestoreUserId, useMoneyWeather, useTransactions, transactionsForWeatherApi, persistMoneyWeatherAnalytics } from "../../lib/useFirestore"

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[#1E3A2F] text-white px-4 py-2 rounded-xl shadow-xl text-xs font-bold font-sans">
        <p className="opacity-60 mb-1">{label}</p>
        <p>₹{payload[0].value.toLocaleString('en-IN')}</p>
      </div>
    )
  }
  return null
}

export function ForecastChart() {
  const [activeTab, setActiveTab] = useState("30D")
  const { userId } = useFirestoreUserId()
  const { data: weather, loading } = useMoneyWeather(userId)
  const { transactions } = useTransactions(userId)

  // Auto-trigger AI if missing (needs transactions from client for API)
  React.useEffect(() => {
    if (!userId || transactions.length === 0) return;
    const refresh = async () => {
      try {
        const payload = transactionsForWeatherApi(transactions)
        const res = await fetch('/api/weather-forecast', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId,
            txCount: transactions.length,
            transactions: payload,
          }),
        })
        const data = await res.json()
        if (!res.ok || data.error) throw new Error(data.error || res.statusText)
        await persistMoneyWeatherAnalytics(userId, data, transactions.length)
      } catch (e) {
        console.error('Forecast refresh error:', e);
      }
    };
    if (!weather) refresh();
  }, [userId, weather, transactions.length]);

  const getData = () => {
    if (!weather?.forecastData) return []
    const count = activeTab === "7D" ? 7 : activeTab === "30D" ? 30 : 90
    return weather.forecastData.slice(0, count)
  }

  const solvencyIncrease = weather ? Math.round((weather.confidenceNearTerm - 80)) : 12; // Dynamic-ish placeholder

  return (
    <div className="w-full bg-white border border-[#CFE3D8] rounded-[32px] overflow-hidden shadow-xl shadow-emerald-900/5 h-full flex flex-col">
      {/* Header */}
      <div className="flex flex-row items-center justify-between pb-2 pt-6 px-6">
        <div>
          <h3 className="text-xl font-bold text-[#1E3A2F]">Liquidity Forecast</h3>
          <p className="text-gray-400 text-xs mt-0.5">Probabilistic cashflow projection</p>
        </div>

        {/* Period Tabs */}
        <div className="flex bg-[#FAFAF7] p-1 rounded-xl border border-[#CFE3D8]">
          {["7D", "30D", "90D"].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-3 py-1 text-[9px] font-bold rounded-lg transition-all ${
                activeTab === tab
                  ? "bg-[#1E3A2F] text-white shadow-md"
                  : "text-gray-400 hover:text-[#1E3A2F]"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Chart */}
      <div className="flex-1 min-h-0 px-4 pb-2">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={getData()} margin={{ left: 0, right: 10, top: 10, bottom: 0 }}>
            <defs>
              <linearGradient id="colorBalanceDash" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10b981" stopOpacity={0.8} />
                <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="#E6EFEA" />
            <XAxis
              dataKey="day"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              interval={activeTab === "7D" ? 0 : activeTab === "30D" ? 4 : 15}
              tick={{ fontSize: 9, fill: '#9CA3AF', fontWeight: 600 }}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tickFormatter={(v) => `₹${v / 1000}k`}
              tick={{ fontSize: 9, fill: '#9CA3AF', fontWeight: 600 }}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ stroke: '#1E3A2F', strokeWidth: 1 }} />
            <Area
              type="monotone"
              dataKey="balance"
              stroke="#10b981"
              strokeWidth={3}
              fillOpacity={1}
              fill="url(#colorBalanceDash)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Footer */}
      <div className="flex flex-col gap-1 pb-6 px-6 pt-2 border-t border-[#CFE3D8]/30">
        <div className="flex gap-2 items-center font-bold text-[#1E3A2F] text-sm">
          {solvencyIncrease >= 0 ? 'Confidence increased' : 'Confidence decreased'} by {Math.abs(solvencyIncrease)}% 
          <TrendingUp className={`h-4 w-4 ${solvencyIncrease >= 0 ? 'text-emerald-500' : 'text-rose-500 rotate-180'}`} />
        </div>
        <p className="text-gray-400 text-[10px]">
          Agentic AI analyzing {weather?.lastTxCount || 0} patterns for {activeTab} period.
        </p>
      </div>
    </div>
  )
}