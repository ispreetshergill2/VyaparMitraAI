import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  writeBatch,
  getDocs,
} from "firebase/firestore";
import { db } from "../lib/firebase";

export interface AppNotification {
  id: string;
  type: "customer" | "purchase" | "loyalty" | "offer";
  title: string;
  message: string;
  read: boolean;
  createdAt?: { toDate: () => Date } | null;
  createdAtMs: number;
}

const notificationsRef = (uid: string) =>
  collection(db, "businessProfiles", uid, "notifications");

export async function createNotification(
  uid: string,
  notification: Omit<AppNotification, "id" | "read" | "createdAt" | "createdAtMs">
) {
  await addDoc(notificationsRef(uid), {
    ...notification,
    read: false,
    createdAt: serverTimestamp(),
    createdAtMs: Date.now(),
  });
}

export function subscribeToNotifications(
  uid: string,
  callback: (items: AppNotification[]) => void,
  onError?: (error: Error) => void
) {
  const q = query(notificationsRef(uid), orderBy("createdAtMs", "desc"));

  return onSnapshot(
    q,
    snapshot => {
      callback(
        snapshot.docs.map(item => ({
          id: item.id,
          ...item.data(),
        })) as AppNotification[]
      );
    },
    error => onError?.(error)
  );
}

export async function markNotificationRead(uid: string, id: string) {
  await updateDoc(doc(notificationsRef(uid), id), { read: true });
}

export async function markAllNotificationsRead(uid: string) {
  const snapshot = await getDocs(notificationsRef(uid));
  const batch = writeBatch(db);

  snapshot.docs.forEach(item => {
    if (!item.data().read) {
      batch.update(item.ref, { read: true });
    }
  });

  await batch.commit();
}

export async function clearNotifications(uid: string) {
  const snapshot = await getDocs(notificationsRef(uid));
  const batch = writeBatch(db);

  snapshot.docs.forEach(item => batch.delete(item.ref));

  await batch.commit();
}

export async function deleteNotification(uid: string, id: string) {
  await deleteDoc(doc(notificationsRef(uid), id));
}
