"use client";
import { useState, useEffect } from "react";
import { onAuthStateChanged } from "firebase/auth";
import {
  collection,
  doc,
  onSnapshot,
  addDoc,
  setDoc,
  Timestamp,
} from "firebase/firestore";
import { auth, db, isFirebaseConfigured } from "../firebase";
import { seedUserData } from "../lib/seedDatabase";
import {
  COLLECTIONS,
  transactionsForUserQuery,
  normalizeTransactionDoc,
  transactionSortKey,
} from "../lib/firestoreSchema";

export function useFirestoreUserId() {
  const [userId, setUserId] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      setUserId(null);
      setLoading(false);
      return;
    }
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      if (!firebaseUser) {
        setUserId(null);
        setLoading(false);
        return;
      }
      setLoading(true);
      await seedUserData(firebaseUser);
      setUserId(firebaseUser.uid);
      setLoading(false);
    });
    return () => unsub();
  }, [isFirebaseConfigured]);

  return { userId, loading };
}

export function useTransactions(userId) {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId || !db) return;
    const q = transactionsForUserQuery(db, userId);
    const unsub = onSnapshot(q, (snap) => {
      const txs = snap.docs
        .map((d) => normalizeTransactionDoc(d.id, d.data()))
        .sort((a, b) => transactionSortKey(b) - transactionSortKey(a));
      setTransactions(txs);
      setLoading(false);
    });
    return () => unsub();
  }, [userId]);

  return { transactions, loading };
}

export function useMoneyWeather(userId) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId || !db) return;
    const ref = doc(db, `users/${userId}/analytics/money_weather`);
    const unsub = onSnapshot(ref, (snap) => {
      setData(snap.exists() ? snap.data() : null);
      setLoading(false);
    });
    return () => unsub();
  }, [userId]);

  return { data, loading };
}

export function useBudgets(userId) {
  const [budgets, setBudgets] = useState([]);
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId || !db) return;

    const unsubBudgets = onSnapshot(
      collection(db, `users/${userId}/budgets`),
      (snap) => {
        const b = snap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort((a, b) => (a.priority || 99) - (b.priority || 99));
        setBudgets(b);
      }
    );

    const unsubSettings = onSnapshot(
      doc(db, `users/${userId}/settings/budget`),
      (snap) => {
        setSettings(snap.exists() ? snap.data() : null);
        setLoading(false);
      }
    );

    return () => {
      unsubBudgets();
      unsubSettings();
    };
  }, [userId]);

  return { budgets, settings, loading };
}

export function useLiquidity(userId) {
  const [liquidity, setLiquidity] = useState(null);

  useEffect(() => {
    if (!userId || !db) return;
    const unsub = onSnapshot(
      doc(db, `users/${userId}/analytics/liquidity`),
      (snap) => {
        setLiquidity(snap.exists() ? snap.data() : null);
      }
    );
    return () => unsub();
  }, [userId]);

  return liquidity;
}

export function useEShram(userId) {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId || !db) return;
    const unsub = onSnapshot(
      doc(db, `users/${userId}/eshram/profile`),
      (snap) => {
        setProfile(snap.exists() ? snap.data() : null);
        setLoading(false);
      }
    );
    return () => unsub();
  }, [userId]);

  return { profile, loading };
}

/** Minimal tx shape for /api/weather-forecast (no Firestore on server). */
export function transactionsForWeatherApi(transactions) {
  if (!Array.isArray(transactions)) return [];
  return transactions.map((t) => ({
    title: t.title,
    amount: Number(t.amount) || 0,
    type: t.type,
    category: t.category,
    date: formatTxDateStringForApi(t),
  }));
}

function formatTxDateStringForApi(t) {
  const d = t?.date;
  if (!d) return "";
  if (typeof d === "string") return d.split("T")[0];
  if (d instanceof Date) return d.toISOString().split("T")[0];
  if (d?.seconds) return new Date(d.seconds * 1000).toISOString().split("T")[0];
  if (d?.toDate) return d.toDate().toISOString().split("T")[0];
  return "";
}

/** Persist money-weather forecast (agentic AI) using the signed-in client (Firestore rules apply). */
export async function persistMoneyWeatherAnalytics(userId, forecast, txCount) {
  if (!userId || !db || !forecast || typeof forecast !== "object") return;
  await setDoc(
    doc(db, `users/${userId}/analytics/money_weather`),
    {
      ...forecast,
      lastTxCount: txCount,
      updatedAt: Timestamp.now(),
    },
    { merge: true }
  );
}

export async function addTransaction(userId, tx) {
  if (!userId || !db) return;
  const ms = Date.now();
  const dateStr = new Date().toISOString().split("T")[0];
  await addDoc(collection(db, COLLECTIONS.transactions), {
    userId,
    title: tx.title,
    type: tx.type,
    category: tx.category,
    amount: tx.amount,
    date: dateStr,
    timestamp: ms,
    source: "app",
    merchant: null,
    account: null,
    createdAt: ms,
    updatedAt: ms,
    isRecurring: false,
    rawMessageId: null,
  });
}
