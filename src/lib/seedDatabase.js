/**
 * Seeds demo data for the signed-in user. Aligns with top-level collections:
 * users/{uid}, transactions (userId field), plus app subcollections under users/{uid}/...
 */

import {
  collection,
  doc,
  setDoc,
  getDocs,
  addDoc,
  Timestamp,
} from "firebase/firestore";
import { db } from "../firebase";
import { COLLECTIONS, userDocRef, transactionsForUserQuery } from "./firestoreSchema";

const daysAgo = (n) =>
  Timestamp.fromDate(new Date(Date.now() - n * 86400000));

function nowMs() {
  return Date.now();
}

function baseTransaction(uid, row) {
  const ts = row.date instanceof Timestamp ? row.date : daysAgo(row.daysAgo ?? 0);
  const ms = ts.toMillis();
  const dateStr = ts.toDate().toISOString().split("T")[0];
  return {
    userId: uid,
    title: row.title,
    type: row.type,
    category: row.category,
    amount: row.amount,
    date: dateStr,
    timestamp: ms,
    source: row.source || "app",
    merchant: row.merchant ?? null,
    account: row.account ?? null,
    createdAt: ms,
    updatedAt: ms,
    isRecurring: false,
    rawMessageId: null,
  };
}

/**
 * @param {import('firebase/auth').User} firebaseUser
 * @returns {Promise<string | null>} Firebase uid
 */
export async function seedUserData(firebaseUser) {
  if (!db || !firebaseUser?.uid) return null;

  const uid = firebaseUser.uid;
  const email = firebaseUser.email || "";
  const displayName = firebaseUser.displayName || "";

  try {
    const userRef = userDocRef(db, uid);
    await setDoc(
      userRef,
      {
        uid,
        email,
        fullName: displayName || null,
        onboardingComplete: false,
        createdAt: nowMs(),
        updatedAt: nowMs(),
        fixedObligations: 0,
        dependents: 0,
        customBufferTarget: 0,
        customCurrentBuffer: 0,
        priorities: null,
        incomeType: null,
        riskTolerance: null,
      },
      { merge: true }
    );

    const txQ = transactionsForUserQuery(db, uid);
    const txSnap = await getDocs(txQ);

    if (txSnap.size > 5) {
      console.log("DB already seeded, skipping transactions.");
      return uid;
    }

    const txColl = collection(db, COLLECTIONS.transactions);
    const rows = [
      { title: "Swiggy Payout", amount: 1420, type: "income", category: "Gig Work", source: "Swiggy", daysAgo: 1 },
      { title: "Zomato Payout", amount: 880, type: "income", category: "Gig Work", source: "Zomato", daysAgo: 2 },
      { title: "Blinkit Payout", amount: 1650, type: "income", category: "Gig Work", source: "Blinkit", daysAgo: 3 },
      { title: "Swiggy Weekend Bonus", amount: 500, type: "income", category: "Bonus", source: "Swiggy", daysAgo: 4 },
      { title: "Zomato Tips", amount: 320, type: "income", category: "Tips", source: "Zomato", daysAgo: 5 },
      { title: "Swiggy Payout", amount: 1180, type: "income", category: "Gig Work", source: "Swiggy", daysAgo: 7 },
      { title: "Blinkit Slots Bonus", amount: 750, type: "income", category: "Bonus", source: "Blinkit", daysAgo: 8 },
      { title: "Zomato Payout", amount: 960, type: "income", category: "Gig Work", source: "Zomato", daysAgo: 10 },
      { title: "Swiggy Payout", amount: 1350, type: "income", category: "Gig Work", source: "Swiggy", daysAgo: 12 },
      { title: "Blinkit Payout", amount: 1220, type: "income", category: "Gig Work", source: "Blinkit", daysAgo: 14 },
      { title: "Festival Bonus - Swiggy", amount: 1000, type: "income", category: "Bonus", source: "Swiggy", daysAgo: 16 },
      { title: "Zomato Payout", amount: 790, type: "income", category: "Gig Work", source: "Zomato", daysAgo: 18 },
      { title: "Swiggy Payout", amount: 1480, type: "income", category: "Gig Work", source: "Swiggy", daysAgo: 21 },
      { title: "Blinkit Payout", amount: 940, type: "income", category: "Gig Work", source: "Blinkit", daysAgo: 24 },
      { title: "Zomato Payout", amount: 1120, type: "income", category: "Gig Work", source: "Zomato", daysAgo: 28 },
      { title: "Swiggy Payout", amount: 1580, type: "income", category: "Gig Work", source: "Swiggy", daysAgo: 32 },
      { title: "Blinkit Payout", amount: 870, type: "income", category: "Gig Work", source: "Blinkit", daysAgo: 36 },
      { title: "Zomato Payout", amount: 1050, type: "income", category: "Gig Work", source: "Zomato", daysAgo: 40 },
      { title: "Petrol - Bharat Petroleum", amount: 450, type: "expense", category: "Vehicle", source: "retail", daysAgo: 1 },
      { title: "Grocery - D-Mart Pune", amount: 1240, type: "expense", category: "Essentials", source: "retail", daysAgo: 2 },
      { title: "Mobile Recharge - Jio", amount: 299, type: "expense", category: "Communication", source: "telco", daysAgo: 4 },
      { title: "Medical - Chemist", amount: 380, type: "expense", category: "Health", source: "retail", daysAgo: 5 },
      { title: "Petrol - HP Pump", amount: 500, type: "expense", category: "Vehicle", source: "retail", daysAgo: 6 },
      { title: "Rent - Monthly", amount: 5500, type: "expense", category: "Housing", source: "bank", daysAgo: 7 },
      { title: "Vegetable Market", amount: 320, type: "expense", category: "Essentials", source: "cash", daysAgo: 8 },
      { title: "Bike Servicing - Sai Motors", amount: 850, type: "expense", category: "Vehicle", source: "retail", daysAgo: 9 },
      { title: "Electricity Bill - MSEDCL", amount: 680, type: "expense", category: "Utilities", source: "utility", daysAgo: 10 },
      { title: "Swiggy Food Order", amount: 245, type: "expense", category: "Food", source: "Swiggy", daysAgo: 11 },
      { title: "Petrol - Indian Oil", amount: 420, type: "expense", category: "Vehicle", source: "retail", daysAgo: 13 },
      { title: "Grocery - More Supermarket", amount: 890, type: "expense", category: "Essentials", source: "retail", daysAgo: 15 },
      { title: "DTH Recharge - Tata Sky", amount: 399, type: "expense", category: "Entertainment", source: "telco", daysAgo: 17 },
      { title: "Petrol - HP Pump", amount: 480, type: "expense", category: "Vehicle", source: "retail", daysAgo: 20 },
      { title: "Medical - Apollo Pharmacy", amount: 520, type: "expense", category: "Health", source: "retail", daysAgo: 22 },
      { title: "Grocery - BigBasket", amount: 760, type: "expense", category: "Essentials", source: "retail", daysAgo: 25 },
      { title: "Petrol - Bharat Petroleum", amount: 430, type: "expense", category: "Vehicle", source: "retail", daysAgo: 27 },
      { title: "Tea & Snacks (Regular)", amount: 150, type: "expense", category: "Food", source: "cash", daysAgo: 3 },
      { title: "Tea & Snacks (Regular)", amount: 130, type: "expense", category: "Food", source: "cash", daysAgo: 9 },
    ];

    for (const r of rows) {
      await addDoc(txColl, baseTransaction(uid, r));
    }

    await setDoc(doc(db, `users/${uid}/analytics/money_weather`), {
      currentBalance: 12480,
      monthlyIncome: 18450,
      monthlyExpenses: 13680,
      burnRatePerDay: 850,
      emergencyBufferDays: 45,
      emergencyBufferAmount: 8000,
      confidenceNearTerm: 94,
      confidenceMidTerm: 68,
      weatherStatus: "Safe",
      weatherReason: "Liquidity stable. No large upcoming bill within 7 days.",
      forecastData: Array.from({ length: 30 }, (_, i) => ({
        day: `Day ${i + 1}`,
        balance: Math.max(2000, 12480 - 850 * (i + 1) + (i % 7 === 0 ? 3200 : 0)),
        income: i % 7 === 0 ? 3200 : 0,
        expenses: 850,
      })),
      survivalLine: 2000,
      lastCalculated: Timestamp.now(),
    });

    const budgetsRef = collection(db, `users/${uid}/budgets`);
    const bSnap = await getDocs(budgetsRef);
    if (bSnap.empty) {
      const envelopes = [
        { name: "Housing", allocated: 5500, max: 5500, spent: 5500, color: "indigo", icon: "🏠", priority: 1 },
        { name: "Vehicle & Fuel", allocated: 1800, max: 2000, spent: 1800, color: "amber", icon: "⛽", priority: 2 },
        { name: "Groceries & Food", allocated: 2800, max: 3000, spent: 2800, color: "emerald", icon: "🛒", priority: 3 },
        { name: "Health & Medical", allocated: 900, max: 1000, spent: 900, color: "rose", icon: "💊", priority: 4 },
        { name: "Communication", allocated: 299, max: 500, spent: 299, color: "blue", icon: "📱", priority: 5 },
        { name: "Utilities", allocated: 680, max: 800, spent: 680, color: "teal", icon: "⚡", priority: 6 },
        { name: "Safety Buffer", allocated: 2000, max: 2000, spent: 0, color: "slate", icon: "🛡️", priority: 7 },
        { name: "Flexible", allocated: 1200, max: 4000, spent: 650, color: "purple", icon: "✨", priority: 8 },
      ];
      for (const e of envelopes) {
        await addDoc(budgetsRef, e);
      }
    }

    await setDoc(doc(db, `users/${uid}/settings/budget`), {
      mode: "Survival",
      dailyCap: 4250,
      spentToday: 1180,
      aiAdjustments: [
        { type: "warning", title: "Swiggy payout delayed by 2 days", detail: "Squeezing Flexible budget by 15% automatically.", time: daysAgo(0) },
        { type: "success", title: "₹500 Weekend Bonus received", detail: "80% routed to Safety Buffer, 20% to Flexible.", time: daysAgo(4) },
        { type: "info", title: "Fuel prices up 3%", detail: "Vehicle envelope auto-adjusted from ₹1,800 to ₹2,000.", time: daysAgo(8) },
      ],
    });

    await setDoc(doc(db, `users/${uid}/analytics/liquidity`), {
      flexibleBudgetRemaining: 550,
      dailyCapRemaining: 3070,
      safeThreshold: 500,
      highRiskThreshold: 2000,
      lastUpdated: Timestamp.now(),
    });

    await setDoc(doc(db, `users/${uid}/eshram/profile`), {
      registered: true,
      uan: "UAN-MH-28-2024-0091234",
      name: displayName || "User",
      occupation: "Delivery Partner / Gig Worker",
      state: "Maharashtra",
      district: "Pune",
      scheme: "PM-SYM",
      accidentInsurance: 200000,
      registrationDate: daysAgo(120),
      nextRenewal: Timestamp.fromDate(new Date(Date.now() + 245 * 86400000)),
    });

    console.log(`✅ DB seeded for ${email} (uid: ${uid})`);
    return uid;
  } catch (err) {
    console.error("Seed error:", err);
    return null;
  }
}
