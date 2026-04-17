import { getJson } from "serpapi";

export async function GET(req) {
  const apiKey = process.env.NEXT_PUBLIC_SERP_API_KEY;
  
  const queries = [
    { id: 'petrol', q: 'petrol price in Pune today', icon: '⛽' },
    { id: 'grocery', q: 'atta price Pune 10kg latest', icon: '🛒' },
    { id: 'bike', q: 'bike servicing labor cost Pune 2024', icon: '🏍️' },
    { id: 'jio', q: 'latest jio recharge plans 2024 prepaid', icon: '📱' }
  ];

  try {
    const results = await Promise.all(queries.map(async (item) => {
      const res = await fetch(
        `https://serpapi.com/search.json?q=${encodeURIComponent(item.q)}&gl=in&hl=en&num=1&api_key=${apiKey}`
      );
      const data = await res.json();
      
      // Basic extraction logic
      let price = "Fetching...";
      if (data.answer_box?.result) {
        price = data.answer_box.result;
      } else if (data.answer_box?.answer) {
        price = data.answer_box.answer;
      } else if (data.organic_results?.[0]?.snippet) {
         // Simple heuristic: find ₹ or number in snippet
         const snippet = data.organic_results[0].snippet;
         const match = snippet.match(/₹\s?\d+(\.\d+)?/);
         price = match ? match[0] : "Check Link";
      }

      return {
        ...item,
        price,
        title: item.q.split(' price')[0].split(' latest')[0],
        source: data.organic_results?.[0]?.link || '#'
      };
    }));

    return Response.json({ marketData: results });
  } catch (err) {
    console.error('Market Intel Error:', err);
    return Response.json({ error: 'Failed to fetch market data' }, { status: 500 });
  }
}
