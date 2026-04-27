async function getNseData(symbol) {
    try {
        const url = `https://www.nseindia.com/api/quote-equity?symbol=${symbol}`;
        
        // 1. Get cookies
        const baseRes = await fetch('https://www.nseindia.com', {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
            }
        });
        const cookies = baseRes.headers.get('set-cookie');
        const cookieString = cookies ? cookies.split(',').map(c => c.split(';')[0]).join('; ') : '';

        // 2. Fetch API
        const res = await fetch(url, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
                'Cookie': cookieString,
            }
        });
        
        if (!res.ok) {
            console.error(`Status: ${res.status}`);
            const text = await res.text();
            console.error(text.substring(0, 100));
            return;
        }
        
        const data = await res.json();
        console.log(JSON.stringify({
           symbol: data.info.symbol,
           price: data.priceInfo.lastPrice,
           change: data.priceInfo.change,
           pChange: data.priceInfo.pChange
        }, null, 2));
    } catch (err) {
        console.error(err);
    }
}

getNseData('COALINDIA');
