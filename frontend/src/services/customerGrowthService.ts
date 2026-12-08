import {
  addDoc, collection, deleteDoc, doc, getDocs,
serverTimestamp, runTransaction
} from "firebase/firestore";
import { db } from "../lib/firebase";
import { createNotification } from "./notificationService";

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  totalSpent: number;
  loyaltyPoints: number;
  lastPurchaseAt?: number;
  createdAt?: number;
}

export interface Purchase {
  id: string;
  customerId: string;
  amount: number;
  pointsEarned: number;
  createdAt?: number;
}

const customersRef = (uid: string) =>
  collection(db, "businessProfiles", uid, "customers");

const purchasesRef = (uid: string) =>
  collection(db, "businessProfiles", uid, "purchases");

const offersRef = (uid: string) =>
  collection(db, "businessProfiles", uid, "offers");

export async function getCustomers(uid: string): Promise<Customer[]> {
  const snap = await getDocs(customersRef(uid));
  return snap.docs.map(d => ({ id: d.id, ...d.data() })) as Customer[];
}

export async function addCustomer(
  uid: string,
  data: Omit<Customer, "id" | "totalSpent" | "loyaltyPoints">
) {
  const result = await addDoc(customersRef(uid), {
    ...data, totalSpent: 0, loyaltyPoints: 0,
    createdAt: Date.now(), createdOn: serverTimestamp()
  });

  try {
    await createNotification(uid, {
      type: "customer",
      title: "New customer added",
      message: "A new customer was added to your records."
    });
  } catch (error) {
    console.warn("Customer notification could not be saved:", error);
  }

  return result;
}

export async function recordPurchase(
  uid: string, customerId: string, amount: number
) {
  if (!Number.isFinite(amount) || amount <= 0) {
    throw new Error("Enter a valid purchase amount.");
  }

  const customerRef = doc(db, "businessProfiles", uid, "customers", customerId);
  const purchaseRef = doc(purchasesRef(uid));

  const pointsEarned = Math.floor(amount / 10);

  await runTransaction(db, async tx => {
    const customerSnap = await tx.get(customerRef);
    if (!customerSnap.exists()) throw new Error("Customer not found.");

    const customer = customerSnap.data();
    const points = pointsEarned;

    tx.set(purchaseRef, {
      customerId, amount, pointsEarned: points,
      createdAt: serverTimestamp(), createdAtMs: Date.now()
    });

    tx.update(customerRef, {
      totalSpent: Number(customer.totalSpent || 0) + amount,
      loyaltyPoints: Number(customer.loyaltyPoints || 0) + points,
      lastPurchaseAt: Date.now()
    });
  });

  try {
    await createNotification(uid, {
      type: "purchase",
      title: "Purchase recorded",
      message: `A purchase of ₹${amount.toLocaleString("en-IN")} was recorded.`
    });

    if (pointsEarned > 0) {
      await createNotification(uid, {
        type: "loyalty",
        title: "Loyalty points earned",
        message: `${pointsEarned} loyalty points were earned from a purchase.`
      });
    }
  } catch (error) {
    console.warn("Purchase notification could not be saved:", error);
  }
}

export async function getPurchases(uid: string): Promise<Purchase[]> {
  const snap = await getDocs(purchasesRef(uid));
  return snap.docs.map(d => ({ id: d.id, ...d.data() })) as Purchase[];
}

export async function createWinbackOffer(uid: string, customerId: string) {
  const code = `WELCOME${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
  await addDoc(offersRef(uid), {
    customerId, code, discountPercent: 10,
    status: "active", createdAt: serverTimestamp()
  });

  try {
    await createNotification(uid, {
      type: "offer",
      title: "Win-back offer created",
      message: `A 10% win-back offer was created. Code: ${code}`
    });
  } catch (error) {
    console.warn("Offer notification could not be saved:", error);
  }

  return code;
}

export async function getOffers(uid: string) {
  const snap = await getDocs(offersRef(uid));
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

export async function redeemLoyaltyPoints(uid: string, customerId: string) {
  const customerRef = doc(db, "businessProfiles", uid, "customers", customerId);

  await runTransaction(db, async tx => {
    const snap = await tx.get(customerRef);
    if (!snap.exists()) throw new Error("Customer not found.");

    const points = Number(snap.data().loyaltyPoints || 0);
    if (points < 100) throw new Error("At least 100 points are required.");

    tx.update(customerRef, { loyaltyPoints: points - 100 });
  });
}

export async function deleteCustomer(uid: string, customerId: string) {
  await deleteDoc(doc(db, "businessProfiles", uid, "customers", customerId));
}
