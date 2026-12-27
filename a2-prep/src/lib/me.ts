"use client";

import { ApiError, api } from "./api";
import { clearLearning, deleteEverything } from "./backup";
import { createStore } from "./store";
import { syncNow } from "./sync";

export type Me = { id: string; username: string; name: string; moderator: boolean };
// The last known student is kept, so pages show the right thing at once and offline.
const store = createStore<Me | null>("a2prep:me", null, (raw) => JSON.parse(raw));
export const useMe = store.use;
export const readMe = store.get;
export const setMe = store.set;

const OWNER = "a2prep:owner"; // whose progress is on this device
export const owner = () => localStorage.getItem(OWNER);

/** After login: join this device's progress with the account, or start from the account alone.
    A student who comes back to their own device always keeps what is on it. */
export async function enter(me: Me, keepLocal: boolean) {
  const before = owner();
  if (before !== me.id && !keepLocal) clearLearning();
  if (before !== me.id) localStorage.removeItem("a2prep:sync");
  localStorage.setItem(OWNER, me.id);
  setMe(me);
  await syncNow().catch(() => {});
}
/** Saves first, then clears the device, because the next person on it may be someone else. */
export async function leave() {
  await syncNow();
  await api("auth/logout", {});
  clearLearning();
  // eslint-disable-next-line @next/next/no-location-assign-relative-destination
  location.assign("/"); // a full load, so nothing of this student stays in memory
}
/** Empties this device and logs out. Without a connection the login would stay, so then nothing is removed. */
export async function clearDevice() {
  if (readMe()) {
    try { await syncNow(); await api("auth/logout", {}); } catch (e) {
      if (!(e instanceof ApiError && e.status === 401)) throw e; // 401: already logged out
    }
  } else await api("auth/logout", {}).catch(() => {});
  await deleteEverything();
}
