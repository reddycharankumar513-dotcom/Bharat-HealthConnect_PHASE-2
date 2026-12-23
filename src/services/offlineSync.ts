// Browser IndexedDB Offline Queue & Synchronization Engine for Rural Citizens & ASHA/ANM Workers

const DB_NAME = 'bhc_offline_v1';
const DB_VERSION = 1;
const STORE_QUEUE = 'offline_sync_queue';

export interface OfflineQueuedRecord {
  clientId: string;
  kind: 'RURAL_REQUEST' | 'HOUSEHOLD_VISIT';
  createdAt: string;
  status: 'PENDING_SYNC' | 'SYNCED' | 'FAILED';
  serverRef?: string;
  lastError?: string;
  payload: Record<string, any>;
}

function openOfflineDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable in this environment.'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_QUEUE)) {
        db.createObjectStore(STORE_QUEUE, { keyPath: 'clientId' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('Failed opening IndexedDB store.'));
  });
}

export async function listOfflineQueue(): Promise<OfflineQueuedRecord[]> {
  try {
    const db = await openOfflineDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_QUEUE, 'readonly');
      const store = tx.objectStore(STORE_QUEUE);
      const getAll = store.getAll();
      getAll.onsuccess = () => {
        const list = (getAll.result || []) as OfflineQueuedRecord[];
        list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        resolve(list);
      };
      getAll.onerror = () => reject(getAll.error);
    });
  } catch {
    const raw = localStorage.getItem('bhc_offline_fallback_queue');
    return raw ? JSON.parse(raw) : [];
  }
}

export async function enqueueOfflineRecord(
  kind: OfflineQueuedRecord['kind'],
  payload: Record<string, any>
): Promise<OfflineQueuedRecord> {
  const item: OfflineQueuedRecord = {
    clientId: `OFF-${kind.slice(0, 3)}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    kind,
    createdAt: new Date().toISOString(),
    status: 'PENDING_SYNC',
    payload,
  };

  try {
    const db = await openOfflineDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_QUEUE, 'readwrite');
      tx.objectStore(STORE_QUEUE).put(item);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    const list = await listOfflineQueue();
    localStorage.setItem('bhc_offline_fallback_queue', JSON.stringify([item, ...list].slice(0, 100)));
  }
  return item;
}

export async function updateOfflineRecordStatus(
  clientId: string,
  patch: Partial<OfflineQueuedRecord>
): Promise<void> {
  const list = await listOfflineQueue();
  const target = list.find((x) => x.clientId === clientId);
  if (!target) return;
  const updated = { ...target, ...patch };
  try {
    const db = await openOfflineDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_QUEUE, 'readwrite');
      tx.objectStore(STORE_QUEUE).put(updated);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    const next = list.map((x) => (x.clientId === clientId ? updated : x));
    localStorage.setItem('bhc_offline_fallback_queue', JSON.stringify(next));
  }
}

export async function syncPendingOfflineQueue(
  syncFn: (pendingItems: OfflineQueuedRecord[]) => Promise<{
    success: boolean;
    results?: Array<{ clientId: string; status: string; serverRef?: string }>;
    message?: string;
  }>
): Promise<{ synced: number; pendingRemaining: number; error?: string }> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    const all = await listOfflineQueue();
    return {
      synced: 0,
      pendingRemaining: all.filter((x) => x.status !== 'SYNCED').length,
      error: 'Device is offline; records remain queued locally (PHC not yet notified).',
    };
  }

  const all = await listOfflineQueue();
  const pending = all.filter((x) => x.status !== 'SYNCED');
  if (pending.length === 0) {
    return { synced: 0, pendingRemaining: 0 };
  }

  const res = await syncFn(pending);
  if (!res.success || !Array.isArray(res.results)) {
    return {
      synced: 0,
      pendingRemaining: pending.length,
      error: res.message || 'Synchronization postponed due to server error.',
    };
  }

  let synced = 0;
  for (const r of res.results) {
    if (r.status === 'SYNCED' || r.status === 'DEDUPLICATED') {
      await updateOfflineRecordStatus(r.clientId, {
        status: 'SYNCED',
        serverRef: r.serverRef,
        lastError: undefined,
      });
      synced += 1;
    }
  }
  const after = await listOfflineQueue();
  return {
    synced,
    pendingRemaining: after.filter((x) => x.status !== 'SYNCED').length,
  };
}
