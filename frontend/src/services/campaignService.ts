import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
} from "firebase/firestore";

import { db } from "../lib/firebase";

export interface Campaign {
  id: string;
  productId?: string;
  platform: string;
  contentType: string;
  language: string;
  tone: string;
  objective: string;
  content: string;
  provider: string;
  createdAt?: {
    seconds: number;
    nanoseconds: number;
  } | null;
}

export type NewCampaign = Omit<Campaign, "id" | "createdAt">;

function campaignsRef(uid: string) {
  return collection(db, "businessProfiles", uid, "campaigns");
}

export async function saveCampaign(uid: string, campaign: NewCampaign) {
  const { productId, ...campaignData } = campaign;

  const result = await addDoc(campaignsRef(uid), {
    ...campaignData,
    ...(productId ? { productId } : {}),
    createdAt: serverTimestamp(),
  });

  return result.id;
}
export async function getCampaigns(uid: string): Promise<Campaign[]> {
  const campaignQuery = query(
    campaignsRef(uid),
    orderBy("createdAt", "desc"),
  );

  const snapshot = await getDocs(campaignQuery);

  return snapshot.docs.map((item) => ({
    id: item.id,
    ...item.data(),
  })) as Campaign[];
}

export async function deleteCampaign(uid: string, campaignId: string) {
  await deleteDoc(
    doc(db, "businessProfiles", uid, "campaigns", campaignId),
  );
}
