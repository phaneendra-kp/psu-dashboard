import React, { useState, useEffect } from 'react';
import { PSU_STOCKS, SECTORS, type StockInfo, generateProjections } from '../data/psuStocks';
import StockBadge from './StockBadge';

export default function CompareView() {
  const [selectedTickers, setSelectedTickers] = useState<string[]>([]);
  const [stocksData, setStocksData] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [suggestions, setSuggestions] = useState<StockInfo[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (searchTerm.trim().length > 1) {
      const filtered = PSU_STOCKS.filter(s => 
        (s.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
         s.ticker.toLowerCase().includes(searchTerm.toLowerCase())) &&
        !selectedTickers.includes(s.ticker)
      ).slice(0, 5);
      setSuggestions(filtered);
    } else {
      setSuggestions([]);
    }
  }, [searchTerm, selectedTickers]);

  const addStock = async (stock: StockInfo) => {
    if (selectedTickers.length >= 3) return;
    setLoading(true);
    setSearchTerm("");
    setSuggestions([]);
    
    try {
      const res = await fetch(`/api/stock/${stock.ticker}`);
      const live = await res.json();
      
      const projections = generateProjections(stock.history);
      
      const fullData = {
        ...stock,
        live: live.error ? null : live,
        projections: projections.projections,
        yieldPct: live.error 
          ? (stock.history[stock.history.length - 1].amount / stock.fallbackPrice) * 100
          : (stock.history[stock.history.length - 1].amount / live.currentPrice) * 100,
        avgGrowth: ((Math.pow(stock.history[stock.history.length-1].amount / stock.history[0].amount, 1/4) - 1) * 100)
      };

      setStocksData(prev => [...prev, fullData]);
      setSelectedTickers(prev => [...prev, stock.ticker]);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const removeStock = (ticker: string) => {
    setStocksData(prev => prev.filter(s => s.ticker !== ticker));
    setSelectedTickers(prev => prev.filter(t => t !== ticker));
  };

  const getWinner = (rowKey: string, isLowerBetter = false) => {
    if (stocksData.length < 2) return null;
    let winnerIdx = 0;
    let bestVal = getVal(stocksData[0], rowKey);

    for (let i = 1; i < stocksData.length; i++) {
      const currentVal = getVal(stocksData[i], rowKey);
      if (typeof currentVal !== 'number') continue;
      
      if (isLowerBetter) {
        if (currentVal < bestVal) {
          bestVal = currentVal;
          winnerIdx = i;
        }
      } else {
        if (currentVal > bestVal) {
          bestVal = currentVal;
          winnerIdx = i;
        }
      }
    }
    return winnerIdx;
  };

  const getVal = (stock: any, key: string) => {
    if (key === 'price') return stock.live?.currentPrice || stock.fallbackPrice;
    if (key === 'mcap') return stock.live?.marketCap || 0;
    if (key === 'pe') return stock.live?.peRatio || 999;
    if (key === 'yield') return stock.yieldPct;
    if (key === 'growth') return stock.avgGrowth;
    if (key.startsWith('div_')) {
        const year = parseInt(key.split('_')[1]);
        return stock.history.find(h => h.year === year)?.amount || 0;
    }
    if (key.startsWith('pred_')) {
        const year = parseInt(key.split('_')[1]);
        return stock.projections.find(p => p.year === year)?.expectedAmount || 0;
    }
    return 0;
  };

  const Row = ({ label, rowKey, isLowerBetter = false, format = (v: any) => v }: any) => {
    const winnerIdx = getWinner(rowKey, isLowerBetter);
    return (
      <tr className="border-b border-gray-100">
        <td className="px-6 py-4 text-xs font-bold text-gray-500 bg-gray-50/50 w-48 uppercase tracking-wider">{label}</td>
        {stocksData.map((s, i) => (
          <td key={s.ticker} className={`px-6 py-4 text-center font-semibold text-sm ${winnerIdx === i ? 'bg-blue-50 text-[#1877F2]' : 'text-gray-700'}`}>
            {format(getVal(s, rowKey))}
          </td>
        ))}
        {/* Fill empty columns */}
        {[...Array(3 - stocksData.length)].map((_, i) => (
          <td key={i} className="px-6 py-4 bg-gray-50/20"></td>
        ))}
      </tr>
    );
  };

  return (
    <div className="space-y-8">
      {/* Search Input */}
      <div className="max-w-xl mx-auto relative">
        <div className="flex items-center bg-white border-2 border-gray-200 rounded-xl px-4 py-3 focus-within:border-[#1877F2] transition-all shadow-sm">
          <svg className="w-5 h-5 text-gray-400 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input 
            type="text" 
            placeholder="Search and select up to 3 stocks to compare..."
            className="w-full focus:outline-none text-gray-700 font-medium"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          {loading && <div className="w-5 h-5 border-2 border-[#1877F2] border-t-transparent rounded-full animate-spin"></div>}
        </div>

        {suggestions.length > 0 && (
          <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-200 rounded-xl shadow-xl z-50 overflow-hidden">
            {suggestions.map(s => (
              <button 
                key={s.ticker}
                onClick={() => addStock(s)}
                className="w-full px-5 py-3 text-left hover:bg-gray-50 flex justify-between items-center transition-colors border-b border-gray-50 last:border-0"
              >
                <div>
                  <p className="font-bold text-[#1C1E21]">{s.name}</p>
                  <p className="text-xs text-gray-400 font-bold uppercase">{s.ticker} • {s.sector}</p>
                </div>
                <span className="text-[#1877F2] text-xs font-bold">+ Select</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {stocksData.length > 0 ? (
        <div className="bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto no-scrollbar">
            <table className="w-full table-fixed min-w-[700px]">
              <thead>
                <tr className="bg-white">
                  <th className="px-6 py-8 border-b border-gray-200 w-48">
                    <button 
                      onClick={() => { setStocksData([]); setSelectedTickers([]); }}
                      className="text-[10px] font-bold text-red-500 uppercase tracking-widest hover:text-red-600 transition-colors"
                    >
                      Clear All
                    </button>
                  </th>
                  {stocksData.map(s => (
                    <th key={s.ticker} className="px-6 py-8 border-b border-gray-200 relative group">
                      <button 
                        onClick={() => removeStock(s.ticker)}
                        className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity bg-red-50 text-red-500 p-1 rounded hover:bg-red-100"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                      </button>
                      <div className="flex flex-col items-center">
                        <span className="text-[10px] font-bold text-[#1877F2] uppercase tracking-widest mb-1">{s.ticker}</span>
                        <h3 className="text-sm font-bold text-[#1C1E21] truncate w-full text-center mb-2">{s.name}</h3>
                        <StockBadge history={s.history} />
                      </div>
                    </th>
                  ))}
                  {[...Array(3 - stocksData.length)].map((_, i) => (
                    <th key={i} className="px-6 py-8 border-b border-gray-200 bg-gray-50/20 text-center text-gray-300 font-bold text-xs uppercase tracking-widest">
                       Slots Available
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <Row label="Sector" rowKey="" format={(v: any, s: any) => s.sector } />
                <Row label="Current Price" rowKey="price" format={(v: number) => `₹${v.toFixed(2)}`} />
                <Row label="Dividend Yield" rowKey="yield" format={(v: number) => `${v.toFixed(2)}%`} />
                <Row label="P/E Ratio" rowKey="pe" isLowerBetter={true} format={(v: any) => v === 999 ? 'N/A' : v.toFixed(2)} />
                <Row label="Avg Growth (5Y)" rowKey="growth" format={(v: number) => `${v.toFixed(1)}%`} />
                
                <tr className="bg-gray-100/30">
                    <td colSpan={4} className="px-6 py-2 text-[10px] font-bold text-gray-400 uppercase tracking-widest">Historical Dividends (₹)</td>
                </tr>
                <Row label="FY2024 Payout" rowKey="div_2024" format={(v: number) => `₹${v.toFixed(2)}`} />
                <Row label="FY2023 Payout" rowKey="div_2023" format={(v: number) => `₹${v.toFixed(2)}`} />
                <Row label="FY2022 Payout" rowKey="div_2022" format={(v: number) => `₹${v.toFixed(2)}`} />
                <Row label="FY2021 Payout" rowKey="div_2021" format={(v: number) => `₹${v.toFixed(2)}`} />
                <Row label="FY2020 Payout" rowKey="div_2020" format={(v: number) => `₹${v.toFixed(2)}`} />

                <tr className="bg-gray-100/30">
                    <td colSpan={4} className="px-6 py-2 text-[10px] font-bold text-[#1877F2] uppercase tracking-widest">Projected Dividends (₹)</td>
                </tr>
                <Row label="Predicted FY2025" rowKey="pred_2025" format={(v: number) => `~₹${v.toFixed(2)}`} />
                <Row label="Predicted FY2026" rowKey="pred_2026" format={(v: number) => `~₹${v.toFixed(2)}`} />
                <Row label="Predicted FY2027" rowKey="pred_2027" format={(v: number) => `~₹${v.toFixed(2)}`} />
                
                <tr className="bg-gray-100/50">
                    <td className="px-6 py-4 text-xs font-bold text-gray-500 bg-gray-50 w-48 uppercase tracking-wider">52W High/Low</td>
                    {stocksData.map(s => (
                        <td key={s.ticker} className="px-6 py-4 text-center font-bold text-xs text-gray-600">
                           {s.live ? `H: ₹${s.live.weekHigh52?.toFixed(1) || 'N/A'} / L: ₹${s.live.weekLow52?.toFixed(1) || 'N/A'}` : 'N/A'}
                        </td>
                    ))}
                    {[...Array(3 - stocksData.length)].map((_, i) => (
                        <td key={i} className="px-6 py-4 bg-gray-50/20"></td>
                    ))}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="py-20 text-center bg-white rounded-2xl border-2 border-dashed border-gray-200">
           <div className="w-16 h-16 bg-blue-50 text-[#1877F2] rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>
           </div>
           <h2 className="text-xl font-bold text-[#1C1E21] mb-2">Ready to Compare</h2>
           <p className="text-gray-500 max-w-sm mx-auto">Use the search bar above to select up to 3 stocks. We'll pull live metrics for a side-by-side analysis.</p>
        </div>
      )}
    </div>
  );
}
