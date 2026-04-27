import type { APIRoute } from 'astro';

export const GET: APIRoute = async ({ params }) => {
  const { ticker } = params;
  if (!ticker) {
    return new Response(JSON.stringify({ error: true, message: 'Missing ticker' }), { status: 400 });
  }

  try {
    const response = await fetch(`https://query1.finance.yahoo.com/v8/finance/chart/${ticker}.NS`, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'application/json'
      }
    });

    if (!response.ok) {
      throw new Error(`Yahoo returned ${response.status}`);
    }

    const data = await response.json();
    const result = data.chart?.result?.[0];
    const meta = result?.meta;

    if (!result || !meta) {
        // Handle cases where ticker isn't found
        throw new Error('Data format error / ticker not found');
    }

    // Extract exactly what we need
    const currentPrice = meta.regularMarketPrice;
    const previousClose = meta.previousClose;
    const dayHigh = meta.regularMarketDayHigh;
    const dayLow = meta.regularMarketDayLow;
    const weekHigh52 = meta.fiftyTwoWeekHigh;
    const weekLow52 = meta.fiftyTwoWeekLow;
    const dayChange = currentPrice - previousClose;
    const dayChangePercent = (dayChange / previousClose) * 100;
    
    const marketCap = null; // .chart endpoint doesn't guarantee marketCap in meta
    const peRatio = null; // .chart endpoint doesn't guarantee PE in meta

    const cleanPayload = {
      currentPrice,
      previousClose,
      dayHigh: dayHigh || null,
      dayLow: dayLow || null,
      weekHigh52: weekHigh52 || null,
      weekLow52: weekLow52 || null,
      marketCap,
      peRatio,
      dayChange,
      dayChangePercent,
      currency: meta.currency || 'INR',
      marketState: meta.exchangeTimezoneName || 'OPEN'
    };

    return new Response(JSON.stringify(cleanPayload), {
      status: 200,
      headers: {
        'Content-Type': 'application/json'
      }
    });
  } catch (error: any) {
    console.error(`[API Proxy Error] ${ticker}: ${error.message}`);
    return new Response(
      JSON.stringify({ error: true, message: "Data unavailable" }),
      { 
          status: 200, // Important: keep this 200 so the frontend can catch the `{error: true}` gracefully without a network error cascade
          headers: { 'Content-Type': 'application/json' } 
      }
    );
  }
};
