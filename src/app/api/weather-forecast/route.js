import Groq from 'groq-sdk';
import { db } from '../../../firebase'; 
import { doc, getDoc, setDoc, collection, getDocs, query, orderBy, limit, Timestamp } from 'firebase/firestore';

const groq = new Groq({ apiKey: process.env.NEXT_PUBLIC_GROQ_API_KEY });

export async function POST(req) {
  try {
    const body = await req.text();
    if (!body) return Response.json({ error: 'Empty body' }, { status: 400 });
    const { userId, txCount } = JSON.parse(body);
    
    if (!userId) return Response.json({ error: 'User ID required' }, { status: 400 });

    const analyticsRef = doc(db, `users/${userId}/analytics/money_weather`);
    
    const analyticsSnap = await getDoc(analyticsRef);
    const currentAnalytics = analyticsSnap.exists() ? analyticsSnap.data() : null;

    // If txCount hasn't changed, don't re-run LLM
    if (currentAnalytics && currentAnalytics.lastTxCount === txCount) {
      return Response.json(currentAnalytics);
    }

    // Fetch transactions for context
    const txRef = collection(db, `users/${userId}/transactions`);
    const q = query(txRef, orderBy('date', 'desc'), limit(30));
    const txSnap = await getDocs(q);
    
    const transactions = txSnap.docs.map(d => {
      const data = d.data();
      return {
        title: data.title,
        amount: data.amount,
        type: data.type,
        category: data.category,
        date: data.date?.toDate().toISOString().split('T')[0]
      };
    });

    // Calculate current balance
    const allTxSnap = await getDocs(collection(db, `users/${userId}/transactions`));
    const balance = allTxSnap.docs.reduce((acc, d) => {
      const data = d.data();
      return acc + (data.type === 'income' ? data.amount : -data.amount);
    }, 0);

    const completion = await groq.chat.completions.create({
      messages: [
        {
          role: 'system',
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
          Recent History: ${JSON.stringify(transactions)}`,
        },
      ],
      model: 'llama-3.3-70b-versatile',
      temperature: 0.6,
      max_completion_tokens: 3000,
    });

    const raw = completion.choices[0]?.message?.content || '';
    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error('Failed to parse LLM response');
    const forecast = JSON.parse(jsonMatch[0]);

    const updatedAnalytics = {
      ...forecast,
      lastTxCount: txCount,
      updatedAt: Timestamp.now()
    };

    await setDoc(analyticsRef, updatedAnalytics, { merge: true });

    return Response.json(updatedAnalytics);

  } catch (err) {
    console.error('Weather forecast error:', err);
    return Response.json({ error: err.message }, { status: 500 });
  }
}
