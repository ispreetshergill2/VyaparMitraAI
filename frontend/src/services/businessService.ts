import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  serverTimestamp,
  setDoc,
  updateDoc,
} from "firebase/firestore";

import { db } from "../lib/firebase";

export interface BusinessProfile {
  businessName: string;
  industry: string;
  description: string;
  location: string;
  targetAudience: string;
  contactEmail: string;
  phone: string;
}

export interface BusinessProduct {
  id: string;
  name: string;
  description: string;
  category: string;
  type: "Product" | "Service";
  price: number;
}

function profileRef(uid: string) {
  return doc(db, "businessProfiles", uid);
}

function productsRef(uid: string) {
  return collection(db, "businessProfiles", uid, "products");
}

export async function getBusinessProfile(uid: string) {
  const snapshot = await getDoc(profileRef(uid));

  if (!snapshot.exists()) return null;

  return snapshot.data() as BusinessProfile;
}

export async function saveBusinessProfile(
  uid: string,
  profile: BusinessProfile,
) {
  await setDoc(
    profileRef(uid),
    {
      ...profile,
      updatedAt: serverTimestamp(),
    },
    { merge: true },
  );
}

export async function getBusinessProducts(uid: string) {
  const snapshot = await getDocs(productsRef(uid));

  return snapshot.docs.map((item) => ({
    id: item.id,
    ...item.data(),
  })) as BusinessProduct[];
}

export async function addBusinessProduct(
  uid: string,
  product: Omit<BusinessProduct, "id">,
) {
  const result = await addDoc(productsRef(uid), {
    ...product,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return result.id;
}

export async function updateBusinessProduct(
  uid: string,
  productId: string,
  product: Omit<BusinessProduct, "id">,
) {
  await updateDoc(
    doc(db, "businessProfiles", uid, "products", productId),
    {
      ...product,
      updatedAt: serverTimestamp(),
    },
  );
}

export async function deleteBusinessProduct(
  uid: string,
  productId: string,
) {
  await deleteDoc(
    doc(db, "businessProfiles", uid, "products", productId),
  );
}
