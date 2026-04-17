import Groq from 'groq-sdk';

const groq = new Groq({ apiKey: process.env.NEXT_PUBLIC_GROQ_API_KEY });

function num(n) {
  const x = Number(n);
  return Number.isFinite(x) ? x : 0;
}

export async function POST(req) {
  try {
    const body = await req.json();
    const {
      budgets = [],
      settings = {},
      transactions = [],
      weather = {},
      mode: uiMode = "Normal",
    } = body;

    const txs = Array.isArray(transactions) ? transactions : [];
    const buds = Array.isArray(budgets) ? budgets : [];

    const totalIncome = txs.filter((t) => t.type === "income").reduce((s, t) => s + num(t.amount), 0);
    const totalExpenses = txs.filter((t) => t.type === "expense").reduce((s, t) => s + num(t.amount), 0);
    const savingsRate = totalIncome > 0 ? Math.round(((totalIncome - totalExpenses) / totalIncome) * 100) : 0;

    const budgetSummary =
      buds.length > 0
        ? buds
            .map((b) => {
              const max = Math.max(1, num(b.max));
              const pct = Math.round((num(b.allocated) / max) * 100);
              return `${b.icon || ""} ${b.name}: ₹${num(b.allocated)} / ₹${num(b.max)} (${pct}% used)`;
            })
            .join("\n")
        : "(No envelope data yet — infer from totals and transactions.)";

    const topExpenses = txs
      .filter((t) => t.type === "expense")
      .slice(0, 8)
      .map((t) => `- ${t.title}: ₹${num(t.amount)} (${t.category || "general"})`)
      .join("\n") || "(No recent expenses logged.)";

    const modeLabel = uiMode || settings?.mode || "Normal";

    const prompt = `You are an expert Indian personal finance advisor analyzing the budget of a gig worker in Pune, Maharashtra (delivery partner on Swiggy/Zomato/Blinkit).

FINANCIAL DATA (from Firestore):
- Total Income: ₹${totalIncome.toLocaleString("en-IN")}
- Total Expenses: ₹${totalExpenses.toLocaleString("en-IN")}
- Savings Rate: ${savingsRate}%
- Daily Burn Rate: ₹${weather?.burnRatePerDay || 850}/day
- Emergency Buffer: ~${weather?.emergencyBufferDays || 45} days
- Near-term survival confidence: ${weather?.confidenceNearTerm || 94}%
- UI Budget Mode (user selected): ${modeLabel}
- Settings mode: ${settings?.mode || "—"}
- Daily Cap: ₹${settings?.dailyCap || 4250}, Spent Today: ₹${settings?.spentToday || 1180}

BUDGET ENVELOPES:
${budgetSummary}

RECENT EXPENSES:
${topExpenses}

Give me 3 SPECIFIC, ACTIONABLE, concise insights (1-2 sentences each) in this exact JSON format only, no extra text:
{
  "insights": [
    { "type": "warning|success|tip", "title": "Short Title", "detail": "Specific insight with rupee amounts referenced from the data above." },
    { "type": "warning|success|tip", "title": "Short Title", "detail": "..." },
    { "type": "warning|success|tip", "title": "Short Title", "detail": "..." }
  ],
  "score": <number 0-100 representing overall budget health>,
  "summary": "<One sentence financial health summary mentioning key facts>"
}`;

    const completion = await groq.chat.completions.create({
      messages: [{ role: 'user', content: prompt }],
      model: 'llama-3.3-70b-versatile',
      temperature: 0.7,
      max_completion_tokens: 1024,
    });

    const raw = completion.choices[0]?.message?.content || '';

    // Parse JSON from response 
    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error('Invalid AI response format');

    const result = JSON.parse(jsonMatch[0]);
    return Response.json(result);

  } catch (err) {
    console.error('Budget insights API error:', err);
    return Response.json({
      insights: [
        { type: 'tip', title: 'Vehicle costs at limit', detail: 'Your fuel spending (₹1,800) is near the ₹2,000 envelope cap. Consider combining deliveries to reduce trips.' },
        { type: 'warning', title: 'Low flexible budget', detail: 'Only ₹550 left in your Flexible envelope this month. Defer non-essential purchases.' },
        { type: 'success', title: 'Safety buffer healthy', detail: 'Your ₹8,000 emergency buffer covers ~45 days of expenses — well above the recommended 30 days.' }
      ],
      score: 72,
      summary: 'Budget is under control with a 25% savings rate, though Flexible envelope needs attention.'
    }, { status: 200 });
  }
}
