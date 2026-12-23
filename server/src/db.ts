import crypto from 'crypto';
import { AsyncLocalStorage } from 'node:async_hooks';
import type { Firestore, Transaction } from 'firebase-admin/firestore';
import { FIRESTORE_SCHEMA_META, FirestoreModelMeta } from './firestoreSchemaMeta.js';
import { getFirestoreDb, isFirebaseAdminConfigured } from './services/firebaseAdmin.js';

interface RequestCacheStore {
  collections: Map<string, Record<string, any>[]>;
  inFlight: Map<string, Promise<Record<string, any>[]>>;
  docs: Map<string, Map<string, Record<string, any> | null>>;
  docInFlight: Map<string, Promise<Record<string, any> | null>>;
  queryInFlight: Map<string, Promise<Record<string, any>[]>>;
  firestoreReads: number;
  firestoreWrites: number;
  cacheHits: number;
  queriesExecuted: number;
}

const globalDbMetrics = {
  firestoreReads: 0,
  firestoreWrites: 0,
  cacheHits: 0,
  queriesExecuted: 0,
};

function recordRead(count = 1): void {
  globalDbMetrics.firestoreReads += count;
  globalDbMetrics.queriesExecuted += 1;
  const store = requestCacheAls.getStore();
  if (store) {
    store.firestoreReads += count;
    store.queriesExecuted += 1;
  }
}

function recordWrite(count = 1): void {
  globalDbMetrics.firestoreWrites += count;
  const store = requestCacheAls.getStore();
  if (store) store.firestoreWrites += count;
}

function recordCacheHit(): void {
  globalDbMetrics.cacheHits += 1;
  const store = requestCacheAls.getStore();
  if (store) store.cacheHits += 1;
}

export function getDbRequestMetrics() {
  const store = requestCacheAls.getStore();
  return store
    ? {
        firestoreReads: store.firestoreReads,
        firestoreWrites: store.firestoreWrites,
        cacheHits: store.cacheHits,
        queriesExecuted: store.queriesExecuted,
      }
    : { firestoreReads: 0, firestoreWrites: 0, cacheHits: 0, queriesExecuted: 0 };
}

export function getGlobalDbMetrics() {
  return { ...globalDbMetrics };
}

const requestCacheAls = new AsyncLocalStorage<RequestCacheStore>();

// Short 30s cache strictly for non-sensitive static catalogs in warm runtimes (invalidated on any write)
const STATIC_CATALOG_COLLECTIONS = new Set([
  'hospitals',
  'hospitalBranches',
  'departments',
  'hospitalServices',
  'medicalCategories',
  'doctors',
  'doctorProfiles',
  'diagnosticLaboratories',
  'diagnosticTests',
  'pharmacies',
  'medicines',
  'suppliers',
  'aiAgents',
  'aiModelConfigurations',
  'aiKnowledgeSources',
  'featureFlags',
  'dashboardSummaries',
  'states',
  'districts',
  'mandals',
  'villages',
  'healthcareFacilities',
  'primaryHealthCentres',
  'communityHealthCentres',
  'feedbackTemplates',
  'nationalMetrics',
  'stateMetrics',
  'districtMetrics',
  'mandalMetrics',
  'facilityMetrics',
  'moduleHealthStatus',
]);
const catalogTtlCache = new Map<string, { expiresAt: number; docs: Record<string, any>[] }>();

export class FirestoreQuotaError extends Error {
  statusCode = 503;
  code = 'DATABASE_QUOTA_EXCEEDED';
  retryable = true;
  retryAfterSeconds = 60;

  constructor(message = 'Healthcare database service is temporarily unavailable because Cloud Firestore daily quota is exhausted. Please retry safely after quota recovery.') {
    super(message);
    this.name = 'FirestoreQuotaError';
  }
}

export function isFirestoreQuotaError(err: any): boolean {
  if (!err) return false;
  if (
    err instanceof FirestoreQuotaError ||
    err?.code === 'DATABASE_QUOTA_EXCEEDED' ||
    err?.code === 'FIRESTORE_QUOTA_EXCEEDED'
  ) {
    return true;
  }
  const code = err?.code;
  const httpStatus = err?.httpStatusCode ?? err?.status ?? err?.statusCode;
  const msg = String(err?.message || err?.details || '');
  return (
    code === 8 ||
    code === 'RESOURCE_EXHAUSTED' ||
    httpStatus === 429 ||
    /Quota exceeded|RESOURCE_EXHAUSTED|quota limit/i.test(msg)
  );
}

function isTransientFirestoreError(err: any): boolean {
  if (!err || isFirestoreQuotaError(err)) return false;
  const code = err?.code;
  const msg = String(err?.message || '');
  return (
    code === 14 || // UNAVAILABLE
    code === 4 || // DEADLINE_EXCEEDED
    code === 10 || // ABORTED
    code === 13 || // INTERNAL
    code === 'UNAVAILABLE' ||
    code === 'DEADLINE_EXCEEDED' ||
    /UNAVAILABLE|DEADLINE_EXCEEDED|ECONNRESET|ETIMEDOUT|socket hang up/i.test(msg)
  );
}

async function withFirestoreBackoff<T>(fn: () => Promise<T>, maxRetries = 2): Promise<T> {
  let attempt = 0;
  while (true) {
    try {
      return await fn();
    } catch (err) {
      if (isFirestoreQuotaError(err)) {
        throw err instanceof FirestoreQuotaError ? err : new FirestoreQuotaError();
      }
      if (!isTransientFirestoreError(err) || attempt >= maxRetries) {
        throw err;
      }
      const delayMs = 100 * Math.pow(2, attempt);
      await new Promise((resolve) => setTimeout(resolve, delayMs));
      attempt++;
    }
  }
}

export function runWithRequestCache<T>(fn: () => T): T {
  return requestCacheAls.run(
    {
      collections: new Map(),
      inFlight: new Map(),
      docs: new Map(),
      docInFlight: new Map(),
      queryInFlight: new Map(),
      firestoreReads: 0,
      firestoreWrites: 0,
      cacheHits: 0,
      queriesExecuted: 0,
    },
    fn
  );
}

export function buildCentralErrorResponse(
  err: any,
  fallbackMessage = 'Internal server error occurred.',
  defaultStatus = 500
): { status: number; retryAfter?: number; body: Record<string, any> } {
  if (isFirestoreQuotaError(err)) {
    const retryAfter = Number(err?.retryAfterSeconds || 60);
    return {
      status: 503,
      retryAfter,
      body: {
        success: false,
        code: 'DATABASE_QUOTA_EXCEEDED',
        retryable: true,
        retryAfterSeconds: retryAfter,
        message:
          'Healthcare database service is temporarily unavailable because Cloud Firestore daily quota is exhausted. Please retry safely after quota recovery.',
      },
    };
  }

  const msg = String(err?.message || '');
  const code = String(err?.code || '');

  if (msg.startsWith('FIREBASE_NOT_CONFIGURED')) {
    return {
      status: 503,
      body: {
        success: false,
        code: 'SERVICE_MISCONFIGURED',
        message: 'Firebase database environment variables are missing on the server deployment.',
      },
    };
  }

  if (code.startsWith('auth/')) {
    return {
      status: 401,
      body: {
        success: false,
        code: 'FIREBASE_AUTH_ERROR',
        message: 'Firebase authentication verification failed. Please sign in again.',
      },
    };
  }

  if (
    err?.name === 'JsonWebTokenError' ||
    err?.name === 'TokenExpiredError' ||
    err?.name === 'NotBeforeError'
  ) {
    return {
      status: 401,
      body: {
        success: false,
        code: 'INVALID_TOKEN',
        message: 'Authentication session token is invalid or expired. Please sign in again.',
      },
    };
  }

  if (
    err?.name === 'AbortError' ||
    code === 'ETIMEDOUT' ||
    code === 'ECONNABORTED' ||
    code === 'DEADLINE_EXCEEDED' ||
    /timeout|DEADLINE_EXCEEDED/i.test(msg)
  ) {
    return {
      status: 504,
      body: {
        success: false,
        code: 'UPSTREAM_TIMEOUT',
        retryable: true,
        message: 'Upstream healthcare service timed out. Please retry shortly.',
      },
    };
  }

  if (err?.name === 'ZodError') {
    return {
      status: 400,
      body: {
        success: false,
        code: 'VALIDATION_ERROR',
        message: 'Request validation failed.',
        issues: err.issues,
      },
    };
  }

  const status = Number(err?.status || err?.statusCode || defaultStatus);
  const safeMessage =
    process.env.NODE_ENV === 'production' && status >= 500
      ? fallbackMessage
      : msg || fallbackMessage;

  return {
    status,
    body: {
      success: false,
      ...(code ? { code } : {}),
      message: safeMessage,
    },
  };
}

export function sendRouteError(res: any, err: any, fallbackMessage: string, defaultStatus = 500): void {
  const { status, retryAfter, body } = buildCentralErrorResponse(err, fallbackMessage, defaultStatus);
  if (retryAfter && typeof res.setHeader === 'function') {
    res.setHeader('Retry-After', String(retryAfter));
  }
  res.status(status).json(body);
}

function invalidateCollectionCache(colName: string): void {
  catalogTtlCache.delete(colName);
  const store = requestCacheAls.getStore();
  if (store) {
    store.collections.delete(colName);
    store.inFlight.delete(colName);
    store.docs.delete(colName);
    for (const k of Array.from(store.docInFlight.keys())) {
      if (k.startsWith(`${colName}:`)) store.docInFlight.delete(k);
    }
    for (const k of Array.from(store.queryInFlight.keys())) {
      if (k.startsWith(`${colName}:`)) store.queryInFlight.delete(k);
    }
  }
}

/**
 * Pure Cloud Firestore Data Repository & Transaction Engine (Zero SQL / Zero Prisma / Zero DATABASE_URL).
 *
 * Operates directly on Google Cloud Firestore collections (`firebase-admin/firestore`) and Firebase Emulator Suite
 * when configured (`FIREBASE_PROJECT_ID` + `FIREBASE_CLIENT_EMAIL` + `FIREBASE_PRIVATE_KEY` or `FIRESTORE_EMULATOR_HOST`).
 * When Firebase credentials are absent in non-Vercel local dev/tests, runs an exact Firestore-semantics
 * in-memory store so offline automated suites pass without external network credentials.
 */

const memoryStore = new Map<string, Map<string, Record<string, any>>>();
let memoryTxChain: Promise<any> = Promise.resolve();

function withMemoryTxLock<T>(fn: () => Promise<T>): Promise<T> {
  const next = memoryTxChain.then(fn, fn);
  memoryTxChain = next.catch(() => {});
  return next;
}

function getMemoryCollection(colName: string): Map<string, Record<string, any>> {
  let col = memoryStore.get(colName);
  if (!col) {
    col = new Map<string, Record<string, any>>();
    memoryStore.set(colName, col);
  }
  return col;
}

function fromFirestoreValue(val: any): any {
  if (val == null) return val;
  if (typeof val?.toDate === 'function') return val.toDate();
  if (Array.isArray(val)) return val.map(fromFirestoreValue);
  if (typeof val === 'object' && !(val instanceof Date)) {
    const out: Record<string, any> = {};
    for (const [k, v] of Object.entries(val)) {
      out[k] = fromFirestoreValue(v);
    }
    return out;
  }
  return val;
}

function toFirestorePayload(doc: Record<string, any>): Record<string, any> {
  const out: Record<string, any> = {};
  for (const [k, v] of Object.entries(doc)) {
    if (v === undefined) continue;
    out[k] = v;
  }
  return out;
}

function cloneRecord(rec: Record<string, any>): Record<string, any> {
  if (!rec) return rec;
  const out: Record<string, any> = {};
  for (const [k, v] of Object.entries(rec)) {
    if (v instanceof Date) out[k] = new Date(v.getTime());
    else if (Array.isArray(v)) out[k] = v.map((x) => (x && typeof x === 'object' ? cloneRecord(x) : x));
    else if (v && typeof v === 'object') out[k] = cloneRecord(v);
    else out[k] = v;
  }
  return out;
}

function assertVercelFirebaseConfigured(): void {
  if ((process.env.VERCEL === '1' || process.env.NODE_ENV === 'production') && !isFirebaseAdminConfigured()) {
    throw new Error(
      'FIREBASE_NOT_CONFIGURED: Firebase Firestore is not configured on this production deployment. Add FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, and FIREBASE_PRIVATE_KEY (or FIRESTORE_EMULATOR_HOST locally).'
    );
  }
}

interface TxOverlayState {
  fsTx?: Transaction;
  stagedCollections: Map<string, Map<string, Record<string, any>>>;
  loadedCollections: Set<string>;
  singleDocs: Map<string, Map<string, Record<string, any> | null>>;
  dirtyDocs: Map<string, Map<string, Record<string, any> | null>>; // colName -> (docId -> data | null for delete)
}

async function fetchTxSingleDocById(
  meta: FirestoreModelMeta,
  docId: string,
  txState: TxOverlayState
): Promise<Record<string, any> | null> {
  const dirty = txState.dirtyDocs.get(meta.collection);
  if (dirty?.has(docId)) {
    const d = dirty.get(docId);
    return d ? cloneRecord(d) : null;
  }
  const staged = txState.stagedCollections.get(meta.collection);
  if (staged) {
    const hit = staged.get(docId);
    return hit ? cloneRecord(hit) : null;
  }
  const singleCol = txState.singleDocs.get(meta.collection);
  if (singleCol?.has(docId)) {
    const hit = singleCol.get(docId);
    return hit ? cloneRecord(hit) : null;
  }
  const fsDb = getFirestoreDb();
  let found: Record<string, any> | null = null;
  if (fsDb && txState.fsTx) {
    const snap = await withFirestoreBackoff(() =>
      txState.fsTx!.get(fsDb.collection(meta.collection).doc(docId))
    );
    recordRead(1);
    found = snap.exists ? fromFirestoreValue({ id: snap.id, ...snap.data() }) : null;
  } else {
    const mem = getMemoryCollection(meta.collection).get(docId);
    found = mem ? cloneRecord(mem) : null;
  }
  let sMap = txState.singleDocs.get(meta.collection);
  if (!sMap) {
    sMap = new Map();
    txState.singleDocs.set(meta.collection, sMap);
  }
  sMap.set(docId, found ? cloneRecord(found) : null);
  return found ? cloneRecord(found) : null;
}

async function loadAllCollectionDocs(
  meta: FirestoreModelMeta,
  txState?: TxOverlayState
): Promise<Record<string, any>[]> {
  assertVercelFirebaseConfigured();
  const fsDb: Firestore | null = getFirestoreDb();

  if (txState) {
    if (!txState.loadedCollections.has(meta.collection)) {
      const colMap = new Map<string, Record<string, any>>();
      if (fsDb && txState.fsTx) {
        const snap = await withFirestoreBackoff(() => txState.fsTx!.get(fsDb.collection(meta.collection)));
        recordRead(Math.max(1, snap.docs.length));
        for (const d of snap.docs) {
          colMap.set(d.id, fromFirestoreValue({ id: d.id, ...d.data() }));
        }
      } else {
        const memCol = getMemoryCollection(meta.collection);
        for (const [id, data] of memCol.entries()) {
          colMap.set(id, cloneRecord(data));
        }
      }
      // Overlay any prior single-doc dirty writes in this tx
      const priorDirty = txState.dirtyDocs.get(meta.collection);
      if (priorDirty) {
        for (const [dId, dVal] of priorDirty.entries()) {
          if (dVal === null) colMap.delete(dId);
          else colMap.set(dId, cloneRecord(dVal));
        }
      }
      txState.stagedCollections.set(meta.collection, colMap);
      txState.loadedCollections.add(meta.collection);
    }
    const staged = txState.stagedCollections.get(meta.collection)!;
    return Array.from(staged.values()).map(cloneRecord);
  }

  if (fsDb) {
    const reqStore = requestCacheAls.getStore();
    if (reqStore) {
      const cached = reqStore.collections.get(meta.collection);
      if (cached) {
        recordCacheHit();
        return cached;
      }
      let pending = reqStore.inFlight.get(meta.collection);
      if (!pending) {
        pending = (async () => {
          if (STATIC_CATALOG_COLLECTIONS.has(meta.collection)) {
            const ttlEntry = catalogTtlCache.get(meta.collection);
            if (ttlEntry && ttlEntry.expiresAt > Date.now()) {
              recordCacheHit();
              reqStore.collections.set(meta.collection, ttlEntry.docs);
              return ttlEntry.docs;
            }
          }
          const snap = await withFirestoreBackoff(() => fsDb.collection(meta.collection).get());
          recordRead(Math.max(1, snap.docs.length));
          const docs = snap.docs.map((d) => fromFirestoreValue({ id: d.id, ...d.data() }));
          reqStore.collections.set(meta.collection, docs);
          if (STATIC_CATALOG_COLLECTIONS.has(meta.collection)) {
            catalogTtlCache.set(meta.collection, { expiresAt: Date.now() + 30_000, docs });
          }
          return docs;
        })();
        reqStore.inFlight.set(meta.collection, pending);
      }
      try {
        return await pending;
      } finally {
        reqStore.inFlight.delete(meta.collection);
      }
    }

    if (STATIC_CATALOG_COLLECTIONS.has(meta.collection)) {
      const ttlEntry = catalogTtlCache.get(meta.collection);
      if (ttlEntry && ttlEntry.expiresAt > Date.now()) {
        recordCacheHit();
        return ttlEntry.docs;
      }
    }
    const snap = await withFirestoreBackoff(() => fsDb.collection(meta.collection).get());
    recordRead(Math.max(1, snap.docs.length));
    const docs = snap.docs.map((d) => fromFirestoreValue({ id: d.id, ...d.data() }));
    if (STATIC_CATALOG_COLLECTIONS.has(meta.collection)) {
      catalogTtlCache.set(meta.collection, { expiresAt: Date.now() + 30_000, docs });
    }
    return docs;
  }

  return Array.from(getMemoryCollection(meta.collection).values()).map(cloneRecord);
}

async function writeDoc(
  meta: FirestoreModelMeta,
  docId: string,
  data: Record<string, any>,
  txState?: TxOverlayState
): Promise<void> {
  assertVercelFirebaseConfigured();
  const payload = toFirestorePayload({ ...data, id: docId });

  if (txState) {
    if (txState.loadedCollections.has(meta.collection)) {
      txState.stagedCollections.get(meta.collection)!.set(docId, cloneRecord(payload));
    }
    let sMap = txState.singleDocs.get(meta.collection);
    if (!sMap) {
      sMap = new Map();
      txState.singleDocs.set(meta.collection, sMap);
    }
    sMap.set(docId, cloneRecord(payload));
    if (!txState.dirtyDocs.has(meta.collection)) txState.dirtyDocs.set(meta.collection, new Map());
    txState.dirtyDocs.get(meta.collection)!.set(docId, cloneRecord(payload));
    return;
  }

  const fsDb = getFirestoreDb();
  if (fsDb) {
    await withFirestoreBackoff(() => fsDb.collection(meta.collection).doc(docId).set(payload));
    recordWrite(1);
    invalidateCollectionCache(meta.collection);
    return;
  }

  getMemoryCollection(meta.collection).set(docId, cloneRecord(payload));
}

async function deleteDoc(
  meta: FirestoreModelMeta,
  docId: string,
  txState?: TxOverlayState
): Promise<void> {
  assertVercelFirebaseConfigured();

  if (txState) {
    if (!txState.loadedCollections.has(meta.collection)) {
      await loadAllCollectionDocs(meta, txState);
    }
    txState.stagedCollections.get(meta.collection)!.delete(docId);
    if (!txState.dirtyDocs.has(meta.collection)) txState.dirtyDocs.set(meta.collection, new Map());
    txState.dirtyDocs.get(meta.collection)!.set(docId, null);
    return;
  }

  const fsDb = getFirestoreDb();
  if (fsDb) {
    await withFirestoreBackoff(() => fsDb.collection(meta.collection).doc(docId).delete());
    recordWrite(1);
    invalidateCollectionCache(meta.collection);
    return;
  }

  getMemoryCollection(meta.collection).delete(docId);
}

function compareValues(a: any, b: any): number {
  const va = a instanceof Date ? a.getTime() : a;
  const vb = b instanceof Date ? b.getTime() : b;
  if (va === vb) return 0;
  if (va == null) return -1;
  if (vb == null) return 1;
  if (typeof va === 'number' && typeof vb === 'number') return va - vb;
  return String(va).localeCompare(String(vb));
}

function matchesScalarCondition(docVal: any, cond: any): boolean {
  if (cond === undefined) return true;
  if (cond === null || typeof cond !== 'object' || cond instanceof Date) {
    return compareValues(docVal, cond) === 0;
  }

  if ('equals' in cond && compareValues(docVal, cond.equals) !== 0) return false;
  if ('not' in cond) {
    if (cond.not === null && docVal === null) return false;
    if (cond.not !== null && compareValues(docVal, cond.not) === 0) return false;
  }
  if ('in' in cond) {
    const arr = Array.isArray(cond.in) ? cond.in : [];
    if (!arr.some((x: any) => compareValues(docVal, x) === 0)) return false;
  }
  if ('notIn' in cond) {
    const arr = Array.isArray(cond.notIn) ? cond.notIn : [];
    if (arr.some((x: any) => compareValues(docVal, x) === 0)) return false;
  }
  if ('contains' in cond) {
    if (docVal == null || !String(docVal).toLowerCase().includes(String(cond.contains).toLowerCase())) return false;
  }
  if ('startsWith' in cond) {
    if (docVal == null || !String(docVal).toLowerCase().startsWith(String(cond.startsWith).toLowerCase())) return false;
  }
  if ('endsWith' in cond) {
    if (docVal == null || !String(docVal).toLowerCase().endsWith(String(cond.endsWith).toLowerCase())) return false;
  }
  if ('gt' in cond && (docVal == null || compareValues(docVal, cond.gt) <= 0)) return false;
  if ('gte' in cond && (docVal == null || compareValues(docVal, cond.gte) < 0)) return false;
  if ('lt' in cond && (docVal == null || compareValues(docVal, cond.lt) >= 0)) return false;
  if ('lte' in cond && (docVal == null || compareValues(docVal, cond.lte) > 0)) return false;

  return true;
}

async function matchesWhere(
  modelKey: string,
  doc: Record<string, any>,
  where: any,
  txState?: TxOverlayState
): Promise<boolean> {
  if (!where || typeof where !== 'object') return true;
  const meta = FIRESTORE_SCHEMA_META[modelKey];
  if (!meta) return true;

  for (const [key, val] of Object.entries(where)) {
    if (val === undefined) continue;

    if (key === 'OR') {
      const clauses = Array.isArray(val) ? val : [];
      let anyMatch = false;
      for (const c of clauses) {
        if (await matchesWhere(modelKey, doc, c, txState)) {
          anyMatch = true;
          break;
        }
      }
      if (!anyMatch) return false;
      continue;
    }

    if (key === 'AND') {
      const clauses = Array.isArray(val) ? val : [val];
      for (const c of clauses) {
        if (!(await matchesWhere(modelKey, doc, c, txState))) return false;
      }
      continue;
    }

    if (key === 'NOT') {
      const clauses = Array.isArray(val) ? val : [val];
      for (const c of clauses) {
        if (await matchesWhere(modelKey, doc, c, txState)) return false;
      }
      continue;
    }

    // Check compound unique filter (e.g. doctorId_date_timeSlot: { doctorId, date, timeSlot })
    const compoundMatch = meta.compoundUniques.find((cols) => cols.join('_') === key);
    if (compoundMatch && val && typeof val === 'object') {
      for (const col of compoundMatch) {
        if (!matchesScalarCondition(doc[col], (val as any)[col])) return false;
      }
      continue;
    }

    // Check relational filter (belongsTo)
    if (meta.belongsTo[key] && val && typeof val === 'object') {
      const rel = meta.belongsTo[key];
      const fkVal = doc[rel.fkField];
      if (fkVal == null) return false;
      const targetMeta = FIRESTORE_SCHEMA_META[rel.targetModel];
      const targetDocs = await loadAllCollectionDocs(targetMeta, txState);
      const parent = targetDocs.find((d) => d[rel.targetKey] === fkVal);
      if (!parent) return false;
      if (!(await matchesWhere(rel.targetModel, parent, val, txState))) return false;
      continue;
    }

    // Check inverse relation filter (some / every / none)
    if (meta.hasMany[key] && val && typeof val === 'object') {
      const rel = meta.hasMany[key];
      const childMeta = FIRESTORE_SCHEMA_META[rel.targetModel];
      const childDocs = await loadAllCollectionDocs(childMeta, txState);
      const children = childDocs.filter((c) => c[rel.fkField] === doc[rel.targetKey]);
      if ('some' in val) {
        let ok = false;
        for (const ch of children) {
          if (await matchesWhere(rel.targetModel, ch, (val as any).some, txState)) {
            ok = true;
            break;
          }
        }
        if (!ok) return false;
      }
      continue;
    }

    if (!matchesScalarCondition(doc[key], val)) return false;
  }

  return true;
}

async function hydrateDoc(
  modelKey: string,
  doc: Record<string, any> | null,
  include?: Record<string, any>,
  select?: Record<string, any>,
  txState?: TxOverlayState
): Promise<any> {
  if (!doc) return null;
  const meta = FIRESTORE_SCHEMA_META[modelKey];
  if (!meta) return doc;

  let result: Record<string, any> = cloneRecord(doc);

  // If `select` is provided, extract scalar fields and handle relation selects recursively
  if (select && typeof select === 'object') {
    const selected: Record<string, any> = {};
    const entries = Object.entries(select).filter(([, v]) => Boolean(v));
    if (!txState) {
      await Promise.all(
        entries.map(async ([k, v]) => {
          if (meta.belongsTo[k] || meta.hasMany[k]) {
            selected[k] = await hydrateRelationField(modelKey, doc, k, v, txState);
          } else {
            selected[k] = result[k];
          }
        })
      );
    } else {
      for (const [k, v] of entries) {
        if (meta.belongsTo[k] || meta.hasMany[k]) {
          selected[k] = await hydrateRelationField(modelKey, doc, k, v, txState);
        } else {
          selected[k] = result[k];
        }
      }
    }
    return selected;
  }

  if (include && typeof include === 'object') {
    const entries = Object.entries(include).filter(([, relOpt]) => Boolean(relOpt));
    if (!txState) {
      await Promise.all(
        entries.map(async ([relName, relOpt]) => {
          result[relName] = await hydrateRelationField(modelKey, doc, relName, relOpt, txState);
        })
      );
    } else {
      for (const [relName, relOpt] of entries) {
        result[relName] = await hydrateRelationField(modelKey, doc, relName, relOpt, txState);
      }
    }
  }

  return result;
}

async function queryCollectionByEqualities(
  meta: FirestoreModelMeta,
  filters: Array<[string, any]>,
  txState?: TxOverlayState,
  limitN?: number
): Promise<Record<string, any>[] | null> {
  if (txState) return null;
  const fsDb = getFirestoreDb();
  if (!fsDb) return null;
  const reqStore = requestCacheAls.getStore();
  if (reqStore?.collections.has(meta.collection)) {
    const cached = reqStore.collections.get(meta.collection)!;
    const matched = cached.filter((d) => filters.every(([k, v]) => d[k] === v));
    return limitN != null ? matched.slice(0, limitN) : matched;
  }
  if (STATIC_CATALOG_COLLECTIONS.has(meta.collection)) {
    const ttlEntry = catalogTtlCache.get(meta.collection);
    if (ttlEntry && ttlEntry.expiresAt > Date.now()) {
      const matched = ttlEntry.docs.filter((d) => filters.every(([k, v]) => d[k] === v));
      return limitN != null ? matched.slice(0, limitN) : matched;
    }
  }
  const cacheKey = `${meta.collection}:${JSON.stringify(filters)}:${limitN ?? 'all'}`;
  if (reqStore?.queryInFlight.has(cacheKey)) {
    return reqStore.queryInFlight.get(cacheKey)!;
  }
  const exec = (async () => {
    let q: any = fsDb.collection(meta.collection);
    for (const [k, v] of filters) {
      q = q.where(k, '==', v);
    }
    if (limitN != null) q = q.limit(limitN);
    const snap: any = await withFirestoreBackoff(() => q.get());
    recordRead(Math.max(1, snap.docs.length));
    const rows = snap.docs.map((d: any) => fromFirestoreValue({ id: d.id, ...d.data() }));
    if (reqStore) {
      let colDocs = reqStore.docs.get(meta.collection);
      if (!colDocs) {
        colDocs = new Map();
        reqStore.docs.set(meta.collection, colDocs);
      }
      for (const r of rows) {
        if (r?.id) colDocs.set(String(r.id), r);
      }
    }
    return rows;
  })();
  if (reqStore) {
    reqStore.queryInFlight.set(cacheKey, exec);
    try {
      return await exec;
    } finally {
      reqStore.queryInFlight.delete(cacheKey);
    }
  }
  return exec;
}

async function fetchSingleDocById(
  meta: FirestoreModelMeta,
  docId: string,
  txState?: TxOverlayState
): Promise<Record<string, any> | null> {
  if (txState) return null;
  const reqStore = requestCacheAls.getStore();
  if (reqStore?.collections.has(meta.collection)) {
    return reqStore.collections.get(meta.collection)!.find((d) => d.id === docId) || null;
  }
  if (STATIC_CATALOG_COLLECTIONS.has(meta.collection)) {
    const ttlEntry = catalogTtlCache.get(meta.collection);
    if (ttlEntry && ttlEntry.expiresAt > Date.now()) {
      return ttlEntry.docs.find((d) => d.id === docId) || null;
    }
  }
  const colCache = reqStore?.docs.get(meta.collection);
  if (colCache?.has(docId)) {
    const hit = colCache.get(docId);
    return hit ? cloneRecord(hit) : null;
  }
  const fsDb = getFirestoreDb();
  if (!fsDb) {
    const mem = getMemoryCollection(meta.collection).get(docId);
    return mem ? cloneRecord(mem) : null;
  }
  const flightKey = `${meta.collection}:${docId}`;
  if (reqStore?.docInFlight.has(flightKey)) {
    const hit = await reqStore.docInFlight.get(flightKey)!;
    return hit ? cloneRecord(hit) : null;
  }
  const exec = (async () => {
    const snap = await withFirestoreBackoff(() => fsDb.collection(meta.collection).doc(docId).get());
    recordRead(1);
    const doc = snap.exists ? fromFirestoreValue({ id: snap.id, ...snap.data() }) : null;
    if (reqStore) {
      let map = reqStore.docs.get(meta.collection);
      if (!map) {
        map = new Map();
        reqStore.docs.set(meta.collection, map);
      }
      map.set(docId, doc);
    }
    return doc;
  })();
  if (reqStore) {
    reqStore.docInFlight.set(flightKey, exec);
    try {
      const res = await exec;
      return res ? cloneRecord(res) : null;
    } finally {
      reqStore.docInFlight.delete(flightKey);
    }
  }
  return exec;
}

async function hydrateRelationField(
  modelKey: string,
  doc: Record<string, any>,
  relName: string,
  relOpt: any,
  txState?: TxOverlayState
): Promise<any> {
  const meta = FIRESTORE_SCHEMA_META[modelKey];

  if (meta.belongsTo[relName]) {
    const rel = meta.belongsTo[relName];
    const fkVal = doc[rel.fkField];
    if (fkVal == null) return null;
    const tgtMeta = FIRESTORE_SCHEMA_META[rel.targetModel];
    let parent: Record<string, any> | null = null;
    if (!txState && rel.targetKey === 'id') {
      parent = await fetchSingleDocById(tgtMeta, String(fkVal), txState);
    } else if (!txState) {
      const matched = await queryCollectionByEqualities(tgtMeta, [[rel.targetKey, fkVal]], txState, 1);
      parent = matched?.[0] ?? null;
    } else {
      const tgtDocs = await loadAllCollectionDocs(tgtMeta, txState);
      parent = tgtDocs.find((d) => d[rel.targetKey] === fkVal) || null;
    }
    const subInclude = typeof relOpt === 'object' ? relOpt.include : undefined;
    const subSelect = typeof relOpt === 'object' ? relOpt.select : undefined;
    return hydrateDoc(rel.targetModel, parent, subInclude, subSelect, txState);
  }

  if (meta.hasMany[relName]) {
    const rel = meta.hasMany[relName];
    const chMeta = FIRESTORE_SCHEMA_META[rel.targetModel];
    let chDocs: Record<string, any>[] | null = null;
    if (!txState && doc[rel.targetKey] != null) {
      chDocs = await queryCollectionByEqualities(chMeta, [[rel.fkField, doc[rel.targetKey]]], txState);
    }
    if (!chDocs) {
      const all = await loadAllCollectionDocs(chMeta, txState);
      chDocs = all.filter((d) => d[rel.fkField] === doc[rel.targetKey]);
    }

    if (typeof relOpt === 'object' && relOpt.where) {
      const kept = [];
      for (const c of chDocs) {
        if (await matchesWhere(rel.targetModel, c, relOpt.where, txState)) kept.push(c);
      }
      chDocs = kept;
    }

    if (typeof relOpt === 'object' && relOpt.orderBy) {
      chDocs = sortDocs(chDocs, relOpt.orderBy);
    }
    if (typeof relOpt === 'object' && relOpt.take != null) {
      chDocs = chDocs.slice(0, Number(relOpt.take));
    }

    const subInclude = typeof relOpt === 'object' ? relOpt.include : undefined;
    const subSelect = typeof relOpt === 'object' ? relOpt.select : undefined;

    if (!rel.isList) {
      return chDocs[0] ? hydrateDoc(rel.targetModel, chDocs[0], subInclude, subSelect, txState) : null;
    }
    return Promise.all(chDocs.map((c) => hydrateDoc(rel.targetModel, c, subInclude, subSelect, txState)));
  }

  return doc[relName];
}

function getNestedValue(obj: Record<string, any>, pathSpec: any): { field: string; dir: 'asc' | 'desc' } {
  const [k, v] = Object.entries(pathSpec)[0];
  if (typeof v === 'string') return { field: k, dir: v as 'asc' | 'desc' };
  const nested = getNestedValue(obj, v);
  return { field: `${k}.${nested.field}`, dir: nested.dir };
}

function resolvePath(obj: Record<string, any>, pathStr: string): any {
  return pathStr.split('.').reduce((acc, part) => (acc ? acc[part] : undefined), obj as any);
}

function sortDocs(docs: Record<string, any>[], orderBy: any): Record<string, any>[] {
  if (!orderBy) return docs;
  const specs = Array.isArray(orderBy) ? orderBy : [orderBy];
  return [...docs].sort((a, b) => {
    for (const s of specs) {
      const { field, dir } = getNestedValue(a, s);
      const cmp = compareValues(resolvePath(a, field), resolvePath(b, field));
      if (cmp !== 0) return dir === 'desc' ? -cmp : cmp;
    }
    return 0;
  });
}

function applyDefaults(meta: FirestoreModelMeta, rawData: Record<string, any>): Record<string, any> {
  const now = new Date();
  const doc: Record<string, any> = {};

  for (const [k, def] of Object.entries(meta.defaults)) {
    if (def === '__UUID__') doc[k] = crypto.randomUUID();
    else if (def === '__NOW__') doc[k] = now;
    else doc[k] = def;
  }

  for (const rel of Object.values(meta.belongsTo)) {
    if (doc[rel.fkField] === undefined) doc[rel.fkField] = null;
  }

  for (const [k, v] of Object.entries(rawData)) {
    if (meta.belongsTo[k] || meta.hasMany[k]) continue; // Skip relation objects from scalar payload
    doc[k] = v;
  }

  if (!doc.id) doc.id = crypto.randomUUID();
  if (!doc.createdAt) doc.createdAt = now;
  doc.updatedAt = now;
  return doc;
}

async function checkUniqueConstraints(
  meta: FirestoreModelMeta,
  candidate: Record<string, any>,
  excludeDocId: string | null,
  txState?: TxOverlayState
): Promise<void> {
  const nonIdUniques = meta.uniqueFields.filter((u) => u !== 'id');
  if (nonIdUniques.length === 0 && meta.compoundUniques.length === 0) return;

  if (!txState && getFirestoreDb()) {
    for (const uField of nonIdUniques) {
      const val = candidate[uField];
      if (val === undefined || val === null) continue;
      const hits = await queryCollectionByEqualities(meta, [[uField, val]], undefined, 2);
      if (hits?.some((d) => d.id !== excludeDocId)) {
        const err: any = new Error(`Unique constraint failed on the fields: (\`${uField}\`)`);
        err.code = 'P2002';
        throw err;
      }
    }
    for (const cols of meta.compoundUniques) {
      const hasAll = cols.every((c) => candidate[c] !== undefined && candidate[c] !== null);
      if (!hasAll) continue;
      const hits = await queryCollectionByEqualities(meta, cols.map((c) => [c, candidate[c]] as [string, any]), undefined, 2);
      if (hits?.some((d) => d.id !== excludeDocId)) {
        const err: any = new Error(`Unique constraint failed on the fields: (${cols.map((c) => `\`${c}\``).join(',')})`);
        err.code = 'P2002';
        throw err;
      }
    }
    return;
  }

  const existingDocs = await loadAllCollectionDocs(meta, txState);

  for (const uField of nonIdUniques) {
    const val = candidate[uField];
    if (val === undefined || val === null) continue;
    const conflict = existingDocs.find((d) => d.id !== excludeDocId && d[uField] === val);
    if (conflict) {
      const err: any = new Error(`Unique constraint failed on the fields: (\`${uField}\`)`);
      err.code = 'P2002';
      throw err;
    }
  }

  for (const cols of meta.compoundUniques) {
    const hasAll = cols.every((c) => candidate[c] !== undefined && candidate[c] !== null);
    if (!hasAll) continue;
    const conflict = existingDocs.find(
      (d) => d.id !== excludeDocId && cols.every((c) => d[c] === candidate[c])
    );
    if (conflict) {
      const err: any = new Error(`Unique constraint failed on the fields: (${cols.map((c) => `\`${c}\``).join(',')})`);
      err.code = 'P2002';
      throw err;
    }
  }
}

async function handleNestedWrites(
  parentModelKey: string,
  parentDoc: Record<string, any>,
  rawData: Record<string, any>,
  txState?: TxOverlayState
): Promise<void> {
  const parentMeta = FIRESTORE_SCHEMA_META[parentModelKey];
  for (const [k, v] of Object.entries(rawData)) {
    if (!v || typeof v !== 'object') continue;
    const relMeta = parentMeta.hasMany[k];
    if (!relMeta || !('create' in v)) continue;

    const childMeta = FIRESTORE_SCHEMA_META[relMeta.targetModel];
    const items = Array.isArray((v as any).create) ? (v as any).create : [(v as any).create];
    for (const item of items) {
      const childPayload = {
        ...item,
        [relMeta.fkField]: parentDoc[relMeta.targetKey],
      };
      const built = applyDefaults(childMeta, childPayload);
      await checkUniqueConstraints(childMeta, built, null, txState);
      await writeDoc(childMeta, built.id, built, txState);
      await handleNestedWrites(relMeta.targetModel, built, childPayload, txState);
    }
  }
}

function createModelDelegate(modelKey: string, txState?: TxOverlayState) {
  const meta = FIRESTORE_SCHEMA_META[modelKey];

  const delegate: any = {
    async findUnique(args: any) {
      if (!args?.where) return null;
      // Fast single-document lookup by primary ID (both non-tx and inside txState!)
      if (typeof args.where.id === 'string' && Object.keys(args.where).length === 1) {
        assertVercelFirebaseConfigured();
        const doc = txState
          ? await fetchTxSingleDocById(meta, args.where.id, txState)
          : await fetchSingleDocById(meta, args.where.id, txState);
        return doc ? hydrateDoc(modelKey, doc, args.include, args.select, txState) : null;
      }
      if (!txState && Object.keys(args.where).length === 1) {
        const [[wk, wv]] = Object.entries(args.where);
        if (wv !== null && (typeof wv === 'string' || typeof wv === 'number' || typeof wv === 'boolean')) {
          const hit = await queryCollectionByEqualities(meta, [[wk, wv]], txState, 1);
          if (hit) {
            return hit[0] ? hydrateDoc(modelKey, hit[0], args.include, args.select, txState) : null;
          }
        }
      }
      const docs = await loadAllCollectionDocs(meta, txState);
      for (const d of docs) {
        if (await matchesWhere(modelKey, d, args.where, txState)) {
          return hydrateDoc(modelKey, d, args.include, args.select, txState);
        }
      }
      return null;
    },

    async findFirst(args: any = {}) {
      if (!txState && args.where && typeof args.where === 'object') {
        const entries = Object.entries(args.where);
        if (entries.length === 1 && entries[0][0] === 'OR' && Array.isArray(entries[0][1])) {
          const orBranches = entries[0][1].filter(
            (b: any) => b && typeof b === 'object' && Object.keys(b).length === 1 && typeof Object.values(b)[0] === 'string'
          );
          if (orBranches.length === entries[0][1].length && orBranches.length > 0 && getFirestoreDb()) {
            const branchResults = await Promise.all(
              orBranches.map((b: any) => {
                const [[bk, bv]] = Object.entries(b);
                return queryCollectionByEqualities(meta, [[bk, bv]], txState, 1);
              })
            );
            const firstHit = branchResults.flat().find(Boolean);
            return firstHit ? hydrateDoc(modelKey, firstHit, args.include, args.select, txState) : null;
          }
        }
        const flatEq = entries.filter(
          ([k, v]) => k !== 'OR' && k !== 'AND' && k !== 'NOT' && !meta.belongsTo[k] && !meta.hasMany[k] && v !== null && (typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean')
        );
        if (flatEq.length === entries.length && flatEq.length > 0) {
          const hits = await queryCollectionByEqualities(meta, flatEq as [string, any][], txState, args.orderBy ? undefined : 1);
          if (hits) {
            let filtered = hits;
            if (args.orderBy) filtered = sortDocs(filtered, args.orderBy);
            if (args.skip) filtered = filtered.slice(Number(args.skip));
            return filtered[0] ? hydrateDoc(modelKey, filtered[0], args.include, args.select, txState) : null;
          }
        }
      }
      const docs = await loadAllCollectionDocs(meta, txState);
      let filtered: Record<string, any>[] = [];
      for (const d of docs) {
        if (await matchesWhere(modelKey, d, args.where, txState)) {
          filtered.push(d);
        }
      }
      if (args.orderBy) filtered = sortDocs(filtered, args.orderBy);
      if (args.skip) filtered = filtered.slice(Number(args.skip));
      if (!filtered[0]) return null;
      return hydrateDoc(modelKey, filtered[0], args.include, args.select, txState);
    },

    async findMany(args: any = {}) {
      let preFiltered: Record<string, any>[] | null = null;
      if (!txState && args.where && typeof args.where === 'object') {
        const entries = Object.entries(args.where);
        const flatEq = entries.filter(
          ([k, v]) => k !== 'OR' && k !== 'AND' && k !== 'NOT' && !meta.belongsTo[k] && !meta.hasMany[k] && v !== null && (typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean')
        );
        if (flatEq.length === entries.length && flatEq.length > 0) {
          preFiltered = await queryCollectionByEqualities(meta, flatEq as [string, any][], txState);
        }
      }
      let filtered: Record<string, any>[] = preFiltered ?? [];
      if (!preFiltered) {
        const docs = await loadAllCollectionDocs(meta, txState);
        for (const d of docs) {
          if (await matchesWhere(modelKey, d, args.where, txState)) {
            filtered.push(d);
          }
        }
      }
      if (args.orderBy) {
        const specs = Array.isArray(args.orderBy) ? args.orderBy : [args.orderBy];
        const usesNestedRelSort = specs.some((s: any) => typeof Object.values(s)[0] === 'object');
        if (usesNestedRelSort) {
          const hydratedAll = await Promise.all(
            filtered.map((d) => hydrateDoc(modelKey, d, args.include, args.select, txState))
          );
          let sorted = sortDocs(hydratedAll, args.orderBy);
          if (args.skip) sorted = sorted.slice(Number(args.skip));
          if (args.take != null) sorted = sorted.slice(0, Number(args.take));
          return sorted;
        }
        filtered = sortDocs(filtered, args.orderBy);
      }
      if (args.skip) filtered = filtered.slice(Number(args.skip));
      if (args.take != null) filtered = filtered.slice(0, Number(args.take));
      return Promise.all(filtered.map((d) => hydrateDoc(modelKey, d, args.include, args.select, txState)));
    },

    async count(args: any = {}) {
      if (!args.where && !txState) {
        assertVercelFirebaseConfigured();
        const fsDb = getFirestoreDb();
        if (fsDb) {
          const agg = await withFirestoreBackoff(() => fsDb.collection(meta.collection).count().get());
          recordRead(1);
          return agg.data().count;
        }
        return getMemoryCollection(meta.collection).size;
      }
      if (args.where && !txState && typeof args.where === 'object') {
        const fsDb = getFirestoreDb();
        if (fsDb) {
          const entries = Object.entries(args.where);
          const flatEq = entries.filter(
            ([k, v]) => k !== 'OR' && k !== 'AND' && k !== 'NOT' && !meta.belongsTo[k] && !meta.hasMany[k] && v !== null && (typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean')
          );
          if (flatEq.length === entries.length && flatEq.length > 0) {
            let q: any = fsDb.collection(meta.collection);
            for (const [k, v] of flatEq) {
              q = q.where(k, '==', v);
            }
            const agg: any = await withFirestoreBackoff(() => q.count().get());
            recordRead(1);
            return agg.data().count;
          }
        }
      }
      const docs = await loadAllCollectionDocs(meta, txState);
      if (!args.where) return docs.length;
      let cnt = 0;
      for (const d of docs) {
        if (await matchesWhere(modelKey, d, args.where, txState)) cnt++;
      }
      return cnt;
    },

    async create(args: any) {
      const doc = applyDefaults(meta, args.data || {});
      await checkUniqueConstraints(meta, doc, null, txState);
      await writeDoc(meta, doc.id, doc, txState);
      await handleNestedWrites(modelKey, doc, args.data || {}, txState);
      return hydrateDoc(modelKey, doc, args.include, args.select, txState);
    },

    async createMany(args: any) {
      const items = Array.isArray(args?.data) ? args.data : [];
      for (const item of items) {
        const doc = applyDefaults(meta, item);
        await checkUniqueConstraints(meta, doc, null, txState);
        await writeDoc(meta, doc.id, doc, txState);
      }
      return { count: items.length };
    },

    async update(args: any) {
      let existing: Record<string, any> | null = null;
      if (typeof args.where?.id === 'string' && Object.keys(args.where).length === 1) {
        existing = txState
          ? await fetchTxSingleDocById(meta, args.where.id, txState)
          : await fetchSingleDocById(meta, args.where.id, txState);
      } else {
        const docs = await loadAllCollectionDocs(meta, txState);
        for (const d of docs) {
          if (await matchesWhere(modelKey, d, args.where, txState)) {
            existing = d;
            break;
          }
        }
      }
      if (!existing) {
        const err: any = new Error(`Record to update not found in ${meta.collection}`);
        err.code = 'P2025';
        throw err;
      }

      const updated: Record<string, any> = cloneRecord(existing);
      for (const [k, v] of Object.entries(args.data || {})) {
        if (v === undefined) continue;
        if (meta.belongsTo[k] || meta.hasMany[k]) continue;
        if (v && typeof v === 'object' && !(v instanceof Date) && !Array.isArray(v)) {
          if ('increment' in v) {
            updated[k] = Number(updated[k] || 0) + Number((v as any).increment);
            continue;
          }
          if ('decrement' in v) {
            updated[k] = Number(updated[k] || 0) - Number((v as any).decrement);
            continue;
          }
          if ('set' in v) {
            updated[k] = (v as any).set;
            continue;
          }
        }
        updated[k] = v;
      }
      updated.updatedAt = new Date();

      await checkUniqueConstraints(meta, updated, existing.id, txState);
      await writeDoc(meta, existing.id, updated, txState);
      await handleNestedWrites(modelKey, updated, args.data || {}, txState);
      return hydrateDoc(modelKey, updated, args.include, args.select, txState);
    },

    async updateMany(args: any) {
      const docs = await loadAllCollectionDocs(meta, txState);
      let count = 0;
      for (const d of docs) {
        if (await matchesWhere(modelKey, d, args.where, txState)) {
          const updated: Record<string, any> = cloneRecord(d);
          for (const [k, v] of Object.entries(args.data || {})) {
            if (v === undefined) continue;
            if (v && typeof v === 'object' && !(v instanceof Date)) {
              if ('increment' in v) {
                updated[k] = Number(updated[k] || 0) + Number((v as any).increment);
                continue;
              }
              if ('decrement' in v) {
                updated[k] = Number(updated[k] || 0) - Number((v as any).decrement);
                continue;
              }
            }
            updated[k] = v;
          }
          updated.updatedAt = new Date();
          await writeDoc(meta, d.id, updated, txState);
          count++;
        }
      }
      return { count };
    },

    async upsert(args: any) {
      const existing = await delegate.findUnique({ where: args.where });
      if (existing) {
        return delegate.update({
          where: args.where,
          data: args.update || {},
          include: args.include,
          select: args.select,
        });
      }
      // Merge unique scalar keys from `where` if absent from `create`
      const seedData = { ...(args.create || {}) };
      for (const [wk, wv] of Object.entries(args.where || {})) {
        if (typeof wv === 'object' && wv !== null) {
          for (const [ck, cv] of Object.entries(wv)) {
            if (seedData[ck] === undefined) seedData[ck] = cv;
          }
        } else if (seedData[wk] === undefined) {
          seedData[wk] = wv;
        }
      }
      return delegate.create({
        data: seedData,
        include: args.include,
        select: args.select,
      });
    },

    async delete(args: any) {
      const docs = await loadAllCollectionDocs(meta, txState);
      let existing: Record<string, any> | null = null;
      for (const d of docs) {
        if (await matchesWhere(modelKey, d, args.where, txState)) {
          existing = d;
          break;
        }
      }
      if (!existing) {
        const err: any = new Error(`Record to delete not found in ${meta.collection}`);
        err.code = 'P2025';
        throw err;
      }
      await deleteDoc(meta, existing.id, txState);
      return existing;
    },

    async deleteMany(args: any = {}) {
      const docs = await loadAllCollectionDocs(meta, txState);
      let count = 0;
      for (const d of docs) {
        if (await matchesWhere(modelKey, d, args.where, txState)) {
          await deleteDoc(meta, d.id, txState);
          count++;
        }
      }
      return { count };
    },
  };

  return delegate;
}

export interface FirestoreModelDelegate {
  findUnique(args: any): Promise<any>;
  findFirst(args?: any): Promise<any>;
  findMany(args?: any): Promise<any[]>;
  count(args?: any): Promise<number>;
  create(args: any): Promise<any>;
  createMany(args: any): Promise<{ count: number }>;
  update(args: any): Promise<any>;
  updateMany(args: any): Promise<{ count: number }>;
  upsert(args: any): Promise<any>;
  delete(args: any): Promise<any>;
  deleteMany(args?: any): Promise<{ count: number }>;
}

export type FirestoreDbClient = Record<string, FirestoreModelDelegate> & {
  $connect(): Promise<void>;
  $disconnect(): Promise<void>;
  $transaction<T = any>(fnOrOps: ((tx: FirestoreDbClient) => Promise<T>) | Promise<any>[]): Promise<T>;
};

function buildClientProxy(txState?: TxOverlayState): FirestoreDbClient {
  const cache = new Map<string, any>();

  return new Proxy(
    {},
    {
      get(_target, prop: string) {
        if (prop === '$disconnect' || prop === '$connect') {
          return async () => {};
        }

        if (prop === '$transaction') {
          return async (fnOrOps: any) => {
            assertVercelFirebaseConfigured();
            const fsDb = getFirestoreDb();

            if (Array.isArray(fnOrOps)) {
              return Promise.all(fnOrOps);
            }

            if (fsDb) {
              return withFirestoreBackoff(() =>
                fsDb.runTransaction(async (fsTx) => {
                  const state: TxOverlayState = {
                    fsTx,
                    stagedCollections: new Map(),
                    loadedCollections: new Set(),
                    singleDocs: new Map(),
                    dirtyDocs: new Map(),
                  };
                  const txClient = buildClientProxy(state);
                  const result = await fnOrOps(txClient);

                  // Flush all buffered writes atomically AFTER all transaction reads completed
                  for (const [colName, docMap] of state.dirtyDocs.entries()) {
                    for (const [docId, docVal] of docMap.entries()) {
                      const ref = fsDb.collection(colName).doc(docId);
                      if (docVal === null) {
                        fsTx.delete(ref);
                      } else {
                        fsTx.set(ref, toFirestorePayload(docVal));
                      }
                    }
                    invalidateCollectionCache(colName);
                  }
                  return result;
                })
              );
            }

            // Local offline test fallback with full ACID serialization & atomic rollback on error
            return withMemoryTxLock(async () => {
              const state: TxOverlayState = {
                stagedCollections: new Map(),
                loadedCollections: new Set(),
                singleDocs: new Map(),
                dirtyDocs: new Map(),
              };
              const txClient = buildClientProxy(state);
              const result = await fnOrOps(txClient);
              for (const [colName, docMap] of state.dirtyDocs.entries()) {
                const memCol = getMemoryCollection(colName);
                for (const [docId, docVal] of docMap.entries()) {
                  if (docVal === null) memCol.delete(docId);
                  else memCol.set(docId, cloneRecord(docVal));
                }
              }
              return result;
            });
          };
        }

        if (FIRESTORE_SCHEMA_META[prop]) {
          if (!cache.has(prop)) {
            cache.set(prop, createModelDelegate(prop, txState));
          }
          return cache.get(prop);
        }

        return undefined;
      },
    }
  ) as unknown as FirestoreDbClient;
}

export interface BatchSeedResult {
  collection: string;
  modelKey: string;
  created: number;
  updated: number;
  skipped: number;
  failed: number;
  docs: Record<string, any>[];
}

export async function batchSeedCollection(
  modelKey: string,
  items: Record<string, any>[],
  options: { updateMissingFields?: boolean; batchSize?: number } = {}
): Promise<BatchSeedResult> {
  const meta = FIRESTORE_SCHEMA_META[modelKey];
  if (!meta) {
    throw new Error(`Unknown model key for batchSeedCollection: ${modelKey}`);
  }

  assertVercelFirebaseConfigured();
  const existingDocs = await loadAllCollectionDocs(meta);
  const byId = new Map<string, Record<string, any>>();
  const uniqueMaps = new Map<string, Map<string, Record<string, any>>>();
  const compoundMaps = new Map<string, Map<string, Record<string, any>>>();

  for (const uf of meta.uniqueFields) uniqueMaps.set(uf, new Map());
  for (const cu of meta.compoundUniques) compoundMaps.set(cu.join('|'), new Map());

  const indexExisting = (doc: Record<string, any>) => {
    byId.set(doc.id, doc);
    for (const uf of meta.uniqueFields) {
      if (doc[uf] !== null && doc[uf] !== undefined && doc[uf] !== '') {
        uniqueMaps.get(uf)!.set(String(doc[uf]), doc);
      }
    }
    for (const cu of meta.compoundUniques) {
      if (cu.every((f) => doc[f] !== null && doc[f] !== undefined && doc[f] !== '')) {
        const key = cu.map((f) => String(doc[f])).join('\u0001');
        compoundMaps.get(cu.join('|'))!.set(key, doc);
      }
    }
  };

  for (const doc of existingDocs) indexExisting(doc);

  let created = 0;
  let updated = 0;
  let skipped = 0;
  let failed = 0;
  const resolvedDocs: Record<string, any>[] = [];
  const toCommit: Record<string, any>[] = [];

  for (const raw of items) {
    try {
      let existing: Record<string, any> | undefined = raw.id ? byId.get(raw.id) : undefined;
      if (!existing) {
        for (const uf of meta.uniqueFields) {
          const val = raw[uf];
          if (val !== null && val !== undefined && val !== '') {
            existing = uniqueMaps.get(uf)!.get(String(val));
            if (existing) break;
          }
        }
      }
      if (!existing) {
        for (const cu of meta.compoundUniques) {
          if (cu.every((f) => raw[f] !== null && raw[f] !== undefined && raw[f] !== '')) {
            const key = cu.map((f) => String(raw[f])).join('\u0001');
            existing = compoundMaps.get(cu.join('|'))!.get(key);
            if (existing) break;
          }
        }
      }

      if (existing) {
        if (options.updateMissingFields) {
          let dirty = false;
          const next = cloneRecord(existing);
          for (const [k, v] of Object.entries(raw)) {
            if (v !== undefined && (next[k] === undefined || next[k] === null || next[k] === '')) {
              next[k] = v;
              dirty = true;
            }
          }
          if (dirty) {
            next.updatedAt = new Date();
            toCommit.push(next);
            byId.set(next.id, next);
            resolvedDocs.push(next);
            updated++;
            continue;
          }
        }
        resolvedDocs.push(existing);
        skipped++;
        continue;
      }

      const newDoc = applyDefaults(meta, {
        ...raw,
        createdBy: raw.createdBy || 'SYSTEM_SEEDER',
        isSyntheticDemo: raw.isSyntheticDemo ?? true,
      });
      toCommit.push(newDoc);
      indexExisting(newDoc);
      resolvedDocs.push(newDoc);
      created++;
    } catch {
      failed++;
    }
  }

  const chunkSize = Math.min(450, Math.max(50, options.batchSize || 400));
  const fsDb = getFirestoreDb();
  if (fsDb) {
    for (let i = 0; i < toCommit.length; i += chunkSize) {
      const chunk = toCommit.slice(i, i + chunkSize);
      const batch = fsDb.batch();
      for (const doc of chunk) {
        const ref = fsDb.collection(meta.collection).doc(doc.id);
        batch.set(ref, toFirestorePayload(doc));
      }
      await withFirestoreBackoff(() => batch.commit());
      recordWrite(chunk.length);
    }
    invalidateCollectionCache(meta.collection);
  } else {
    const memCol = getMemoryCollection(meta.collection);
    for (const doc of toCommit) {
      memCol.set(doc.id, cloneRecord(toFirestorePayload(doc)));
    }
  }

  return {
    collection: meta.collection,
    modelKey,
    created,
    updated,
    skipped,
    failed,
    docs: resolvedDocs,
  };
}

export const db: FirestoreDbClient = buildClientProxy();
export default db;
