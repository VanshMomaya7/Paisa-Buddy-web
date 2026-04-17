import Groq from 'groq-sdk';

const groq = new Groq({ apiKey: process.env.NEXT_PUBLIC_GROQ_API_KEY });

export async function POST(req) {
  try {
    const { email, policyName, provider } = await req.json();

    const completion = await groq.chat.completions.create({
      messages: [
        {
          role: 'system',
          content: 'You are a financial data generator. Return ONLY valid raw JSON, no markdown, no code blocks, no explanation.',
        },
        {
          role: 'user',
          content: `Generate realistic synthetic data for an Indian citizen applying for insurance.
          Context: User Email: ${email || 'unknown'}, Policy: ${policyName} (${provider})
          
          Return a raw JSON object with these exact keys:
          - fullName: full name in English
          - dob: YYYY-MM-DD format
          - gender: "Male", "Female", or "Other"
          - occupation: job title (e.g. Delivery Partner, Software Engineer)
          - phone: valid Indian phone format "+91 XXXXX XXXXX"
          - address: realistic Pune, Maharashtra address
          - pan: valid PAN format (ABCDG1234F format)
          - nominee: plausible full name`,
        },
      ],
      model: 'llama-3.3-70b-versatile',
      temperature: 0.8,
      max_completion_tokens: 300,
    });

    const raw = completion.choices[0]?.message?.content || '';
    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error('No JSON in response');
    const data = JSON.parse(jsonMatch[0]);

    return Response.json(data);

  } catch (err) {
    console.error('Synthetic data error:', err);
    // Fallback
    return Response.json({
      fullName: 'Ketan Gaikwad',
      dob: '1995-03-24',
      gender: 'Male',
      occupation: 'Delivery Partner',
      phone: '+91 98234 56789',
      address: 'Viman Nagar, Pune, Maharashtra',
      pan: 'ABCDG1234F',
      nominee: 'Sunita Gaikwad'
    });
  }
}
