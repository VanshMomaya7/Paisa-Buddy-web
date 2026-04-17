import Groq from 'groq-sdk';

const groq = new Groq({ apiKey: process.env.NEXT_PUBLIC_GROQ_API_KEY });

// POST /api/policy-finder — find insurance policies + SerpAPI live data
export async function POST(req) {
  try {
    const { premiumAmount, insuranceType } = await req.json();

    // Step 1: Get live policy data from SerpAPI
    let serpContext = '';
    try {
      const apiKey = process.env.NEXT_PUBLIC_SERP_API_KEY || process.env.SERP_API_KEY;
      const serpQuery = `best ${insuranceType} insurance India ${premiumAmount} rupees yearly premium 2025 2026 top plans`;
      const serpRes = await fetch(
        `https://serpapi.com/search.json?q=${encodeURIComponent(serpQuery)}&gl=in&hl=en&num=5&api_key=${apiKey}`,
        { next: { revalidate: 3600 } }
      );
      const serpData = await serpRes.json();
      const snippets = (serpData.organic_results || []).slice(0, 3)
        .map(r => `${r.title} (Link: ${r.link}): ${r.snippet}`)
        .filter(Boolean)
        .join('\n');
      if (snippets) serpContext = `\n\nLive web data about current Indian ${insuranceType} insurance plans with official links:\n${snippets}`;
    } catch (e) {
      console.warn('SerpAPI policy search skipped:', e.message);
    }

    // Step 2: Groq generates structured policy recommendations
    const completion = await groq.chat.completions.create({
      messages: [
        {
          role: 'system',
          content: 'You are an expert Indian insurance advisor. You provide real links from the context provided. Return ONLY valid raw JSON array, no markdown, no code blocks.',
        },
        {
          role: 'user',
          content: `Suggest 3 specific, real Indian ${insuranceType} insurance policies for a yearly premium budget of ₹${premiumAmount}. The person is a gig delivery worker (Swiggy/Zomato) in Pune, Maharashtra.${serpContext}
          
          Use the provided links if they match the policy.

          Return a raw JSON array with 3 objects, each having:
          - id: 1, 2, or 3
          - name: specific policy name (real product name)
          - provider: real Indian insurance company
          - premium: formatted string like "₹12k/yr"
          - coverage: formatted string like "₹5 Lakhs"
          - link: URL to apply or learn more (use a real link from the web data if available, or a real official page URL)
          - match: number 70-98 (match score)
          - pros: array of exactly 2 short strings (max 10 words each)
          - con: 1 short string limitation (max 12 words)
          - whyGigWorker: 1 sentence why this suits gig workers specifically`,
        },
      ],
      model: 'llama-3.3-70b-versatile',
      temperature: 0.7,
      max_completion_tokens: 800,
    });

    const raw = completion.choices[0]?.message?.content || '';
    const jsonMatch = raw.match(/\[[\s\S]*\]/);
    if (!jsonMatch) throw new Error('No JSON array in response');
    const policies = JSON.parse(jsonMatch[0]);

    return Response.json({ policies, hasSerpData: !!serpContext });

  } catch (err) {
    console.error('Policy finder error:', err);
    return Response.json({
      policies: [
        { id: 1, name: 'Arogya Sanjeevani', provider: 'Star Health', premium: '₹8k/yr', coverage: '₹5 Lakhs', link: 'https://www.starhealth.in/health-insurance-plans/arogya-sanjeevani-policy', match: 92, pros: ['Covers hospitalization fully', 'Cashless across 14,000 hospitals'], con: 'No outpatient coverage', whyGigWorker: 'Affordable entry-level health cover ideal for gig workers without employer insurance.' },
        { id: 2, name: 'e-Term II', provider: 'LIC', premium: '₹6k/yr', coverage: '₹50 Lakhs', link: 'https://licindia.in/lics-e-term-online-term-insurance-plan-825', match: 85, pros: ['Highest claim settlement ratio', 'Pure term at lowest premium'], con: 'No maturity benefit', whyGigWorker: 'Provides family security at a premium that fits a delivery partner\'s budget.' },
        { id: 3, name: 'Two-Wheeler Package', provider: 'Bajaj Allianz', premium: '₹3k/yr', coverage: 'Bike + ₹1L PA', link: 'https://www.bajajallianz.com/motor-insurance/two-wheeler-insurance-online.html', match: 88, pros: ['Mandatory for riding + accidents', 'Personal accident cover included'], con: 'Engine protection costs extra', whyGigWorker: 'Essential for delivery bikes — covers both bike damage and personal accidents on the road.' },
      ],
      hasSerpData: false,
    });
  }
}
