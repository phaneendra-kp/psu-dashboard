import React, { useState, useEffect } from 'react';
import { PSU_STOCKS, SECTORS, type StockInfo, getBadge } from '../data/psuStocks';

interface PortfolioItem {
  stock: StockInfo;
  shares: number;
  livePrice: number;
}

export default function GoalTrackerView() {
  const [targetIncome, setTargetIncome] = useState<string>("100000");
  const [portfolio, setPortfolio] = useState<PortfolioItem[]>([]);
  const [loading, setLoading] = useState(false);

  const generatePortfolio = async (target: number) => {
    setLoading(true);
    // 1. Get eligible stocks (Consistent Payer or 5Y Consistent Grower)
    const eligible = PSU_STOCKS.filter(s => {
      const b = getBadge(s.history).label;
      return b === "5Y Consistent Grower" || b === "Consistent Payer";
    });

    // 2. Pick top 1 from unique sectors
    const bySector: Record<string, StockInfo[]> = {};
    eligible.forEach(s => {
      if (!bySector[s.sector]) bySector[s.sector] = [];
      bySector[s.sector].push(s);
    });

    const sectorWinners = Object.values(bySector).map(stocks => {
      return stocks.sort((a, b) => {
        const yA = (a.history[a.history.length-1].amount / a.fallbackPrice);
        const yB = (b.history[b.history.length-1].amount / b.fallbackPrice);
        return yB - yA;
      })[0];
    }).sort((a, b) => {
        const yA = (a.history[a.history.length-1].amount / a.fallbackPrice);
        const yB = (b.history[b.history.length-1].amount / b.fallbackPrice);
        return yB - yA;
    }).slice(0, 4); // Pick top 4 different sectors

    // 3. Fetch live prices for selected ones
    const newPortfolio: PortfolioItem[] = await Promise.all(sectorWinners.map(async (s) => {
      try {
        const res = await fetch(`/api/stock/${s.ticker}`);
        const data = await res.json();
        const price = data.error ? s.fallbackPrice : data.currentPrice;
        
        // Equal distribution of income for now
        const divPerShare = s.history[s.history.length - 1].amount;
        const targetShareIncome = target / sectorWinners.length;
        const shares = Math.ceil(targetShareIncome / divPerShare);
        
        return { stock: s, shares, livePrice: price };
      } catch (e) {
        return { stock: s, shares: 0, livePrice: s.fallbackPrice };
      }
    }));

    setPortfolio(newPortfolio);
    setLoading(false);
  };

  useEffect(() => {
    generatePortfolio(parseFloat(targetIncome) || 100000);
  }, []);

  const updateShares = (ticker: string, newShares: number) => {
    setPortfolio(prev => prev.map(item => 
      item.stock.ticker === ticker ? { ...item, shares: Math.max(0, newShares) } : item
    ));
  };

  const totalInvestment = portfolio.reduce((sum, item) => sum + (item.shares * item.livePrice), 0);
  const totalIncome = portfolio.reduce((sum, item) => sum + (item.shares * item.stock.history[item.stock.history.length - 1].amount), 0);
  const avgYield = totalInvestment > 0 ? (totalIncome / totalInvestment) * 100 : 0;

  return (
    <div className="space-y-10">
      {/* Goal Input Section */}
      <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-200 text-center max-w-2xl mx-auto">
        <label className="block text-sm font-bold text-gray-400 uppercase tracking-widest mb-4">I want to earn year from PSU dividends:</label>
        <div className="flex flex-col md:flex-row items-center gap-4">
          <div className="relative flex-1 group w-full">
            <span className="absolute left-6 top-4 text-2xl font-bold text-gray-300">₹</span>
            <input 
              type="number" 
              value={targetIncome}
              onChange={(e) => setTargetIncome(e.target.value)}
              className="w-full bg-gray-50 border-2 border-gray-100 rounded-xl py-4 pl-12 pr-6 text-2xl font-bold text-[#1C1E21] focus:outline-none focus:border-[#1877F2] transition-colors"
              placeholder="1,00,000"
            />
          </div>
          <button 
            onClick={() => generatePortfolio(parseFloat(targetIncome) || 0)}
            disabled={loading}
            className="w-full md:w-auto bg-[#1877F2] text-white px-8 py-5 rounded-xl font-bold text-lg hover:bg-[#166FE5] transition-colors shadow-lg shadow-blue-200 flex items-center justify-center gap-2"
          >
            {loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            ) : (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
            )}
            Recalculate
          </button>
        </div>
      </div>

      {portfolio.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Suggested List */}
          <div className="lg:col-span-2 space-y-6">
            <h2 className="text-xl font-bold text-[#1C1E21]">Suggested Portfolio Mix</h2>
            {portfolio.map((item) => {
              const divPerShare = item.stock.history[item.stock.history.length-1].amount;
              const badge = getBadge(item.stock.history);
              return (
                <div key={item.stock.ticker} className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
                  <div className="absolute top-0 left-0 w-1.5 h-full bg-[#1877F2] opacity-20 group-hover:opacity-100 transition-opacity"></div>
                  <div className="flex flex-col md:flex-row justify-between gap-6">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <span className="font-bold text-lg text-[#1C1E21]">{item.stock.name}</span>
                        <span className="bg-blue-50 text-[#1877F2] text-[10px] font-bold px-2 py-0.5 rounded tracking-widest">{item.stock.ticker}</span>
                      </div>
                      <div className="flex flex-wrap gap-2 mb-4">
                        <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider ${badge.color}`}>{badge.label}</span>
                        <span className="bg-gray-100 text-gray-500 text-[9px] font-bold uppercase py-0.5 px-2 rounded">{item.stock.sector}</span>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <p className="text-[10px] font-bold text-gray-400 mt-1 uppercase tracking-widest">Expected Income</p>
                          <p className="text-lg font-bold text-[#1877F2]">₹ {(item.shares * divPerShare).toLocaleString('en-IN')}</p>
                        </div>
                        <div>
                          <p className="text-[10px] font-bold text-gray-400 mt-1 uppercase tracking-widest">Current Price</p>
                          <p className="text-lg font-bold text-gray-700">₹ {item.livePrice.toFixed(2)}</p>
                        </div>
                      </div>
                    </div>

                    <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 min-w-[180px] text-center md:text-left">
                       <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Number of Shares</label>
                       <div className="flex items-center justify-center md:justify-start gap-3">
                          <button onClick={() => updateShares(item.stock.ticker, item.shares - 100)} className="w-8 h-8 flex items-center justify-center bg-white border border-gray-200 rounded-lg font-bold text-gray-500 hover:text-[#1877F2]">-</button>
                          <input 
                            type="number" 
                            value={item.shares} 
                            onChange={(e) => updateShares(item.stock.ticker, parseInt(e.target.value) || 0)}
                            className="bg-transparent text-lg font-bold text-[#1C1E21] w-20 text-center focus:outline-none"
                          />
                          <button onClick={() => updateShares(item.stock.ticker, item.shares + 100)} className="w-8 h-8 flex items-center justify-center bg-white border border-gray-200 rounded-lg font-bold text-gray-500 hover:text-[#1877F2]">+</button>
                       </div>
                       <p className="text-[10px] text-gray-400 mt-3 font-semibold italic">Spend: ₹ {(item.shares * item.livePrice).toLocaleString('en-IN')}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Aggregated Sidebar */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 bg-white rounded-2xl border-4 border-[#1877F2] p-8 shadow-xl">
              <h2 className="text-xl font-bold text-[#1C1E21] mb-6">Portfolio Summary</h2>
              
              <div className="space-y-6">
                <div>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Total Investment Needed</p>
                  <p className="text-3xl font-bold text-[#1C1E21]">₹ {totalInvestment.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</p>
                </div>
                
                <div className="grid grid-cols-2 gap-4 pt-6 border-t border-gray-100">
                   <div>
                     <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Annual Income</p>
                     <p className="text-xl font-bold text-green-600">₹ {totalIncome.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</p>
                   </div>
                   <div>
                     <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Avg Yield</p>
                     <p className="text-xl font-bold text-[#1877F2]">{avgYield.toFixed(2)}%</p>
                   </div>
                </div>

                <div className="bg-blue-50/50 p-4 rounded-xl border border-blue-100">
                  <p className="text-[10px] font-bold text-[#1877F2] uppercase tracking-widest mb-1 text-center">Monthly Dividend Stream</p>
                  <p className="text-2xl font-bold text-[#1877F2] text-center">₹ {(totalIncome / 12).toLocaleString('en-IN', { maximumFractionDigits: 0 })} <span className="text-xs font-normal">/ month</span></p>
                </div>

                <button 
                   onClick={() => generatePortfolio(parseFloat(targetIncome) || 0)}
                   className="w-full py-4 border-2 border-gray-100 rounded-xl text-gray-400 font-bold hover:bg-gray-50 hover:text-gray-600 transition-all text-sm uppercase tracking-widest"
                > Reset Suggestions </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
