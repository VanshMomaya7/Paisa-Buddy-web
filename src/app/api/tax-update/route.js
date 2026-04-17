import Groq from 'groq-sdk';

const groq = new Groq({ apiKey: process.env.NEXT_PUBLIC_GROQ_API_KEY });

// POST /api/tax-update — summarize a tax policy update
export async function POST(req) {
  try {
    const { title, desc } = await req.json();

    // First get SerpAPI context about this update
    let serpContext = '';
    try {
      const serpRes = await fetch(
        `https://serpapi.com/search.json?q=${encodeURIComponent(title + ' India 2024 2025 tax impact')}&gl=in&hl=en&num=3&api_key=${process.env.NEXT_PUBLIC_SERP_API_KEY}`,
        { next: { revalidate: 86400 } }
      );
      const serpData = await serpRes.json();
      const snippets = (serpData.organic_results || []).slice(0, 2).map(r => r.snippet).filter(Boolean).join(' ');
      if (snippets) serpContext = `\n\nLive context from web: ${snippets}`;
    } catch (e) {
      console.warn('SerpAPI skipped:', e.message);
    }

    const completion = await groq.chat.completions.create({
      messages: [
        {
          role: 'system',
          content: 'You are an expert Indian tax advisor. Explain tax updates in plain conversational English. No markdown, no asterisks, no bullet points. Keep it under 80 words and always explain how it affects a gig/delivery worker specifically.',
        },
        {
          role: 'user',
          content: `Explain this Indian tax update and its impact on gig workers: "${title} — ${desc}"${serpContext}`,
        },
      ],
      model: 'llama-3.3-70b-versatile',
      temperature: 0.6,
      max_completion_tokens: 200,
    });

    const summary = completion.choices[0]?.message?.content || 'Unable to generate summary.';
    return Response.json({ summary });

  } catch (err) {
    console.error('Tax update error:', err);
    return Response.json({ summary: 'Unable to fetch details at this moment. Please try again.' }, { status: 200 });
  }
}
