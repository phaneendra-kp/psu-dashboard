import React, { useState, useEffect } from 'react';
import type { StockInfo } from '../data/psuStocks';

interface Props {
  stockInfo: StockInfo;
}

export default function LivePriceWidget({ stockInfo }: Props) {
  const [quote, setQuote] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [errorStatus, setErrorStatus] = useState<string | null>(null);

  useEffect(() => {
    async function fetchProxyPrice() {
      try {
        // Calling our own same-origin backend SSR proxy to bypass CORS
        const res = await fetch(`/api/stock/${stockInfo.ticker}`);
        const data = await res.json();
        
        if (data.error) {
          throw new Error(data.message);
        }

        const payload = {
          price: data.currentPrice,
          prevClose: data.previousClose,
          change: data.dayChange,
          changePercent: data.dayChangePercent,
          dayHigh: data.dayHigh || "N/A",
          dayLow: data.dayLow || "N/A",
          fiftyTwoHigh: data.weekHigh52 || "N/A",
          fiftyTwoLow: data.weekLow52 || "N/A",
          marketCap: data.marketCap || "N/A",
          pe: data.peRatio || "N/A",
          isLive: true
        };
        
        setQuote(payload);
        // Broadcast custom event for the calculator below
        window.dispatchEvent(new CustomEvent('onLivePriceUpdate', { detail: payload }));
        
      } catch (err) {
        // Fallback to our dummy data
        const fallbackPayload = {
          price: stockInfo.fallbackPrice,
          prevClose: stockInfo.fallbackPrice - stockInfo.fallbackChange,
          change: stockInfo.fallbackChange,
          changePercent: stockInfo.fallbackChangePercent,
          dayHigh: "N/A",
          dayLow: "N/A",
          fiftyTwoHigh: "N/A",
          fiftyTwoLow: "N/A",
          marketCap: "N/A",
          pe: "N/A",
          isLive: false
        };
        setQuote(fallbackPayload);
        setErrorStatus('Live data temporarily unavailable');
        
        // Broadcast fallback event for the calculator
        window.dispatchEvent(new CustomEvent('onLivePriceUpdate', { detail: fallbackPayload }));
      } finally {
        setLoading(false);
      }
    }

    fetchProxyPrice();
  }, [stockInfo.ticker, stockInfo.fallbackPrice, stockInfo.fallbackChange, stockInfo.fallbackChangePercent]);

  if (loading) {
    return (
      <div className="bg-white border border-gray-200 rounded-xl p-6 mb-8 shadow-sm">
        {/* Skeleton UI */}
        <div className="animate-pulse">
           <div className="h-4 bg-gray-200 rounded w-24 mb-4"></div>
           <div className="flex gap-4 items-end mb-8">
             <div className="h-10 bg-gray-200 rounded w-32"></div>
             <div className="h-6 bg-gray-200 rounded w-48"></div>
           </div>
           
           <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4 border-t border-gray-100 pt-4 mt-4">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="flex flex-col gap-2">
                  <div className="h-3 bg-gray-100 rounded w-16"></div>
                  <div className="h-4 bg-gray-200 rounded w-20"></div>
                </div>
              ))}
           </div>
        </div>
      </div>
    );
  }

  const isPositive = quote.change >= 0;

  const formatLargeNum = (num: any) => {
    if (typeof num !== 'number') return num;
    if (num >= 1e12) return `₹${(num / 1e12).toFixed(2)} Trillion`;
    if (num >= 1e7) return `₹${(num / 1e7).toFixed(2)} Crore`;
    return `₹${num.toFixed(2)}`;
  };

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-6 mb-8 shadow-sm relative overflow-hidden">
      {!quote.isLive && (
         <div className="absolute top-0 w-full left-0 bg-gray-100 text-gray-500 text-xs text-center py-1 font-semibold border-b border-gray-200">
             {errorStatus} — Showing Last Available Price
         </div>
      )}
      
      <div className={`mt-${!quote.isLive ? '4' : '0'} mb-6 flex flex-wrap justify-between items-end gap-4`}>
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-sm font-medium text-gray-500 uppercase tracking-widest">Market Price</span>
            {quote.isLive && <span className="flex items-center gap-1 text-xs font-bold text-green-600 bg-green-50 px-2 py-0.5 rounded-full"><span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></span> Live</span>}
          </div>
          <div className="flex items-baseline gap-3">
            <span className="text-4xl font-bold text-[#1C1E21]">₹{quote.price?.toFixed(2)}</span>
            <span className={`text-lg font-bold ${isPositive ? 'text-green-600' : 'text-red-500'}`}>
               {isPositive ? '+' : ''}{quote.change?.toFixed(2)} ({isPositive ? '+' : ''}{quote.changePercent?.toFixed(2)}%)
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4 border-t border-gray-100 pt-4">
        <div className="flex flex-col">
          <span className="text-xs text-gray-400 font-medium uppercase tracking-wider mb-1">Prev Close</span>
          <span className="text-sm font-semibold text-[#1C1E21]">{typeof quote.prevClose === 'number' ? `₹${quote.prevClose.toFixed(2)}` : 'N/A'}</span>
        </div>
        <div className="flex flex-col">
          <span className="text-xs text-gray-400 font-medium uppercase tracking-wider mb-1">Day High</span>
          <span className="text-sm font-semibold text-[#1C1E21]">{typeof quote.dayHigh === 'number' ? `₹${quote.dayHigh.toFixed(2)}` : 'N/A'}</span>
        </div>
        <div className="flex flex-col">
          <span className="text-xs text-gray-400 font-medium uppercase tracking-wider mb-1">Day Low</span>
          <span className="text-sm font-semibold text-[#1C1E21]">{typeof quote.dayLow === 'number' ? `₹${quote.dayLow.toFixed(2)}` : 'N/A'}</span>
        </div>
        <div className="flex flex-col">
          <span className="text-xs text-gray-400 font-medium uppercase tracking-wider mb-1">52W High</span>
          <span className="text-sm font-semibold text-[#1C1E21]">{typeof quote.fiftyTwoHigh === 'number' ? `₹${quote.fiftyTwoHigh.toFixed(2)}` : 'N/A'}</span>
        </div>
        <div className="flex flex-col">
          <span className="text-xs text-gray-400 font-medium uppercase tracking-wider mb-1">Market Cap</span>
          <span className="text-sm font-semibold text-[#1C1E21]">{formatLargeNum(quote.marketCap)}</span>
        </div>
        <div className="flex flex-col">
          <span className="text-xs text-gray-400 font-medium uppercase tracking-wider mb-1">P/E Ratio</span>
          <span className="text-sm font-semibold text-[#1C1E21]">{typeof quote.pe === 'number' ? quote.pe.toFixed(2) : 'N/A'}</span>
        </div>
      </div>
    </div>
  );
}
