import NetInfo from '@react-native-community/netinfo';
import { create } from 'zustand';
import { OfflineSyncItem } from '@/types';
import { enqueueOfflineOperation, listOfflineQueue, updateOfflineQueueStatus } from '@/database/sqlite';
import { mobileApi, ApiClientError } from '@/services/api/client';
import { useSettingsStore } from '@/stores/useSettingsStore';

interface SyncStoreState {
  queue: OfflineSyncItem[];
  isSyncing: boolean;
  lastSyncedAt: string | null;
  refreshQueue: () => Promise<void>;
  enqueueAppointmentDraft: (payload: { doctorId: string; hospitalId?: string; date: string; timeSlot: string; symptoms?: string }) => Promise<OfflineSyncItem>;
  enqueueVitalsLog: (payload: Record<string, unknown>) => Promise<OfflineSyncItem>;
  enqueueRuralRequest: (payload: { citizenName: string; contactMethod: string; category: string; symptomsSummary: string; villageName?: string; preferredLanguage?: string }) => Promise<OfflineSyncItem>;
  enqueueAshaVisit: (payload: { citizenFirstName: string; visitCategory: string; villageName?: string; notes?: string }) => Promise<OfflineSyncItem>;
  processSyncQueue: () => Promise<{ synced: number; conflicts: number; failed: number }>;
}

function makeUuid(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export const useSyncStore = create<SyncStoreState>((set, get) => ({
  queue: [],
  isSyncing: false,
  lastSyncedAt: null,

  refreshQueue: async () => {
    const items = await listOfflineQueue();
    set({ queue: items });
  },

  enqueueAppointmentDraft: async (payload) => {
    const item: OfflineSyncItem = {
      id: makeUuid(),
      idempotencyKey: `appt-draft-${payload.doctorId}-${payload.date}-${payload.timeSlot}-${Date.now()}`,
      method: 'POST',
      endpoint: '/v1/appointments',
      payloadJson: JSON.stringify({ ...payload, type: 'OPD' }),
      category: 'APPOINTMENT_REQUEST',
      status: 'PENDING',
      attempts: 0,
      lastError: null,
      createdAt: new Date().toISOString(),
    };
    await enqueueOfflineOperation(item);
    await get().refreshQueue();
    return item;
  },

  enqueueVitalsLog: async (payload) => {
    const item: OfflineSyncItem = {
      id: makeUuid(),
      idempotencyKey: `vitals-${Date.now()}`,
      method: 'POST',
      endpoint: '/v1/records/phr',
      payloadJson: JSON.stringify({
        recordType: 'VITAL_SIGN_LOG',
        title: 'Offline Vital Signs Entry',
        summary: JSON.stringify(payload),
      }),
      category: 'VITALS_LOG',
      status: 'PENDING',
      attempts: 0,
      lastError: null,
      createdAt: new Date().toISOString(),
    };
    await enqueueOfflineOperation(item);
    await get().refreshQueue();
    return item;
  },

  enqueueRuralRequest: async (payload) => {
    const id = makeUuid();
    const item: OfflineSyncItem = {
      id,
      idempotencyKey: `off-rur-${id}`,
      method: 'POST',
      endpoint: '/v1/rural/requests',
      payloadJson: JSON.stringify({ ...payload, offlineClientRequestId: `off-rur-${id}` }),
      category: 'RURAL_REQUEST',
      status: 'PENDING',
      attempts: 0,
      lastError: null,
      createdAt: new Date().toISOString(),
    };
    await enqueueOfflineOperation(item);
    await get().refreshQueue();
    return item;
  },

  enqueueAshaVisit: async (payload) => {
    const id = makeUuid();
    const item: OfflineSyncItem = {
      id,
      idempotencyKey: `off-asha-${id}`,
      method: 'POST',
      endpoint: '/v1/rural/asha/visits',
      payloadJson: JSON.stringify({ ...payload, offlineClientVisitId: `off-asha-${id}` }),
      category: 'HOUSEHOLD_VISIT',
      status: 'PENDING',
      attempts: 0,
      lastError: null,
      createdAt: new Date().toISOString(),
    };
    await enqueueOfflineOperation(item);
    await get().refreshQueue();
    return item;
  },

  processSyncQueue: async () => {
    const { manualOffline, networkConnected } = useSettingsStore.getState();
    if (manualOffline || !networkConnected || get().isSyncing) {
      return { synced: 0, conflicts: 0, failed: 0 };
    }

    set({ isSyncing: true });
    let synced = 0;
    let conflicts = 0;
    let failed = 0;

    try {
      const items = await listOfflineQueue();
      for (const item of items) {
        if (item.status === 'SYNCED' || item.status === 'CONFLICT') continue;
        try {
          const payload = { ...JSON.parse(item.payloadJson), idempotencyKey: item.idempotencyKey };
          if (item.method === 'POST') await mobileApi.post(item.endpoint, payload);
          else if (item.method === 'PATCH') await mobileApi.patch(item.endpoint, payload);
          else await mobileApi.put(item.endpoint, payload);
          await updateOfflineQueueStatus(item.id, 'SYNCED', item.attempts + 1, null);
          synced++;
        } catch (err: any) {
          const status = err instanceof ApiClientError ? err.status : 0;
          if (status === 409) {
            await updateOfflineQueueStatus(item.id, 'CONFLICT', item.attempts + 1, err.message);
            conflicts++;
          } else {
            await updateOfflineQueueStatus(item.id, 'FAILED', item.attempts + 1, err?.message || 'Retry pending');
            failed++;
          }
        }
      }
      await get().refreshQueue();
      set({ lastSyncedAt: new Date().toISOString() });
      return { synced, conflicts, failed };
    } finally {
      set({ isSyncing: false });
    }
  },
}));

export function attachConnectivityListener(): () => void {
  const unsub = NetInfo.addEventListener((state) => {
    const connected = Boolean(state.isConnected && state.isInternetReachable !== false);
    useSettingsStore.getState().setNetworkConnected(connected);
    if (connected) {
      useSyncStore.getState().processSyncQueue().catch(() => {});
    }
  });
  return unsub;
}
