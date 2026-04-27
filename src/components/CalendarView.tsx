import React, { useState } from 'react';
import { PSU_STOCKS, SECTORS } from '../data/psuStocks';

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

export default function CalendarView() {
  const [selectedSector, setSelectedSector] = useState("All");
  const currentMonthIdx = new Date().getMonth(); // 0-based

  const filteredStocks = selectedSector === "All" 
    ? PSU_STOCKS 
    : PSU_STOCKS.filter(s => s.sector === selectedSector);

  const stocksByMonth = Array.from({ length: 12 }, (_, i) => 
    filteredStocks.filter(s => s.dividendMonth === i + 1)
  );

  const currentMonthStocks = stocksByMonth[currentMonthIdx];
  const totalMonthDiv = currentMonthStocks.reduce((sum, s) => sum + (s.history[s.history.length - 1].amount || 0), 0);

  return (
    <div className="space-y-8">
      {/* Summary Strip */}
      <div className="bg-[#1877F2] text-white rounded-xl shadow-lg p-6 flex flex-col md:flex-row justify-between items-center gap-4">
        <div>
          <h2 className="text-xl font-bold">{MONTH_NAMES[currentMonthIdx]} Overview</h2>
          <p className="opacity-90">{currentMonthStocks.length} PSU stocks paying dividends this month — Total ₹{totalMonthDiv.toFixed(2)} per share combined</p>
        </div>
        
        <div className="flex items-center gap-3 w-full md:w-auto">
          <label className="text-sm font-bold whitespace-nowrap">Filter by Sector:</label>
          <select 
            value={selectedSector}
            onChange={(e) => setSelectedSector(e.target.value)}
            className="bg-white/20 border border-white/30 text-white text-sm rounded-lg focus:ring-white focus:border-white block w-full p-2 font-bold focus:outline-none"
          >
            <option className="text-gray-900" value="All">All Sectors</option>
            {SECTORS.map(s => (
              <option key={s.name} className="text-gray-900" value={s.name}>{s.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* 12-Month Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {stocksByMonth.map((monthStocks, idx) => (
          <div 
            key={idx} 
            className={`bg-white rounded-xl shadow-sm border p-5 flex flex-col h-full transition-all ${idx === currentMonthIdx ? 'border-[#1877F2] ring-2 ring-[#1877F2]/20' : 'border-gray-200'}`}
          >
            <div className="flex justify-between items-center mb-4">
              <h3 className={`font-bold text-lg ${idx === currentMonthIdx ? 'text-[#1877F2]' : 'text-gray-700'}`}>
                {MONTH_NAMES[idx]}
              </h3>
              {idx === currentMonthIdx && (
                <span className="bg-[#1877F2] text-white text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">Current</span>
              )}
            </div>

            <div className="space-y-3 flex-1 overflow-y-auto max-h-48 no-scrollbar pr-1">
              {monthStocks.length > 0 ? (
                monthStocks.map(stock => (
                  <a 
                    key={stock.ticker}
                    href={`/stock/${stock.ticker}`}
                    className="block group p-2 rounded-lg hover:bg-gray-50 border border-transparent hover:border-gray-100 transition-all"
                  >
                    <div className="flex justify-between items-start">
                      <div className="overflow-hidden">
                        <p className="font-bold text-sm text-[#1C1E21] truncate">{stock.name}</p>
                        <p className="text-[10px] font-bold text-[#1877F2] uppercase tracking-wider">{stock.ticker}</p>
                      </div>
                      <p className="font-bold text-sm text-gray-700 whitespace-nowrap ml-2">₹{(stock.history[stock.history.length - 1].amount || 0).toFixed(2)}</p>
                    </div>
                  </a>
                ))
              ) : (
                <div className="h-full flex flex-col items-center justify-center opacity-30 py-8">
                  <div className="w-8 h-8 border-2 border-dashed border-gray-400 rounded-full mb-2"></div>
                  <p className="text-[10px] font-bold uppercase tracking-widest">No Payouts</p>
                </div>
              )}
            </div>
            
            {monthStocks.length > 0 && (
              <div className="mt-4 pt-3 border-t border-gray-50">
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                  {monthStocks.length} {monthStocks.length === 1 ? 'PSU' : 'Stocks'}
                </p>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
