import React, { useState, useEffect } from 'react';
import type { SectorInfo, StockInfo } from '../data/psuStocks';
import StockBadge from './StockBadge';

interface Props {
  sector: SectorInfo;
  stocks: StockInfo[];
}

export default function SectorCard({ sector, stocks }: Props) {
  const [topPerformer, setTopPerformer] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isLive, setIsLive] = useState(false);

  useEffect(() => {
    async function fetchTopPerformer() {
      try {
        const symbols = stocks.map(s => s.yfTicker).join(',');
        const res = await fetch(`https://query1.finance.yahoo.com/v7/finance/quote?symbols=${symbols}`);
        
        if (!res.ok) throw new Error('CORS or Rate Limit');
        const data = await res.json();
        
        const quotes = data.quoteResponse.result;
        if (!quotes || quotes.length === 0) throw new Error('No data');

        // Find the one with highest regularMarketChangePercent
        let best = quotes[0];
        for (const q of quotes) {
          if (q.regularMarketChangePercent > best.regularMarketChangePercent) {
            best = q;
          }
        }

        // Map back to our stock info
        const stockData = stocks.find(s => s.yfTicker === best.symbol);
        
        if (stockData) {
          setTopPerformer({
            name: stockData.name,
            ticker: stockData.ticker,
            price: best.regularMarketPrice,
            changePercent: best.regularMarketChangePercent
          });
          setIsLive(true);
        } else {
          throw new Error('Unknown symbol mapping');
        }
      } catch (err) {
        // Fallback to our static mock data
        let bestStatic = stocks[0];
        for (const s of stocks) {
          if (s.fallbackChangePercent > bestStatic.fallbackChangePercent) {
            bestStatic = s;
          }
        }
        setTopPerformer({
          name: bestStatic.name,
          ticker: bestStatic.ticker,
          price: bestStatic.fallbackPrice,
          changePercent: bestStatic.fallbackChangePercent
        });
        setIsLive(false);
      } finally {
        setLoading(false);
      }
    }
    fetchTopPerformer();
  }, [stocks]);

  return (
    <a 
      href={`/sector/${sector.slug}`} 
      className="group block bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-all focus:outline-none focus:ring-2 focus:ring-[#1877F2] border-t-4 border-t-transparent hover:border-t-[#1877F2] flex flex-col h-full"
    >
      <div className="flex items-center justify-between mb-4">
        <span className="text-4xl" role="img" aria-label={sector.name}>{sector.icon}</span>
        <span className="inline-block bg-[#E7F3FF] text-[#1877F2] text-xs font-bold px-2 py-1 rounded-full group-hover:bg-[#1877F2] group-hover:text-white transition-colors">
          {stocks.length} {stocks.length === 1 ? 'Company' : 'Companies'}
        </span>
      </div>
      <h2 className="text-xl font-bold text-[#1C1E21] leading-tight mb-4">
        {sector.name}
      </h2>
      
      {/* Top Performer Preview */}
      <div className="mt-auto bg-gray-50 rounded-lg p-3 border border-gray-100">
        <div className="text-[10px] uppercase font-bold text-gray-500 tracking-wider mb-2 flex justify-between items-center">
          <span>Top Performer</span>
          {isLive && <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-green-500 rounded-full animate-pulse"></span> Live</span>}
        </div>
        
        {loading ? (
          <div className="h-10 flex items-center justify-center">
            <div className="w-4 h-4 border-2 border-[#1877F2] border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : topPerformer ? (
          <div>
            <div className="flex justify-between items-start mb-1">
              <div className="flex flex-col gap-1 overflow-hidden">
                <span className="font-semibold text-sm text-[#1C1E21] truncate pr-2">{topPerformer.name}</span>
                <StockBadge history={stocks.find(s => s.ticker === topPerformer.ticker)?.history || []} />
              </div>
              <span className="text-[#1877F2] text-xs font-bold">{topPerformer.ticker}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="font-bold text-[#1C1E21]">₹{topPerformer.price.toFixed(2)}</span>
              <span className={`text-xs font-bold px-1.5 py-0.5 rounded ${topPerformer.changePercent >= 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                {topPerformer.changePercent >= 0 ? '+' : ''}{topPerformer.changePercent.toFixed(2)}%
              </span>
            </div>
          </div>
        ) : null}
      </div>
    </a>
  );
}
