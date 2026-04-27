import React, { useState, useEffect } from 'react';
import type { DividendHistory, ProjectedDividend } from '../data/psuStocks';

interface Props {
  history: DividendHistory[];
  projections: ProjectedDividend[];
  fallbackPrice: number;
}

export default function DividendCalculator({ history, projections, fallbackPrice }: Props) {
  const [activeTab, setActiveTab] = useState<'invest'|'earn'>('invest');
  const [currentPrice, setCurrentPrice] = useState<number>(fallbackPrice);
  const [priceIsLive, setPriceIsLive] = useState<boolean>(false);
  const [isManualPrice, setIsManualPrice] = useState<boolean>(false);
  
  // Create a unified timeline of all dividend records
  const timeline = [
    ...history.map(h => ({ year: h.year, amount: h.amount, isProjected: false })),
    ...projections.map(p => ({ year: p.year, amount: p.expectedAmount, isProjected: true }))
  ];
  
  // Default to the first projected year (or the last historical if no projections)
  const defaultYear = projections.length > 0 ? projections[0].year : history[history.length - 1].year;
  const [selectedYear, setSelectedYear] = useState<number>(defaultYear);
  
  // Inputs
  const [targetIncome, setTargetIncome] = useState<string>('50000');
  const [ownedSharesMode, setOwnedSharesMode] = useState<'shares'|'amount'>('shares');
  const [ownedSharesInput, setOwnedSharesInput] = useState<string>('1000');
  const [investAmountInput, setInvestAmountInput] = useState<string>('100000');

  // Listen for the LivePriceWidget to broadcast the fetched price
  useEffect(() => {
    const handlePriceUpdate = (e: any) => {
      if (e.detail && typeof e.detail.price === 'number') {
        setCurrentPrice(e.detail.price);
        setPriceIsLive(e.detail.isLive);
        if (!e.detail.isLive) {
            setIsManualPrice(true);
        }
      }
    };
    window.addEventListener('onLivePriceUpdate', handlePriceUpdate);
    return () => window.removeEventListener('onLivePriceUpdate', handlePriceUpdate);
  }, []);

  // Selected dividend amount
  const selectedDividend = timeline.find(t => t.year === selectedYear)?.amount || 0;

  // Calculators
  const calculateInvestMode = () => {
    const target = parseFloat(targetIncome) || 0;
    const sharesNeeded = selectedDividend > 0 ? target / selectedDividend : 0;
    const investmentNeeded = sharesNeeded * currentPrice;
    const yieldPercent = currentPrice > 0 ? (selectedDividend / currentPrice) * 100 : 0;
    return { sharesNeeded: Math.ceil(sharesNeeded), investmentNeeded, yieldPercent };
  };

  const calculateEarnMode = () => {
    let shares = 0;
    if (ownedSharesMode === 'shares') {
      shares = parseFloat(ownedSharesInput) || 0;
    } else {
      const invest = parseFloat(investAmountInput) || 0;
      shares = currentPrice > 0 ? invest / currentPrice : 0;
    }
    const expectedIncome = shares * selectedDividend;
    const yieldPercent = currentPrice > 0 ? (selectedDividend / currentPrice) * 100 : 0;
    return { expectedIncome, monthly: expectedIncome / 12, yieldPercent };
  };

  const investResults = calculateInvestMode();
  const earnResults = calculateEarnMode();

  return (
    <div className="bg-white border-t-4 border-t-[#1877F2] border border-gray-200 rounded-xl shadow-sm mb-10 overflow-hidden">
      <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between flex-wrap gap-4">
        <h2 className="text-xl font-bold text-[#1C1E21]">Dividend Income Calculator</h2>
        
        {/* Year Selector */}
        <div className="flex items-center gap-3">
          <label className="text-sm font-semibold text-gray-600">Base Year:</label>
          <select 
            value={selectedYear}
            onChange={(e) => setSelectedYear(parseInt(e.target.value))}
            className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-[#1877F2] focus:border-[#1877F2] block p-2 font-medium"
          >
            {timeline.map((t) => (
              <option key={t.year} value={t.year}>
                FY{t.year} {t.isProjected ? '(Predicted)' : ''}
              </option>
            ))}
          </select>
          <div className="bg-[#E7F3FF] text-[#1877F2] px-3 py-1.5 rounded-lg text-sm font-bold border border-blue-200">
             ₹{selectedDividend.toFixed(2)} / Share
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200">
        <button 
          onClick={() => setActiveTab('invest')}
          className={`flex-1 py-4 text-center font-bold text-sm transition-colors ${activeTab === 'invest' ? 'text-[#1877F2] border-b-2 border-[#1877F2] bg-blue-50/30' : 'text-gray-500 hover:bg-gray-50'}`}
        >
          How much to invest?
        </button>
        <button 
          onClick={() => setActiveTab('earn')}
          className={`flex-1 py-4 text-center font-bold text-sm transition-colors ${activeTab === 'earn' ? 'text-[#1877F2] border-b-2 border-[#1877F2] bg-blue-50/30' : 'text-gray-500 hover:bg-gray-50'}`}
        >
          How much will I earn?
        </button>
      </div>

      <div className="p-6">
        {/* Fallback Price Input */}
        {isManualPrice && (
            <div className="mb-6 p-3 bg-gray-50 border border-gray-200 rounded-lg flex items-center gap-3 max-w-sm">
                <label className="text-xs font-bold text-gray-600 tracking-wider uppercase">Manual Stock Price:</label>
                <div className="relative flex-1">
                    <span className="absolute left-3 top-2 text-gray-500 font-bold">₹</span>
                    <input 
                        type="number" 
                        value={currentPrice} 
                        onChange={(e) => setCurrentPrice(parseFloat(e.target.value) || 0)}
                        className="pl-7 pr-3 py-1.5 w-full border border-gray-300 rounded focus:ring-[#1877F2] focus:border-[#1877F2] text-sm font-bold"
                    />
                </div>
            </div>
        )}

        {/* --- MODE 1: INVEST --- */}
        {activeTab === 'invest' && (
          <div className="space-y-6">
            <div className="max-w-md">
              <label className="block text-sm font-semibold text-gray-700 mb-2">I want to earn this much per year from dividends:</label>
              <div className="relative">
                <span className="absolute left-4 top-3 text-gray-500 font-bold text-lg">₹</span>
                <input 
                  type="number" 
                  value={targetIncome}
                  onChange={(e) => setTargetIncome(e.target.value)}
                  className="pl-9 pr-4 py-3 w-full border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1877F2] focus:border-transparent text-lg font-bold text-[#1C1E21]"
                  placeholder="e.g. 50000"
                />
              </div>
            </div>

            <div className="bg-[#F0F2F5] rounded-xl p-6 border border-gray-200">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <p className="text-sm font-medium text-gray-500 mb-1">Shares needed</p>
                  <p className="text-2xl font-bold text-[#1C1E21]">{investResults.sharesNeeded.toLocaleString()} shares</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500 mb-1">Approx. investment needed</p>
                  <p className="text-2xl font-bold text-[#1877F2]">₹ {investResults.investmentNeeded.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500 mb-1">Dividend Yield</p>
                  <p className="text-2xl font-bold text-green-600">{investResults.yieldPercent.toFixed(2)}%</p>
                </div>
              </div>
              <p className="text-xs text-gray-400 mt-4 font-medium italic">
                * Based on FY{selectedYear} dividend of ₹{selectedDividend.toFixed(2)} per share at current price of ₹{currentPrice.toFixed(2)}. This does not reflect future tax implications.
              </p>
            </div>
          </div>
        )}

        {/* --- MODE 2: EARN --- */}
        {activeTab === 'earn' && (
          <div className="space-y-6">
            <div className="max-w-md">
              <div className="flex bg-gray-100 p-1 rounded-lg mb-4 w-max">
                 <button 
                   onClick={() => setOwnedSharesMode('shares')}
                   className={`px-4 py-1.5 text-xs font-bold rounded-md ${ownedSharesMode === 'shares' ? 'bg-white shadow text-[#1C1E21]' : 'text-gray-500'}`}
                 >I own shares</button>
                 <button 
                   onClick={() => setOwnedSharesMode('amount')}
                   className={`px-4 py-1.5 text-xs font-bold rounded-md ${ownedSharesMode === 'amount' ? 'bg-white shadow text-[#1C1E21]' : 'text-gray-500'}`}
                 >I want to invest</button>
              </div>

              {ownedSharesMode === 'shares' ? (
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Number of shares I own:</label>
                  <input 
                    type="number" 
                    value={ownedSharesInput}
                    onChange={(e) => setOwnedSharesInput(e.target.value)}
                    className="px-4 py-3 w-full border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1877F2] focus:border-transparent text-lg font-bold text-[#1C1E21]"
                  />
                </div>
              ) : (
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Amount I want to invest:</label>
                  <div className="relative">
                    <span className="absolute left-4 top-3 text-gray-500 font-bold text-lg">₹</span>
                    <input 
                      type="number" 
                      value={investAmountInput}
                      onChange={(e) => setInvestAmountInput(e.target.value)}
                      className="pl-9 pr-4 py-3 w-full border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1877F2] focus:border-transparent text-lg font-bold text-[#1C1E21]"
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="bg-[#F0F2F5] rounded-xl p-6 border border-gray-200">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <p className="text-sm font-medium text-gray-500 mb-1">Expected annual income</p>
                  <p className="text-2xl font-bold text-[#1877F2]">₹ {earnResults.expectedIncome.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500 mb-1">Monthly equivalent</p>
                  <p className="text-2xl font-bold text-[#1C1E21]">₹ {earnResults.monthly.toLocaleString('en-IN', { maximumFractionDigits: 0 })} / mo</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500 mb-1">Dividend Yield</p>
                  <p className="text-2xl font-bold text-green-600">{earnResults.yieldPercent.toFixed(2)}%</p>
                </div>
              </div>
              <p className="text-xs text-gray-400 mt-4 font-medium italic">
                * Based on FY{selectedYear} dividend of ₹{selectedDividend.toFixed(2)} per share at current price of ₹{currentPrice.toFixed(2)}. Assuming {ownedSharesMode === 'amount' ? `purchase of ~${Math.floor(parseFloat(investAmountInput) / currentPrice)} shares.` : `${ownedSharesInput} shares held.`}
              </p>
            </div>
          </div>
        )}

        {/* Future Auto-updating Table */}
        <div className="mt-8 border border-gray-200 rounded-lg overflow-hidden">
           <div className="bg-gray-50 px-4 py-2 border-b border-gray-200 flex items-center justify-between">
              <span className="text-xs font-bold text-gray-600 uppercase tracking-widest">Future Projection Based on Your Input</span>
           </div>
           <table className="min-w-full divide-y divide-gray-200 text-sm">
             <thead className="bg-white">
               <tr>
                 <th className="px-4 py-3 text-left font-semibold text-gray-500">Predicted Year</th>
                 <th className="px-4 py-3 text-right font-semibold text-gray-500">Dividend / Share</th>
                 <th className="px-4 py-3 text-right font-semibold text-[#1877F2]">Your Expected Income</th>
               </tr>
             </thead>
             <tbody className="bg-white divide-y divide-gray-100">
               {projections.map((p) => {
                  let shares = 0;
                  if (activeTab === 'invest') {
                      shares = Math.ceil((parseFloat(targetIncome) || 0) / selectedDividend);
                  } else {
                      if (ownedSharesMode === 'shares') shares = parseFloat(ownedSharesInput) || 0;
                      else shares = (parseFloat(investAmountInput) || 0) / currentPrice;
                  }
                  const projIncome = shares * p.expectedAmount;
                  
                  return (
                    <tr key={p.year} className="hover:bg-gray-50">
                      <td className="px-4 py-3 font-medium text-gray-900">FY{p.year}</td>
                      <td className="px-4 py-3 text-right text-gray-600 font-medium">₹{p.expectedAmount.toFixed(2)}</td>
                      <td className="px-4 py-3 text-right font-bold text-[#1877F2]">₹ {projIncome.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</td>
                    </tr>
                  )
               })}
             </tbody>
           </table>
        </div>
      </div>
    </div>
  );
}
