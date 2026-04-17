import Groq from "groq-sdk";

const groq = new Groq({ apiKey: process.env.NEXT_PUBLIC_GROQ_API_KEY });

const FALLBACK_POLICIES = [
  {
    id: 1,
    name: "Arogya Sanjeevani Policy",
    provider: "Star Health and Allied Insurance",
    premium: "₹8,200/yr",
    coverage: "₹5 Lakhs sum insured",
    link: "https://www.starhealth.in/health-insurance-plans/arogya-sanjeevani-policy",
    match: 92,
    pros: [
      "Standardised product mandated by IRDAI — easy to compare across insurers",
      "Cashless hospitalisation across a wide network in Maharashtra",
    ],
    con: "Outpatient and dental usually not covered unless rider bought",
    whyGigWorker:
      "Affordable hospitalisation cover when you do not get employer health insurance as a gig rider.",
  },
  {
    id: 2,
    name: "Optima Secure",
    provider: "HDFC ERGO General Insurance",
    premium: "₹9,500/yr",
    coverage: "₹10 Lakhs sum insured",
    link: "https://www.hdfcergo.com/health-insurance/optima-secure-health-insurance",
    match: 88,
    pros: [
      "Restoration benefit useful if you exhaust sum insured in a year",
      "No-claim bonus builds up for continuous renewal",
    ],
    con: "Premium rises with age band at renewal",
    whyGigWorker:
      "Higher sum insured suits riders who want buffer beyond basic floater plans.",
  },
  {
    id: 3,
    name: "Comprehensive Two-Wheeler Insurance",
    provider: "ICICI Lombard General Insurance",
    premium: "₹3,200/yr",
    coverage: "Own damage + ₹15L third-party liability",
    link: "https://www.icicilombard.com/motor-insurance/two-wheeler-insurance",
    match: 90,
    pros: [
      "Legally required third-party cover for delivery use on public roads",
      "Add-on personal accident cover for rider safety",
    ],
    con: "Consumables and zero-dep are optional paid add-ons",
    whyGigWorker:
      "Essential for bike-based delivery — protects vehicle, liability, and accident risk on the job.",
  },
];

// POST /api/policy-finder — Agentic AI (Groq) generates realistic Indian policy options (no SerpAPI)
export async function POST(req) {
  try {
    if (!process.env.NEXT_PUBLIC_GROQ_API_KEY) {
      return Response.json({ policies: FALLBACK_POLICIES });
    }

    const { premiumAmount, insuranceType } = await req.json();
    const budget = Number(premiumAmount) || 25000;
    const type = insuranceType || "Health";

    const completion = await groq.chat.completions.create({
      messages: [
        {
          role: "system",
          content: `You are a senior insurance advisor for the Indian market (IRDAI-regulated insurers only: LIC, HDFC Life, ICICI Prudential, SBI Life, Max Life, Bajaj Allianz Life, Star Health, Niva Bupa, HDFC ERGO, ICICI Lombard, Care Health, Tata AIG, etc.).

Generate realistic, legally plausible product names and benefits as commonly sold in India (2025–26). Premiums must be credible for the budget band in INR (annual unless motor monthly is standard).

Return ONLY a valid raw JSON array — no markdown fences, no commentary.`,
        },
        {
          role: "user",
          content: `Suggest exactly 3 DISTINCT ${type} insurance options for India.

Inputs:
- Approximate yearly premium budget: ₹${budget} (choose products that fit this band; explain if slightly above/below).
- Persona: gig economy delivery partner (food/grocery) in Pune, Maharashtra; typically 25–40 years; no corporate group cover.

Requirements for each object in the JSON array:
- id: 1, 2, 3
- name: specific product name as marketed in India (not generic)
- provider: full insurer name as registered in India
- premium: string like "₹12,000/yr" or "₹850/month" as appropriate for ${type}
- coverage: concise Indian phrasing (sum insured / SA / IDV / third-party as applicable)
- link: a single https URL — prefer the insurer's official Indian website product page; if unsure, use the insurer's India homepage or a well-known aggregator path (policybazaar, insurer domain only)
- match: integer 74–96 (how well it fits the persona)
- pros: array of exactly 2 strings (max 14 words each), India-specific (cashless network, Section 80C/80D where relevant, NCB, PA cover, etc.)
- con: one honest limitation (max 16 words)
- whyGigWorker: one sentence on gig-worker fit in India

Use Indian regulatory context where useful (IRDAI, mandatory motor third-party, health sum insured in lakhs).`,
        },
      ],
      model: "llama-3.3-70b-versatile",
      temperature: 0.55,
      max_completion_tokens: 1400,
    });

    const raw = completion.choices[0]?.message?.content || "";
    const jsonMatch = raw.match(/\[[\s\S]*\]/);
    if (!jsonMatch) throw new Error("No JSON array in response");
    const policies = JSON.parse(jsonMatch[0]);

    if (!Array.isArray(policies) || policies.length === 0) {
      throw new Error("Empty policies array");
    }

    return Response.json({ policies });
  } catch (err) {
    console.error("Policy finder error:", err);
    return Response.json({ policies: FALLBACK_POLICIES });
  }
}
