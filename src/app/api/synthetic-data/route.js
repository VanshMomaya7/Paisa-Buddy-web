import Groq from "groq-sdk";

const groq = new Groq({ apiKey: process.env.NEXT_PUBLIC_GROQ_API_KEY });

const KEYS = [
  "fullName",
  "dob",
  "gender",
  "occupation",
  "phone",
  "address",
  "pan",
  "nominee",
];

function mergePreferExisting(generated, partial) {
  const out = { ...generated };
  for (const k of KEYS) {
    const p = partial?.[k];
    if (p != null && String(p).trim() !== "") {
      out[k] = p;
    }
  }
  return out;
}

const FALLBACK = {
  fullName: "Rahul Sharma",
  dob: "1994-06-15",
  gender: "Male",
  occupation: "Delivery Partner",
  phone: "+91 98234 56789",
  address: "Koregaon Park, Pune, Maharashtra 411001",
  pan: "ABCDE1234F",
  nominee: "Priya Sharma",
};

export async function POST(req) {
  let partial = {};
  try {
    const body = await req.json();
    const { email, policyName, provider, partialProfile } = body;
    partial = partialProfile || {};

    const partialJson = JSON.stringify(partial);

    const completion = await groq.chat.completions.create({
      messages: [
        {
          role: "system",
          content:
            "You are helping complete an Indian insurance application form. Return ONLY valid raw JSON, no markdown, no code blocks, no explanation.",
        },
        {
          role: "user",
          content: `Generate realistic synthetic values for any MISSING fields for an Indian citizen applying for insurance.

Already known (keep these exact values in your JSON output — do not change them):
${partialJson}

Policy context: ${policyName || "Insurance"} by ${provider || "insurer"}
Account email (reference only): ${email || "unknown"}

Return a raw JSON object with these exact keys (use known values above where provided):
- fullName
- dob (YYYY-MM-DD)
- gender: "Male", "Female", or "Other"
- occupation (e.g. Delivery Partner)
- phone (+91 format)
- address (realistic Indian address, prefer Pune, Maharashtra if generic)
- pan (valid PAN pattern)
- nominee (full name)

Fill only what is missing or empty in the known data; for known non-empty fields, repeat the same value.`,
        },
      ],
      model: "llama-3.3-70b-versatile",
      temperature: 0.65,
      max_completion_tokens: 500,
    });

    const raw = completion.choices[0]?.message?.content || "";
    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error("No JSON in response");
    const generated = JSON.parse(jsonMatch[0]);
    const merged = mergePreferExisting(generated, partial);

    return Response.json(merged);
  } catch (err) {
    console.error("Synthetic data error:", err);
    return Response.json(mergePreferExisting(FALLBACK, partial));
  }
}
