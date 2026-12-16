'use client';

/**
 * A small offline queue. When a learner answers or completes something while
 * offline, the action is stored here and replayed when the connection returns.
 * The UI shows "saved on this device" until the server confirms; nothing is
 * reported as synced before it actually is.
 */

export type QueuedAction =
  | { kind: 'exercise'; exerciseId: string; answer: unknown; clientPassed?: boolean }
  | { kind: 'complete_lesson'; lessonId: string; minutes: number };

type Stored = QueuedAction & { id: string; queuedAt: number };

const KEY = 'ct-offline-queue';
const listeners = new Set<() => void>();
let runner: ((a: QueuedAction) => Promise<boolean>) | null = null;

function read(): Stored[] {
  if (typeof localStorage === 'undefined') return [];
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '[]');
  } catch {
    return [];
  }
}

function write(items: Stored[]) {
  localStorage.setItem(KEY, JSON.stringify(items));
  listeners.forEach((l) => l());
}

export function enqueue(action: QueuedAction) {
  write([...read(), { ...action, id: crypto.randomUUID(), queuedAt: Date.now() }]);
}

export function pendingCount() {
  return read().length;
}

export function subscribeQueue(fn: () => void) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/** Registered once by the app shell with a function that sends one action to the server. */
export function setQueueRunner(fn: (a: QueuedAction) => Promise<boolean>) {
  runner = fn;
}

export async function flushQueue() {
  if (!runner || !navigator.onLine) return;
  for (const item of read()) {
    let ok = false;
    try {
      ok = await runner(item);
    } catch {
      ok = false;
    }
    if (!ok) break; // keep order; try again later
    write(read().filter((i) => i.id !== item.id));
  }
}

/** Drafts (code, lab answers) kept on the device between visits. */
export function saveDraft(key: string, value: string) {
  try {
    localStorage.setItem(`ct-draft:${key}`, value);
  } catch {
    // Storage full or blocked: drafts are a convenience only.
  }
}

export function loadDraft(key: string) {
  try {
    return localStorage.getItem(`ct-draft:${key}`);
  } catch {
    return null;
  }
}

export function clearDraft(key: string) {
  try {
    localStorage.removeItem(`ct-draft:${key}`);
  } catch {
    // ignore
  }
}
