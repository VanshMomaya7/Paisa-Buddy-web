import Groq from 'groq-sdk';

const groq = new Groq({ apiKey: process.env.NEXT_PUBLIC_GROQ_API_KEY });

export async function POST(req) {
  try {
    const { message, history } = await req.json();

    const messages = [
      {
        role: 'system',
        content: `You are an expert Indian Chartered Accountant and tax advisor. You help gig workers (Swiggy/Zomato/Blinkit delivery partners in Pune, Maharashtra) understand Indian tax laws, ITR filing, deductions, and financial planning. 
        
        Rules:
        - Be concise and practical — speak like a human CA, not a textbook
        - Always mention specific rupee amounts and section numbers when relevant
        - Use plain text only — NO markdown, NO asterisks, NO bullet points, NO em dashes
        - Keep responses under 120 words
        - Relate everything to gig worker context when possible`,
      },
      ...(history || []).slice(-6).map(h => ({ role: h.role === 'model' ? 'assistant' : 'user', content: h.text })),
      { role: 'user', content: message },
    ];

    const completion = await groq.chat.completions.create({
      messages,
      model: 'llama-3.3-70b-versatile',
      temperature: 0.7,
      max_completion_tokens: 300,
    });

    const reply = completion.choices[0]?.message?.content || 'Sorry, I could not generate a response. Please try again.';
    return Response.json({ reply });

  } catch (err) {
    console.error('Tax chat error:', err);
    return Response.json({ reply: 'My connection is temporarily unavailable. Please try again in a moment.' }, { status: 200 });
  }
}
