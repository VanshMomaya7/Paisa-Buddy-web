import Groq from 'groq-sdk';

const groq = new Groq({ apiKey: process.env.NEXT_PUBLIC_GROQ_API_KEY });

// POST /api/itr-autofill — generate realistic ITR data for gig worker
export async function POST(req) {
  try {
    const { email } = await req.json();

    const completion = await groq.chat.completions.create({
      messages: [
        {
          role: 'system',
          content: 'You are a financial data generator. Return ONLY valid raw JSON, no markdown, no code blocks, no explanation.',
        },
        {
          role: 'user',
          content: `Generate realistic ITR filing data for an Indian gig worker (Swiggy/Zomato delivery partner in Pune). User email: ${email || 'user@email.com'}.
          
          Return a raw JSON object with these exact keys:
          - pan: valid PAN format (ABCDG1234F format — 5 uppercase letters, 4 digits, 1 uppercase letter)
          - aadhaar: format "XXXX-XXXX-1234"
          - assessmentYear: "2025-26"
          - grossIncome: number between 320000 and 480000 (gig worker annual)
          - deductions80C: number between 10000 and 45000
          - deductions80D: number between 5000 and 25000
          - tdsDeducted: 0 (gig workers typically have 0 TDS since they earn below threshold)`,
        },
      ],
      model: 'llama-3.3-70b-versatile',
      temperature: 0.8,
      max_completion_tokens: 200,
    });

    const raw = completion.choices[0]?.message?.content || '';
    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error('No JSON in response');
    const data = JSON.parse(jsonMatch[0]);

    return Response.json({ data });

  } catch (err) {
    console.error('ITR autofill error:', err);
    // Return sensible fallback
    return Response.json({
      data: {
        pan: 'ABCDG1234F',
        aadhaar: 'XXXX-XXXX-5678',
        assessmentYear: '2025-26',
        grossIncome: 420000,
        deductions80C: 30000,
        deductions80D: 15000,
        tdsDeducted: 0,
      }
    });
  }
}
