import { useSyncExternalStore } from "react";

const storageKey = "tv-tracker.watchlist";
const changeEvent = "tv-tracker-watchlist-change";
const emptyWatchlist = "[]";
const sessionWatchlists = new Map<string, string>();

function keyForProfile(profileId: string) {
  return profileId === "personal" ? storageKey : `${storageKey}.${profileId}`;
}

function subscribe(notify: () => void) {
  window.addEventListener("storage", notify);
  window.addEventListener(changeEvent, notify);
  return () => {
    window.removeEventListener("storage", notify);
    window.removeEventListener(changeEvent, notify);
  };
}

function getSnapshot(key: string) {
  const sessionWatchlist = sessionWatchlists.get(key);
  if (sessionWatchlist !== undefined) return sessionWatchlist;

  try {
    return window.localStorage.getItem(key) ?? emptyWatchlist;
  } catch {
    return emptyWatchlist;
  }
}

function readIds(snapshot: string): string[] {
  try {
    const ids: unknown = JSON.parse(snapshot);
    return Array.isArray(ids) ? ids.filter(id => typeof id === "string") : [];
  } catch {
    return [];
  }
}

export function toggleWatchlist(profileId: string, id: string) {
  const key = keyForProfile(profileId);
  const ids = readIds(getSnapshot(key));
  const next = ids.includes(id) ? ids.filter(item => item !== id) : [...ids, id];
  const snapshot = JSON.stringify(next);

  try {
    window.localStorage.setItem(key, snapshot);
    sessionWatchlists.delete(key);
  } catch {
    sessionWatchlists.set(key, snapshot);
  }

  window.dispatchEvent(new Event(changeEvent));
}

export function useWatchlist(profileId: string) {
  const key = keyForProfile(profileId);
  return readIds(useSyncExternalStore(subscribe, () => getSnapshot(key), () => emptyWatchlist));
}
