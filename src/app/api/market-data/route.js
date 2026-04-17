export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const query = searchParams.get('q') || 'petrol price Pune today';
  const apiKey = process.env.NEXT_PUBLIC_SERP_API_KEY || process.env.SERP_API_KEY;

  try {
    if (!apiKey) throw new Error('SerpAPI key missing');

    const url = `https://serpapi.com/search.json?q=${encodeURIComponent(query)}&gl=in&hl=en&num=5&api_key=${apiKey}`;

    const res = await fetch(url, { next: { revalidate: 3600 } });
    if (!res.ok) throw new Error(`SerpAPI error: ${res.statusText}`);
    
    const data = await res.json();

    // Extract organic results
    const results = (data.organic_results || []).slice(0, 3).map(r => ({
      title: r.title,
      snippet: r.snippet,
      link: r.link,
    }));

    // Extract better answer
    const answer = data.answer_box?.result || 
                   data.answer_box?.answer || 
                   data.answer_box?.snippet || 
                   (results[0]?.snippet?.match(/₹\s?\d+(\.\d+)?/)?.[0] || null);

    return Response.json({ results, answer, query });

  } catch (err) {
    console.error('SerpAPI error:', err);
    return Response.json({
      error: true,
      message: err.message,
      answer: null,
      results: [
        { title: 'Petrol price in Pune', snippet: '₹104.95/litre (Fallback)' },
        { title: 'Grocery Trends', snippet: 'Prices stabilizing in Pune market (Fallback)' }
      ]
    });
  }
}
