"use client";
import { useState, useEffect } from 'react';
import { collection, doc, getDocs, getDoc, onSnapshot, addDoc, query, orderBy, Timestamp } from 'firebase/firestore';
import { db } from '../firebase';
import useAuthStore from '../store/useAuthStore';
import { seedUserData } from '../lib/seedDatabase';

// Hook: get current user's Firestore userId
export function useFirestoreUserId() {
  const { user } = useAuthStore();
  const [userId, setUserId] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) { setLoading(false); return; }
    const init = async () => {
      const id = await seedUserData();
      setUserId(id);
      setLoading(false);
    };
    init();
  }, [user]);

  return { userId, loading };
}

// Hook: real-time transactions
export function useTransactions(userId) {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) return;
    const ref = collection(db, `users/${userId}/transactions`);
    const unsub = onSnapshot(ref, (snap) => {
      const txs = snap.docs.map(d => ({ id: d.id, ...d.data() }))
        .sort((a, b) => {
          const aTime = a.date?.seconds || 0;
          const bTime = b.date?.seconds || 0;
          return bTime - aTime;
        });
      setTransactions(txs);
      setLoading(false);
    });
    return () => unsub();
  }, [userId]);

  return { transactions, loading };
}

// Hook: money weather analytics
export function useMoneyWeather(userId) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) return;
    const ref = doc(db, `users/${userId}/analytics/money_weather`);
    const unsub = onSnapshot(ref, (snap) => {
      setData(snap.exists() ? snap.data() : null);
      setLoading(false);
    });
    return () => unsub();
  }, [userId]);

  return { data, loading };
}

// Hook: budgets
export function useBudgets(userId) {
  const [budgets, setBudgets] = useState([]);
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) return;
    
    const unsubBudgets = onSnapshot(collection(db, `users/${userId}/budgets`), (snap) => {
      const b = snap.docs.map(d => ({ id: d.id, ...d.data() }))
        .sort((a, b) => (a.priority || 99) - (b.priority || 99));
      setBudgets(b);
    });

    const unsubSettings = onSnapshot(doc(db, `users/${userId}/settings/budget`), (snap) => {
      setSettings(snap.exists() ? snap.data() : null);
      setLoading(false);
    });

    return () => { unsubBudgets(); unsubSettings(); };
  }, [userId]);

  return { budgets, settings, loading };
}

// Hook: liquidity for quick tools
export function useLiquidity(userId) {
  const [liquidity, setLiquidity] = useState(null);

  useEffect(() => {
    if (!userId) return;
    const unsub = onSnapshot(doc(db, `users/${userId}/analytics/liquidity`), (snap) => {
      setLiquidity(snap.exists() ? snap.data() : null);
    });
    return () => unsub();
  }, [userId]);

  return liquidity;
}

// Hook: e-Shram profile
export function useEShram(userId) {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) return;
    const unsub = onSnapshot(doc(db, `users/${userId}/eshram/profile`), (snap) => {
      setProfile(snap.exists() ? snap.data() : null);
      setLoading(false);
    });
    return () => unsub();
  }, [userId]);

  return { profile, loading };
}

// Add transaction
export async function addTransaction(userId, tx) {
  if (!userId) return;
  await addDoc(collection(db, `users/${userId}/transactions`), {
    ...tx,
    date: Timestamp.now(),
  });
}
