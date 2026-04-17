import Groq from 'groq-sdk';

const groq = new Groq({ apiKey: process.env.NEXT_PUBLIC_GROQ_API_KEY });

export async function POST(req) {
  try {
    const { userId, amount, liquidity, transactions } = await req.json();
    if (!userId || !amount) return Response.json({ error: 'Missing data' }, { status: 400 });

    const completion = await groq.chat.completions.create({
      messages: [
        {
          role: 'system',
          content: `You are a financial assistant for Indian gig workers. 
          Analyze a proposed purchase and decide if the user should buy it right now.
          
          Context:
          - Purchase Amount: ₹${amount}
          - Current Bank Balance: ₹${liquidity?.currentBalance || 0}
          - Flexible Budget Left (Tag): ₹${liquidity?.flexibleBudgetRemaining || 0}
          - Daily Spending Cap Left (Tag): ₹${liquidity?.dailyCapRemaining || 0}
          - Recent Activity: ${JSON.stringify(transactions || [])}
          
          Logic:
          - If Balance is healthy (e.g. > ₹1000) and amount is small (e.g. < ₹200), be more leanient even if 'Tags' are low.
          - If Balance is low (< ₹500), be very strict.
          - Gig workers need liquidity for petrol/daily costs.
          
          Return ONLY raw JSON with:
          - decision: "Approved", "Warning", or "Rejected"
          - shortVerdict: One sentence summary.
          - reasoningPoints: Array of 3 short bullet points (keep them factual based on balance).
          - suggestion: One alternative.`,
        },
      ],
      model: 'llama-3.3-70b-versatile',
      temperature: 0.5,
      max_completion_tokens: 500,
    });

    const raw = completion.choices[0]?.message?.content || '';
    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error('Failed to parse AI response');
    const evaluation = JSON.parse(jsonMatch[0]);

    return Response.json(evaluation);

  } catch (err) {
    console.error('Purchase evaluation error:', err);
    return Response.json({ error: err.message }, { status: 500 });
  }
}
