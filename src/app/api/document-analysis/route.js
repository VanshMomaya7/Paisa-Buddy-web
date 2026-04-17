import Groq from 'groq-sdk';

const groq = new Groq({ apiKey: process.env.NEXT_PUBLIC_GROQ_API_KEY });

export async function POST(req) {
  try {
    const { profileType, intent } = await req.json();

    // Step 1: Get live document requirements from SerpAPI
    let serpContext = '';
    try {
      const serpRes = await fetch(
        `https://serpapi.com/search.json?q=${encodeURIComponent(intent + ' ' + profileType + ' documents required India 2024 2025')}&gl=in&hl=en&num=3&api_key=${process.env.NEXT_PUBLIC_SERP_API_KEY}`,
        { next: { revalidate: 86400 } }
      );
      const serpData = await serpRes.json();
      const snippets = (serpData.organic_results || []).slice(0, 3).map(r => r.snippet).filter(Boolean).join(' ');
      if (snippets) serpContext = `\n\nLive context from web: ${snippets}`;
    } catch (e) {
      console.warn('SerpAPI skipped:', e.message);
    }

    const completion = await groq.chat.completions.create({
      messages: [
        {
          role: 'system',
          content: `You are an expert Indian financial document assistant. You help gig workers (Swiggy/Zomato partners) prepare for financial events like ITR filing, vehicle loans, or insurance applications.
          
          Analyze the documentation requirements for: ${intent} for a ${profileType}.${serpContext}
          
          Return a raw JSON object with these exact keys:
          - objective: A short summary of why these documents matter (max 20 words).
          - documentChecklist: An array of objects each with { category: "string", list: ["doc1", "doc2"] }.
          - riskAnalysis: A 3-column analysis. Return an array of 3 objects { title: "string", detail: "string", level: "Low"|"Medium"|"High" }.
          - expertTip: One high-value secret tip for success.
          
          No markdown, no talk, just raw JSON.`,
        },
        {
          role: 'user',
          content: `Help me prepare documents for: ${intent}. My profile is: ${profileType}.`,
        },
      ],
      model: 'llama-3.3-70b-versatile',
      temperature: 0.7,
      max_completion_tokens: 1000,
    });

    const raw = completion.choices[0]?.message?.content || '';
    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error('No JSON in response');
    const data = JSON.parse(jsonMatch[0]);

    return Response.json(data);

  } catch (err) {
    console.error('Document analysis error:', err);
    return Response.json({
      objective: "Gathering evidence of financial stability for your application.",
      documentChecklist: [
        { category: "Identity", list: ["Aadhaar Card", "PAN Card"] },
        { category: "Income", list: ["Bank Statements (6 months)", "Platform Pay-slips"] },
      ],
      riskAnalysis: [
        { title: "Income Volatility", detail: "Gig income fluctuates; show consistency via daily payout logs.", level: "Medium" },
        { title: "Credit Score", detail: "Ensure no missed EMI in the last 6 months.", level: "High" },
        { title: "KYC Status", detail: "Check if address on Aadhaar matches bank records.", level: "Low" },
      ],
      expertTip: "Download your consolidated earnings report from the Swiggy/Zomato partner app to prove stability."
    });
  }
}
