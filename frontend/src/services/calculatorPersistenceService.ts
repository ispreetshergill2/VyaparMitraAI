import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "../lib/firebase";

export interface CalculatorDraft {
  sellingPrice: string;
  unitCost: string;
  quantity: string;
  discount: string;
  marketing: string;
  packaging: string;
  delivery: string;
  otherExpenses: string;
}

const profileRef = (uid: string) => doc(db, "businessProfiles", uid);

export async function loadCalculatorDraft(
  uid: string,
): Promise<CalculatorDraft | null> {
  const snapshot = await getDoc(profileRef(uid));

  if (!snapshot.exists()) return null;

  return (snapshot.data().calculatorDraft as CalculatorDraft) || null;
}

export async function saveCalculatorDraft(
  uid: string,
  draft: CalculatorDraft,
): Promise<void> {
  await setDoc(
    profileRef(uid),
    {
      calculatorDraft: draft,
      calculatorDraftUpdatedAt: Date.now(),
    },
    { merge: true },
  );
}
