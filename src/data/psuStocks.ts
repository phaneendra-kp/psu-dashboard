export interface DividendHistory {
  year: number;
  amount: number;
}

export interface StockInfo {
  ticker: string;
  yfTicker: string;
  name: string;
  sector: string;
  description: string;
  history: DividendHistory[];
  fallbackPrice: number;
  fallbackChange: number;
  fallbackChangePercent: number;
  dividendMonth: number; // 1-12
}

export interface SectorInfo {
  name: string;
  slug: string;
  icon: string;
}

export const slugify = (text: string) => 
  text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

export const SECTORS: SectorInfo[] = [
  { name: "Energy & Oil", slug: slugify("Energy & Oil"), icon: "🛢️" },
  { name: "Power", slug: slugify("Power"), icon: "⚡" },
  { name: "Defence & Aerospace", slug: slugify("Defence & Aerospace"), icon: "🛡️" },
  { name: "Mining & Metals", slug: slugify("Mining & Metals"), icon: "⛏️" },
  { name: "Finance & Banking", slug: slugify("Finance & Banking"), icon: "🏦" },
  { name: "Railways & Infrastructure", slug: slugify("Railways & Infrastructure"), icon: "🚆" },
  { name: "Telecom & Tech", slug: slugify("Telecom & Tech"), icon: "📡" },
  { name: "Fertilizers & Chemicals", slug: slugify("Fertilizers & Chemicals"), icon: "🧪" },
  { name: "Shipping & Ports", slug: slugify("Shipping & Ports"), icon: "🚢" },
  { name: "Others", slug: slugify("Others"), icon: "🏢" }
];

const dummyHist = (base: number) => [
  { year: 2020, amount: base * 0.8 },
  { year: 2021, amount: base * 0.9 },
  { year: 2022, amount: base * 1.1 },
  { year: 2023, amount: base * 1.2 },
  { year: 2024, amount: base * 1.4 },
];

const c = (t: string, yft: string, n: string, s: string, d: string, hb: number, p: number, ch: number, cp: number, month: number): StockInfo => ({
  ticker: t, yfTicker: yft, name: n, sector: s, description: d, history: dummyHist(hb), fallbackPrice: p, fallbackChange: ch, fallbackChangePercent: cp,
  dividendMonth: month
});

export const PSU_STOCKS: StockInfo[] = [
  // Energy & Oil (Aug-Sept heavy)
  c("ONGC", "ONGC.NS", "Oil and Natural Gas Corporation", "Energy & Oil", "Largest crude oil and natural gas company in India.", 10, 275.50, 2.30, 0.84, 8),
  c("IOC", "IOC.NS", "Indian Oil Corporation", "Energy & Oil", "Largest commercial oil company in India.", 8, 168.20, -1.10, -0.65, 9),
  c("BPCL", "BPCL.NS", "Bharat Petroleum", "Energy & Oil", "Major Indian state-owned oil and gas corporation.", 15, 610.45, 5.20, 0.86, 8),
  c("HPCL", "HINDPETRO.NS", "Hindustan Petroleum", "Energy & Oil", "Indian state-owned oil and natural gas company.", 12, 490.10, -2.00, -0.41, 7),
  c("GAIL", "GAIL.NS", "GAIL (India)", "Energy & Oil", "Largest state-owned natural gas processing and distribution company.", 4, 185.30, 1.50, 0.82, 3),
  c("OIL", "OIL.NS", "Oil India", "Energy & Oil", "Second largest Indian government-owned hydrocarbon explorer.", 14, 620.00, 15.00, 2.48, 2),
  c("MRPL", "MRPL.NS", "Mangalore Refinery and Petrochemicals", "Energy & Oil", "Oil refinery at Mangalore, subsidiary of ONGC.", 2, 215.60, 4.20, 1.99, 9),
  c("CHENNPETRO", "CHENNPETRO.NS", "Chennai Petroleum", "Energy & Oil", "Subsidiary of IOCL.", 18, 920.50, -12.50, -1.34, 8),
  c("GSPL", "GSPL.NS", "Gujarat State Petronet", "Energy & Oil", "Natural gas transmission company.", 2.5, 340.20, 1.80, 0.53, 9),

  // Power
  c("NTPC", "NTPC.NS", "NTPC Limited", "Power", "Largest power utility in India.", 6, 360.75, 4.50, 1.26, 2),
  c("POWERGRID", "POWERGRID.NS", "Power Grid Corporation", "Power", "Indian state-owned Maharatna company transmitting electricity.", 12, 290.10, -0.50, -0.17, 2),
  c("NHPC", "NHPC.NS", "NHPC Limited", "Power", "Indian government hydropower board.", 1.5, 95.40, 1.20, 1.27, 3),
  c("SJVN", "SJVN.NS", "SJVN Limited", "Power", "Hydroelectric power generation company.", 1.7, 120.30, 3.10, 2.65, 2),
  c("THDC", "NTPC.NS", "THDC India", "Power", "Power generation utility (Proxy to NTPC).", 1.0, 360.75, 4.50, 1.26, 9),
  c("NEEPCO", "NTPC.NS", "North Eastern Electric Power", "Power", "Power generator in NE India (Proxy).", 0.5, 360.75, 0.00, 0.00, 8),
  c("CESC", "CESC.NS", "CESC Limited", "Power", "Electricity generation and distribution.", 4.5, 140.80, -1.20, -0.85, 2),
  c("TATAPOWER", "TATAPOWER.NS", "Tata Power", "Power", "Private but strong govt ties/projects.", 2.0, 420.50, 8.50, 2.06, 6),

  // Defence & Aerospace
  c("HAL", "HAL.NS", "Hindustan Aeronautics", "Defence & Aerospace", "Indian state-owned aerospace and defence company.", 30, 3850.00, 120.00, 3.22, 3),
  c("BEL", "BEL.NS", "Bharat Electronics", "Defence & Aerospace", "State-owned aerospace and defence electronics company.", 2, 225.40, -1.50, -0.66, 3),
  c("BEML", "BEML.NS", "BEML Limited", "Defence & Aerospace", "Manufactures heavy equipment for earth moving and defence.", 10, 3100.20, 45.00, 1.47, 8),
  c("BDL", "BDL.NS", "Bharat Dynamics", "Defence & Aerospace", "Ammunition and missile systems manufacturer.", 8, 1750.60, 25.40, 1.47, 9),
  c("GRSE", "GRSE.NS", "Garden Reach Shipbuilders", "Defence & Aerospace", "Shipbuilding company in India.", 7, 850.30, -10.20, -1.19, 2),
  c("MAZDOCK", "MAZDOCK.NS", "Mazagon Dock Shipbuilders", "Defence & Aerospace", "Shipyard manufacturing warships and submarines.", 14, 2150.80, 55.60, 2.65, 3),
  c("MIDHANI", "MIDHANI.NS", "Mishra Dhatu Nigam", "Defence & Aerospace", "Specialized metals and metal alloys manufacturing.", 2, 420.10, 5.10, 1.23, 9),
  c("MSTC", "MSTC.NS", "MSTC Limited", "Defence & Aerospace", "E-commerce and disposal of ferrous scrap.", 5, 890.50, -5.00, -0.56, 9),

  // Mining & Metals
  c("COALINDIA", "COALINDIA.NS", "Coal India", "Mining & Metals", "Largest coal-producing company in the world.", 20, 461.30, 1.75, 0.38, 2),
  c("NMDC", "NMDC.NS", "NMDC Limited", "Mining & Metals", "India's single largest iron ore producer.", 6, 240.50, -2.50, -1.03, 2),
  c("NALCO", "NATIONALUM.NS", "National Aluminium Company", "Mining & Metals", "NVRATNA CPSE in mining and metals.", 4, 185.20, 3.10, 1.70, 2),
  c("MOIL", "MOIL.NS", "MOIL Limited", "Mining & Metals", "Largest producer of manganese ore in India.", 3, 310.40, 1.20, 0.39, 3),
  c("KIOCL", "KIOCL.NS", "KIOCL Limited", "Mining & Metals", "Iron ore mining and beneficiation.", 1.5, 410.20, -4.50, -1.09, 8),
  c("GMDC", "GMDCLTD.NS", "Gujarat Mineral Dev Corp", "Mining & Metals", "Major minerals and lignite mining.", 9, 395.10, 8.50, 2.20, 9),
  c("HINDCOPPER", "HINDCOPPER.NS", "Hindustan Copper", "Mining & Metals", "Only vertically integrated copper producer in India.", 1.2, 280.90, -3.10, -1.09, 9),
  c("SAIL", "SAIL.NS", "Steel Authority of India", "Mining & Metals", "Largest steel-making company in India.", 2, 145.60, 2.40, 1.68, 2),
  c("RINL", "SAIL.NS", "Rashtriya Ispat Nigam", "Mining & Metals", "Steel producer based in Visakhapatnam (Proxy).", 0.5, 145.60, 0.00, 0.00, 9),

  // Finance & Banking
  c("SBIN", "SBIN.NS", "State Bank of India", "Finance & Banking", "Largest public sector bank in India.", 11, 790.20, 12.50, 1.61, 6),
  c("PNB", "PNB.NS", "Punjab National Bank", "Finance & Banking", "Second largest public sector bank.", 1, 125.40, -0.60, -0.48, 6),
  c("CANBK", "CANBK.NS", "Canara Bank", "Finance & Banking", "Large public sector banking institution.", 12, 115.80, 1.20, 1.05, 6),
  c("BANKBARODA", "BANKBARODA.NS", "Bank of Baroda", "Finance & Banking", "Indian state-owned international banking service.", 5, 270.50, 3.50, 1.31, 6),
  c("BANKINDIA", "BANKINDIA.NS", "Bank of India", "Finance & Banking", "Commercial bank with headquarters in Mumbai.", 2, 140.20, -1.50, -1.06, 6),
  c("UNIONBANK", "UNIONBANK.NS", "Union Bank of India", "Finance & Banking", "One of the largest Indian government-owned banks.", 3, 155.60, 2.10, 1.37, 6),
  c("UCOBANK", "UCOBANK.NS", "UCO Bank", "Finance & Banking", "Commercial bank based in Kolkata.", 0.2, 55.40, 0.40, 0.73, 6),
  c("CENTRALBK", "CENTRALBK.NS", "Central Bank of India", "Finance & Banking", "Oldest and largest commercial bank.", 0.5, 65.20, -0.80, -1.21, 6),
  c("INDIANB", "INDIANB.NS", "Indian Bank", "Finance & Banking", "State-owned financial services company.", 8, 540.90, 6.40, 1.20, 6),
  c("IOB", "IOB.NS", "Indian Overseas Bank", "Finance & Banking", "Major public sector bank.", 0.1, 68.30, 0.50, 0.74, 6),
  c("LICI", "LICI.NS", "Life Insurance Corp", "Finance & Banking", "Largest state-owned insurance group.", 4, 1050.40, -15.20, -1.43, 9),
  c("GICRE", "GICRE.NS", "GIC Re", "Finance & Banking", "Sole Indian reinsurance company.", 6, 385.20, 4.50, 1.18, 9),
  c("NIACL", "NIACL.NS", "New India Assurance", "Finance & Banking", "Multinational general insurance company.", 2, 270.10, -2.10, -0.77, 9),
  c("SBILIFE", "SBILIFE.NS", "SBI Life Insurance", "Finance & Banking", "Life insurance company.", 2.5, 1490.50, 18.50, 1.26, 6),
  c("SBICARD", "SBICARD.NS", "SBI Cards", "Finance & Banking", "Credit card company.", 2.5, 720.80, -8.40, -1.15, 6),

  // Railways & Infrastructure
  c("IRCTC", "IRCTC.NS", "IRCTC", "Railways & Infrastructure", "Catering, ticketing and tourism for Indian Railways.", 4, 1050.60, 14.50, 1.40, 2),
  c("IRFC", "IRFC.NS", "Indian Railway Finance Corp", "Railways & Infrastructure", "Funding arm of Indian Railways.", 1.5, 145.20, 2.80, 1.97, 2),
  c("RVNL", "RVNL.NS", "Rail Vikas Nigam", "Railways & Infrastructure", "Executes railway infrastructure projects.", 2, 280.40, -4.50, -1.58, 2),
  c("IRCON", "IRCON.NS", "IRCON International", "Railways & Infrastructure", "Construction company specialized in transport infra.", 3, 240.50, 3.50, 1.48, 2),
  c("RITES", "RITES.NS", "RITES Limited", "Railways & Infrastructure", "Engineering consultancy company.", 18, 710.20, 8.40, 1.20, 2),
  c("NBCC", "NBCC.NS", "NBCC (India)", "Railways & Infrastructure", "Civil engineering construction company.", 0.5, 135.60, -1.20, -0.88, 9),
  c("HUDCO", "HUDCO.NS", "HUDCO", "Railways & Infrastructure", "Housing and Urban Development Corporation.", 3.5, 205.40, 5.60, 2.80, 9),
  c("NLCINDIA", "NLCINDIA.NS", "NLC India", "Railways & Infrastructure", "Fossil fuel mining and power generation.", 3, 235.80, -2.40, -1.01, 2),

  // Telecom & Tech
  c("MTNL", "MTNL.NS", "MTNL", "Telecom & Tech", "State-owned telecom provider in metro cities.", 0.1, 45.20, 0.80, 1.80, 1),
  c("ITI", "ITI.NS", "ITI Limited", "Telecom & Tech", "Telecommunications equipment manufacturing.", 0, 310.50, -4.50, -1.43, 1),
  c("ECIL", "ITI.NS", "ECIL", "Telecom & Tech", "Electronics Corporation of India.", 1, 310.50, 0.00, 0.00, 1),

  // Fertilizers & Chemicals
  c("NFL", "NFL.NS", "National Fertilizers", "Fertilizers & Chemicals", "One of the largest chemical fertilizer producers.", 1.2, 115.40, 1.50, 1.32, 9),
  c("RCF", "RCF.NS", "Rashtriya Chemicals", "Fertilizers & Chemicals", "Fertilizer and chemical manufacturing.", 3.5, 175.20, -2.10, -1.18, 9),
  c("GSFC", "GSFC.NS", "GSFC", "Fertilizers & Chemicals", "Gujarat State Fertilizers and Chemicals.", 10, 240.80, 4.50, 1.90, 6),
  c("FACT", "FACT.NS", "FACT", "Fertilizers & Chemicals", "Fertilisers and Chemicals Travancore.", 0, 780.50, -12.40, -1.56, 1),
  c("CHAMBLFERT", "CHAMBLFERT.NS", "Chambal Fertilizers", "Fertilizers & Chemicals", "Private but significant govt interaction fertiliser corp.", 7.5, 410.20, 5.20, 1.28, 1),
  c("GNFC", "GNFC.NS", "GNFC", "Fertilizers & Chemicals", "Gujarat Narmada Valley Fertilizers.", 25, 680.40, -8.50, -1.23, 9),

  // Shipping & Ports
  c("SCI", "SCI.NS", "Shipping Corporation of India", "Shipping & Ports", "Indian government-owned shipping company.", 0.4, 215.60, 3.40, 1.60, 2),
  c("COCHINSHIP", "COCHINSHIP.NS", "Cochin Shipyard", "Shipping & Ports", "Largest shipbuilding and maintenance facility.", 15, 1250.80, 45.50, 3.77, 2),
  c("DREDGECORP", "DREDGECORP.NS", "Dredging Corporation", "Shipping & Ports", "Dredging services for Indian major ports.", 0, 810.20, -15.40, -1.86, 1),

  // Others
  c("MMTC", "MMTC.NS", "MMTC Limited", "Others", "Metals and Minerals Trading Corporation.", 0, 65.40, 1.20, 1.87, 1),
  c("BALMLAWRIE", "BALMLAWRIE.NS", "Balmer Lawrie", "Others", "Manufacturing and services conglomerate.", 7.5, 235.60, -2.50, -1.05, 9),
  c("ANDREWYU", "ANDREWYU.NS", "Andrew Yule", "Others", "Industrial conglomerate.", 0, 45.20, 0.40, 0.89, 1)
];

export const getSectorBySlug = (slug: string) => SECTORS.find(s => s.slug === slug);
export const getStocksBySector = (sectorName: string) => PSU_STOCKS.filter(s => s.sector === sectorName);

export function getBadge(history: DividendHistory[]) {
  const amounts = history.map(h => h.amount);
  if (amounts.length === 0 || amounts.every(a => a === 0)) {
    return { label: "No Dividend", color: "bg-red-100 text-red-700" };
  }
  
  const anySkippedOrCut = history.some((h, i) => i > 0 && h.amount < history[i-1].amount) || history.some(h => h.amount === 0);
  const grewEveryYear = history.length >= 5 && history.slice(-5).every((h, i, arr) => i === 0 || h.amount > arr[i-1].amount);
  const paidEveryYear = history.every(h => h.amount > 0);
  
  let grewCount = 0;
  for (let i = 1; i < history.length; i++) {
    if (history[i].amount > history[i-1].amount) grewCount++;
  }

  if (grewEveryYear) return { label: "5Y Consistent Grower", color: "bg-green-100 text-green-700" };
  if (paidEveryYear && !anySkippedOrCut) return { label: "Consistent Payer", color: "bg-blue-100 text-blue-700" };
  if (grewCount >= 3) return { label: "Mostly Growing", color: "bg-blue-50 text-blue-600" };
  if (anySkippedOrCut) return { label: "Irregular Payer", color: "bg-gray-100 text-gray-700" };
  
  return { label: "Consistent Payer", color: "bg-blue-100 text-blue-700" };
}

export interface ProjectedDividend {
  year: number;
  expectedAmount: number;
}

export interface ProjectionData {
  projections: ProjectedDividend[];
  reasoning: string;
}

export function generateProjections(history: DividendHistory[]): ProjectionData {
  const validHistory = history.filter(h => h.amount > 0);
  let cagr = 0;
  if (validHistory.length >= 2) {
    const first = validHistory[0].amount;
    const last = validHistory[validHistory.length - 1].amount;
    const years = validHistory.length - 1;
    cagr = Math.pow(last / first, 1 / years) - 1;
  }
  const clampedCagr = Math.max(-0.05, Math.min(0.12, cagr || 0.05));
  const lastAmount = history[history.length - 1].amount || 1.0;
  const projections: ProjectedDividend[] = [];
  let currentAmount = lastAmount;
  for (let i = 1; i <= 5; i++) {
    currentAmount = currentAmount * (1 + clampedCagr);
    projections.push({ year: 2024 + i, expectedAmount: parseFloat(currentAmount.toFixed(2)) });
  }
  const percentage = (clampedCagr * 100).toFixed(1);
  return { projections, reasoning: `Based on an estimated ${percentage}% annualized dividend growth trend from historical payouts (FY20 - FY24).` };
}
