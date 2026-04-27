import React, { useState, useEffect } from 'react';
import { PSU_STOCKS, SECTORS, type StockInfo } from '../data/psuStocks';

export default function LeaderboardView() {
  const [selectedSector, setSelectedSector] = useState("All");
  const [sortType, setSortType] = useState<'yield' | 'amount'>('yield');
  const [stocks, setStocks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchAllPrices() {
      // Get base list based on fallback data for initial ranking
      const baseStocks = [...PSU_STOCKS].sort((a, b) => {
        const yieldA = (a.history[a.history.length - 1].amount / a.fallbackPrice);
        const yieldB = (b.history[b.history.length - 1].amount / b.fallbackPrice);
        return yieldB - yieldA;
      }).slice(0, 30); // Take top 30 to ensure we have enough even after filter

      try {
        // Fetch live prices for these candidates
        const updatedStocks = await Promise.all(baseStocks.map(async (s) => {
          try {
            const res = await fetch(`/api/stock/${s.ticker}`);
            const data = await res.json();
            if (data.error) throw new Error("API Error");
            
            const currentDiv = s.history[s.history.length - 1].amount;
            const livePrice = data.currentPrice;
            const yieldPct = (currentDiv / livePrice) * 100;

            // Calculate 5Y Avg Growth
            const first = s.history[0].amount;
            const last = s.history[s.history.length - 1].amount;
            const avgGrowth = first > 0 ? (Math.pow(last / first, 1 / (s.history.length - 1)) - 1) * 100 : 0;

            return {
              ...s,
              livePrice,
              yieldPct,
              avgGrowth,
              currentDiv,
              isLive: true
            };
          } catch (e) {
            // Fallback
            const currentDiv = s.history[s.history.length - 1].amount;
            const yieldPct = (currentDiv / s.fallbackPrice) * 100;
            const first = s.history[0].amount;
            const last = s.history[s.history.length - 1].amount;
            const avgGrowth = first > 0 ? (Math.pow(last / first, 1 / (s.history.length - 1)) - 1) * 100 : 0;

            return {
              ...s,
              livePrice: s.fallbackPrice,
              yieldPct,
              avgGrowth,
              currentDiv,
              isLive: false
            };
          }
        }));

        setStocks(updatedStocks);
      } catch (err) {
        console.error("Leaderboard fetch failed", err);
      } finally {
        setLoading(false);
      }
    }

    fetchAllPrices();
  }, []);

  const filteredAndSorted = stocks
    .filter(s => selectedSector === "All" || s.sector === selectedSector)
    .sort((a, b) => {
      if (sortType === 'yield') return b.yieldPct - a.yieldPct;
      return b.currentDiv - a.currentDiv;
    })
    .slice(0, 20);

  return (
    <div className="space-y-6">
      {/* Controls */}
      <div className="flex flex-col md:flex-row justify-between items-center bg-white p-4 rounded-xl border border-gray-200 shadow-sm gap-4">
        <div className="flex items-center gap-3 w-full md:w-auto">
          <label className="text-sm font-bold text-gray-600">Sector:</label>
          <select 
            value={selectedSector}
            onChange={(e) => setSelectedSector(e.target.value)}
            className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-[#1877F2] focus:border-[#1877F2] block w-full p-2 font-bold"
          >
            <option value="All">All Sectors</option>
            {SECTORS.map(s => (
              <option key={s.name} value={s.name}>{s.name}</option>
            ))}
          </select>
        </div>

        <div className="flex bg-gray-100 p-1 rounded-lg w-full md:w-auto">
          <button 
            onClick={() => setSortType('yield')}
            className={`flex-1 md:flex-none px-6 py-2 text-sm font-bold rounded-md transition-all ${sortType === 'yield' ? 'bg-white shadow text-[#1877F2]' : 'text-gray-500 hover:text-gray-700'}`}
          >
            By Yield (%)
          </button>
          <button 
            onClick={() => setSortType('amount')}
            className={`flex-1 md:flex-none px-6 py-2 text-sm font-bold rounded-md transition-all ${sortType === 'amount' ? 'bg-white shadow text-[#1877F2]' : 'text-gray-500 hover:text-gray-700'}`}
          >
            By Payout (₹)
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden overflow-x-auto no-scrollbar">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-4 text-left text-[10px] font-bold text-gray-400 uppercase tracking-widest">Rank</th>
              <th className="px-6 py-4 text-left text-[10px] font-bold text-gray-400 uppercase tracking-widest">Company</th>
              <th className="px-6 py-4 text-left text-[10px] font-bold text-gray-400 uppercase tracking-widest">Sector</th>
              <th className="px-6 py-4 text-right text-[10px] font-bold text-gray-400 uppercase tracking-widest">Last Payout</th>
              <th className="px-6 py-4 text-right text-[10px] font-bold text-gray-400 uppercase tracking-widest">Live Price</th>
              <th className="px-6 py-4 text-right text-[10px] font-bold text-gray-400 uppercase tracking-widest">Yield (%)</th>
              <th className="px-6 py-4 text-right text-[10px] font-bold text-gray-400 uppercase tracking-widest">5Y Growth</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {loading ? (
              [...Array(10)].map((_, i) => (
                <tr key={i} className="animate-pulse">
                  <td className="px-6 py-4"><div className="h-4 bg-gray-100 rounded w-4"></div></td>
                  <td className="px-6 py-4"><div className="h-4 bg-gray-100 rounded w-32"></div></td>
                  <td className="px-6 py-4"><div className="h-4 bg-gray-100 rounded w-24"></div></td>
                  <td className="px-6 py-4"><div className="h-4 bg-gray-100 rounded w-16 float-right"></div></td>
                  <td className="px-6 py-4"><div className="h-4 bg-gray-100 rounded w-16 float-right"></div></td>
                  <td className="px-6 py-4"><div className="h-4 bg-gray-100 rounded w-12 float-right"></div></td>
                  <td className="px-6 py-4"><div className="h-4 bg-gray-100 rounded w-12 float-right"></div></td>
                </tr>
              ))
            ) : (
                filteredAndSorted.map((stock, idx) => (
                <tr 
                  key={stock.ticker} 
                  className={`hover:bg-gray-50 transition-colors group ${idx < 3 ? 'bg-blue-50/30' : ''}`}
                >
                  <td className="px-6 py-4 text-sm font-bold text-gray-400">
                    {idx + 1}
                  </td>
                  <td className="px-6 py-4">
                    <a href={`/stock/${stock.ticker}`} className="flex flex-col">
                      <span className="font-bold text-[#1C1E21] group-hover:text-[#1877F2] transition-colors">{stock.name}</span>
                      <span className="text-[10px] font-bold text-gray-400 uppercase">{stock.ticker}</span>
                    </a>
                  </td>
                  <td className="px-6 py-4 text-xs font-semibold text-gray-500">
                    {stock.sector}
                  </td>
                  <td className="px-6 py-4 text-right font-bold text-[#1C1E21]">
                    ₹{stock.currentDiv.toFixed(2)}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex flex-col items-end">
                      <span className="font-bold text-[#1C1E21]">₹{stock.livePrice.toFixed(2)}</span>
                      {!stock.isLive && <span className="text-[9px] text-gray-400 font-bold uppercase">Cached</span>}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <span className={`inline-block px-2 py-1 rounded text-xs font-bold ${stock.yieldPct >= 7 ? 'bg-green-100 text-green-700' : 'bg-blue-50 text-[#1877F2]'}`}>
                      {stock.yieldPct.toFixed(2)}%
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right text-sm font-bold text-gray-600">
                    {stock.avgGrowth > 0 ? '+' : ''}{stock.avgGrowth.toFixed(1)}%
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
