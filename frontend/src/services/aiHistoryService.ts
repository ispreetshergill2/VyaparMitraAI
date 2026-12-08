import {
  addDoc,
  collection,
  getDocs,
  limit,
  orderBy,
  query,
} from "firebase/firestore";
import { db } from "../lib/firebase";

export type AIReportMode = "market" | "action-plan";
export type AppLanguage = "en" | "hi" | "kn" | "bn" | "pa";

export interface AIReport {
  id: string;
  mode: AIReportMode;
  reply: string;
  provider: string;
  sources: { title: string; uri: string }[];
  language: AppLanguage;
  question: string;
  createdAtMs: number;
}

const reportsCollection = (uid: string) =>
  collection(db, "businessProfiles", uid, "aiReports");

export async function saveAIReport(
  uid: string,
  report: Omit<AIReport, "id" | "createdAtMs">,
): Promise<void> {
  await addDoc(reportsCollection(uid), {
    ...report,
    createdAtMs: Date.now(),
  });
}

export async function loadAIReports(uid: string): Promise<AIReport[]> {
  const reportsQuery = query(
    reportsCollection(uid),
    orderBy("createdAtMs", "desc"),
    limit(30),
  );

  const snapshot = await getDocs(reportsQuery);

  return snapshot.docs.map((document) => ({
    id: document.id,
    ...(document.data() as Omit<AIReport, "id">),
  }));
}
