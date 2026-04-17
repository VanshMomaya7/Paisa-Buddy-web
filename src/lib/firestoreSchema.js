import { collection, doc, query, where } from "firebase/firestore";

/** Matches your DBML collection names */
export const COLLECTIONS = {
  users: "users",
  transactions: "transactions",
  goals: "goals",
  rawMessages: "rawMessages",
  subscriptions: "subscriptions",
};

export function userDocRef(db, uid) {
  return doc(db, COLLECTIONS.users, uid);
}

/** All transactions for a user (top-level collection + userId field). */
export function transactionsForUserQuery(db, userId) {
  return query(
    collection(db, COLLECTIONS.transactions),
    where("userId", "==", userId)
  );
}

/**
 * Normalize Firestore transaction docs for UI (amount + date variants).
 * Schema allows amount as number or structured json; date as string or Timestamp.
 */
export function normalizeTransactionDoc(id, data) {
  const raw = data ?? {};
  let amount = raw.amount;
  if (amount != null && typeof amount === "object") {
    amount = Number(amount.value ?? amount.amount ?? 0);
  } else {
    amount = Number(amount) || 0;
  }

  let date = raw.date;
  if (date && typeof date !== "string" && date?.toDate) {
    date = date.toDate();
  } else if (date && typeof date === "object" && "seconds" in date) {
    date = new Date(date.seconds * 1000);
  }

  return {
    id,
    ...raw,
    amount,
    date: date ?? raw.timestamp,
    platform: raw.platform ?? raw.source ?? raw.merchant?.name,
  };
}

/** Sort newest first using timestamp, ISO date string, or Firestore date. */
export function transactionSortKey(tx) {
  if (typeof tx.timestamp === "number") return tx.timestamp;
  if (tx.date?.seconds) return tx.date.seconds * 1000;
  if (typeof tx.date === "string") return new Date(tx.date).getTime() || 0;
  if (tx.date instanceof Date) return tx.date.getTime();
  if (tx.date?.toDate) return tx.date.toDate().getTime();
  return 0;
}
