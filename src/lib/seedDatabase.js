/**
 * Comprehensive Fincognia Database Seeder
 * User: ketangaikwad035@gmail.com
 * Context: Zomato + Swiggy delivery gig worker in Pune, Maharashtra
 */

import { collection, doc, setDoc, getDocs, query, where, addDoc, Timestamp } from 'firebase/firestore';
import { db } from '../firebase';

const USER_EMAIL = "ketangaikwad035@gmail.com";
const USER_NAME = "Ketan Gaikwad";

// Utility: days ago as Firestore Timestamp
const daysAgo = (n) => Timestamp.fromDate(new Date(Date.now() - n * 86400000));

export async function seedUserData() {
  try {
    // --- Find or create user doc ---
    const usersRef = collection(db, "users");
    const q = query(usersRef, where("email", "==", USER_EMAIL));
    const snap = await getDocs(q);

    let userId;
    if (snap.empty) {
      const ref = await addDoc(usersRef, {
        email: USER_EMAIL,
        displayName: USER_NAME,
        phone: "+91-9876543210",
        city: "Pune",
        state: "Maharashtra",
        occupation: "Gig Worker (Delivery)",
        platforms: ["Swiggy", "Zomato", "Blinkit"],
        bankAccount: "KOTAK 811",
        ifsc: "KKBK0000958",
        createdAt: Timestamp.now(),
        budgetMode: "Survival",
        eshramRegistered: true,
        eshramUAN: "UAN-MH-28-2024-0091234",
      });
      userId = ref.id;
    } else {
      userId = snap.docs[0].id;
      // Check if transactions already seeded
      const txSnap = await getDocs(collection(db, `users/${userId}/transactions`));
      if (txSnap.size > 5) {
        console.log("DB already seeded, skipping.");
        return userId;
      }
    }

    // --- TRANSACTIONS (45 days of realistic gig data) ---
    const txRef = collection(db, `users/${userId}/transactions`);
    const txSnap = await getDocs(txRef);
    if (txSnap.empty) {
      const transactions = [
        // GIG INCOME
        { title: "Swiggy Payout", amount: 1420, type: "income", category: "Gig Work", platform: "Swiggy", date: daysAgo(1) },
        { title: "Zomato Payout", amount: 880, type: "income", category: "Gig Work", platform: "Zomato", date: daysAgo(2) },
        { title: "Blinkit Payout", amount: 1650, type: "income", category: "Gig Work", platform: "Blinkit", date: daysAgo(3) },
        { title: "Swiggy Weekend Bonus", amount: 500, type: "income", category: "Bonus", platform: "Swiggy", date: daysAgo(4) },
        { title: "Zomato Tips", amount: 320, type: "income", category: "Tips", platform: "Zomato", date: daysAgo(5) },
        { title: "Swiggy Payout", amount: 1180, type: "income", category: "Gig Work", platform: "Swiggy", date: daysAgo(7) },
        { title: "Blinkit Slots Bonus", amount: 750, type: "income", category: "Bonus", platform: "Blinkit", date: daysAgo(8) },
        { title: "Zomato Payout", amount: 960, type: "income", category: "Gig Work", platform: "Zomato", date: daysAgo(10) },
        { title: "Swiggy Payout", amount: 1350, type: "income", category: "Gig Work", platform: "Swiggy", date: daysAgo(12) },
        { title: "Blinkit Payout", amount: 1220, type: "income", category: "Gig Work", platform: "Blinkit", date: daysAgo(14) },
        { title: "Festival Bonus - Swiggy", amount: 1000, type: "income", category: "Bonus", platform: "Swiggy", date: daysAgo(16) },
        { title: "Zomato Payout", amount: 790, type: "income", category: "Gig Work", platform: "Zomato", date: daysAgo(18) },
        { title: "Swiggy Payout", amount: 1480, type: "income", category: "Gig Work", platform: "Swiggy", date: daysAgo(21) },
        { title: "Blinkit Payout", amount: 940, type: "income", category: "Gig Work", platform: "Blinkit", date: daysAgo(24) },
        { title: "Zomato Payout", amount: 1120, type: "income", category: "Gig Work", platform: "Zomato", date: daysAgo(28) },
        { title: "Swiggy Payout", amount: 1580, type: "income", category: "Gig Work", platform: "Swiggy", date: daysAgo(32) },
        { title: "Blinkit Payout", amount: 870, type: "income", category: "Gig Work", platform: "Blinkit", date: daysAgo(36) },
        { title: "Zomato Payout", amount: 1050, type: "income", category: "Gig Work", platform: "Zomato", date: daysAgo(40) },
        // EXPENSES
        { title: "Petrol - Bharat Petroleum", amount: 450, type: "expense", category: "Vehicle", date: daysAgo(1) },
        { title: "Grocery - D-Mart Pune", amount: 1240, type: "expense", category: "Essentials", date: daysAgo(2) },
        { title: "Mobile Recharge - Jio", amount: 299, type: "expense", category: "Communication", date: daysAgo(4) },
        { title: "Medical - Chemist", amount: 380, type: "expense", category: "Health", date: daysAgo(5) },
        { title: "Petrol - HP Pump", amount: 500, type: "expense", category: "Vehicle", date: daysAgo(6) },
        { title: "Rent - Monthly", amount: 5500, type: "expense", category: "Housing", date: daysAgo(7) },
        { title: "Vegetable Market", amount: 320, type: "expense", category: "Essentials", date: daysAgo(8) },
        { title: "Bike Servicing - Sai Motors", amount: 850, type: "expense", category: "Vehicle", date: daysAgo(9) },
        { title: "Electricity Bill - MSEDCL", amount: 680, type: "expense", category: "Utilities", date: daysAgo(10) },
        { title: "Swiggy Food Order", amount: 245, type: "expense", category: "Food", date: daysAgo(11) },
        { title: "Petrol - Indian Oil", amount: 420, type: "expense", category: "Vehicle", date: daysAgo(13) },
        { title: "Grocery - More Supermarket", amount: 890, type: "expense", category: "Essentials", date: daysAgo(15) },
        { title: "DTH Recharge - Tata Sky", amount: 399, type: "expense", category: "Entertainment", date: daysAgo(17) },
        { title: "Petrol - HP Pump", amount: 480, type: "expense", category: "Vehicle", date: daysAgo(20) },
        { title: "Medical - Apollo Pharmacy", amount: 520, type: "expense", category: "Health", date: daysAgo(22) },
        { title: "Grocery - BigBasket", amount: 760, type: "expense", category: "Essentials", date: daysAgo(25) },
        { title: "Petrol - Bharat Petroleum", amount: 430, type: "expense", category: "Vehicle", date: daysAgo(27) },
        { title: "Tea & Snacks (Regular)", amount: 150, type: "expense", category: "Food", date: daysAgo(3) },
        { title: "Tea & Snacks (Regular)", amount: 130, type: "expense", category: "Food", date: daysAgo(9) },
      ];
      for (const tx of transactions) {
        await addDoc(txRef, tx);
      }
    }

    // --- MONEY WEATHER ANALYTICS ---
    await setDoc(doc(db, `users/${userId}/analytics/money_weather`), {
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
        balance: Math.max(2000, 12480 - (850 * (i + 1)) + (i % 7 === 0 ? 3200 : 0)),
        income: i % 7 === 0 ? 3200 : 0,
        expenses: 850,
      })),
      survivalLine: 2000,
      lastCalculated: Timestamp.now(),
    });

    // --- BUDGETS (Adaptive Budgeting) ---
    const budgetsRef = collection(db, `users/${userId}/budgets`);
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

    // --- BUDGET MODE & SPEND VELOCITY ---
    await setDoc(doc(db, `users/${userId}/settings/budget`), {
      mode: "Survival",
      dailyCap: 4250,
      spentToday: 1180,
      aiAdjustments: [
        { type: "warning", title: "Swiggy payout delayed by 2 days", detail: "Squeezing Flexible budget by 15% automatically.", time: daysAgo(0) },
        { type: "success", title: "₹500 Weekend Bonus received", detail: "80% routed to Safety Buffer, 20% to Flexible.", time: daysAgo(4) },
        { type: "info", title: "Fuel prices up 3%", detail: "Vehicle envelope auto-adjusted from ₹1,800 to ₹2,000.", time: daysAgo(8) },
      ],
    });

    // --- QUICK TOOLS (liquidity for verdict) ---
    await setDoc(doc(db, `users/${userId}/analytics/liquidity`), {
      flexibleBudgetRemaining: 550,
      dailyCapRemaining: 3070,
      safeThreshold: 500,
      highRiskThreshold: 2000,
      lastUpdated: Timestamp.now(),
    });

    // --- E-SHRAM PROFILE ---
    await setDoc(doc(db, `users/${userId}/eshram/profile`), {
      registered: true,
      uan: "UAN-MH-28-2024-0091234",
      name: USER_NAME,
      occupation: "Delivery Partner / Gig Worker",
      state: "Maharashtra",
      district: "Pune",
      scheme: "PM-SYM",
      accidentInsurance: 200000,
      registrationDate: daysAgo(120),
      nextRenewal: Timestamp.fromDate(new Date(Date.now() + 245 * 86400000)),
    });

    console.log(`✅ Fincognia DB seeded for ${USER_EMAIL} (userId: ${userId})`);
    return userId;

  } catch (err) {
    console.error("Seed error:", err);
    return null;
  }
}
