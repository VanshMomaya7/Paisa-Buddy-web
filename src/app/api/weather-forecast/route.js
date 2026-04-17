import Groq from "groq-sdk";

const groq = new Groq({ apiKey: process.env.NEXT_PUBLIC_GROQ_API_KEY });

/**
 * Groq-only route: no Firestore here (server has no Firebase Auth; rules would deny).
 * Client sends serialized transactions; client persists the forecast with the signed-in SDK.
 */
export async function POST(req) {
  try {
    if (!process.env.NEXT_PUBLIC_GROQ_API_KEY) {
      return Response.json(
        { error: "GROQ API key not configured." },
        { status: 503 }
      );
    }

    const body = await req.text();
    if (!body) return Response.json({ error: "Empty body" }, { status: 400 });

    const { userId, txCount, transactions: txPayload } = JSON.parse(body);

    if (!userId)
      return Response.json({ error: "User ID required" }, { status: 400 });
    if (!Array.isArray(txPayload)) {
      return Response.json(
        { error: "transactions array required (from client)" },
        { status: 400 }
      );
    }

    const recent = txPayload.slice(0, 30);
    const balance = txPayload.reduce((acc, t) => {
      const amt = Number(t.amount) || 0;
      return acc + (t.type === "income" ? amt : -amt);
    }, 0);

    const completion = await groq.chat.completions.create({
      messages: [
        {
          role: "system",
          content: `You are a financial forecasting ML engine. Analyze recent transactions and current balance to predict the next 90 days of cash flow.
          
          Return ONLY valid raw JSON with:
          - weatherStatus: "Safe", "Caution", or "Storm"
          - weatherReason: 1 short sentence reason
          - emergencyBufferDays: integer (how long current balance lasts)
          - emergencyBufferAmount: current balance
          - monthlyIncome: estimated monthly income
          - monthlyExpenses: estimated monthly expenses
          - burnRatePerDay: average daily spend
          - confidenceNearTerm: percentage (0-100)
          - confidenceMidTerm: percentage (0-100)
          - survivalLine: a "red line" balance threshold (integer)
          - forecastData: array of 90 objects { day: "string", balance: number } predicting balance for the next 90 days. Start from "Today" and go forward.
          
          Context:
          Current Balance: ₹${balance}
          Transaction count: ${txPayload.length} (using ${recent.length} recent for detail)
          Recent History: ${JSON.stringify(recent)}`,
        },
      ],
      model: "llama-3.3-70b-versatile",
      temperature: 0.6,
      max_completion_tokens: 3000,
    });

    const raw = completion.choices[0]?.message?.content || "";
    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error("Failed to parse LLM response");
    const forecast = JSON.parse(jsonMatch[0]);

    const updatedAnalytics = {
      ...forecast,
      lastTxCount: typeof txCount === "number" ? txCount : txPayload.length,
    };

    return Response.json(updatedAnalytics);
  } catch (err) {
    console.error("Weather forecast error:", err);
    return Response.json({ error: err.message }, { status: 500 });
  }
}
