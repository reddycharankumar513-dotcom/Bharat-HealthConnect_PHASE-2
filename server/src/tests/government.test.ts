import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import express from 'express';
import authRoutes from '../routes/auth.routes.js';
import v1Routes from '../routes/v1.routes.js';
import { runModularSeed } from '../seeds/index.js';
import { encodeGeohash } from '../services/ruralPhcEngine.js';

let server: http.Server;
let baseUrl = '';

async function reqJson(
  pathName: string,
  opts: { method?: string; token?: string; body?: any } = {}
): Promise<{ status: number; data: any; headers: Headers }> {
  const res = await fetch(`${baseUrl}${pathName}`, {
    method: opts.method || 'GET',
    headers: {
      ...(opts.body ? { 'Content-Type': 'application/json' } : {}),
      ...(opts.token ? { Authorization: `Bearer ${opts.token}` } : {}),
    },
    ...(opts.body ? { body: JSON.stringify(opts.body) } : {}),
  });
  const text = await res.text();
  let data: any = null;
  try {
    data = JSON.parse(text);
  } catch {
    data = { raw: text };
  }
  return { status: res.status, data, headers: res.headers };
}

async function loginAs(email: string): Promise<{ token: string; user: any }> {
  const password = process.env.DEMO_PASSWORD || 'Demo@1234';
  const r = await reqJson('/api/auth/login', {
    method: 'POST',
    body: { identifier: email, password },
  });
  assert.equal(r.status, 200, `Login failed for ${email}: ${JSON.stringify(r.data)}`);
  return { token: r.data.token, user: r.data.user };
}

test('Government Healthcare Ecosystem Upgrade — End-to-End Integration & Security Suite', async (t) => {
  await runModularSeed('standard');
  const app = express();
  app.use(express.json());
  app.use('/api/auth', authRoutes);
  app.use('/api/v1', v1Routes);
  server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const addr = server.address() as any;
  baseUrl = `http://127.0.0.1:${addr.port}`;

  try {
    const nationalAdmin = await loginAs('national.admin@gov.bharathealth.in');
    const apStateAdmin = await loginAs('ap.state.admin@gov.bharathealth.in');
    const gunturDmho = await loginAs('dmho.guntur@gov.bharathealth.in');
    const phcMo = await loginAs('mo.chinakakani@gov.bharathealth.in');
    const ashaWorker = await loginAs('asha.chinakakani@gov.bharathealth.in');
    const grievanceOfficer = await loginAs('grievance.ap@gov.bharathealth.in');
    const patient = await loginAs('patient@bharathealth.in');

    await t.test('1. National & State Overviews return PHI-redacted aggregates and enforce jurisdiction checks', async () => {
      const natRes = await reqJson('/api/v1/government/national/overview', { token: nationalAdmin.token });
      assert.equal(natRes.status, 200);
      assert.equal(natRes.data.phiRedacted, true);
      assert.ok(natRes.data.overview.totalFacilities >= 10);

      // AP State admin can view AP overview
      const apRes = await reqJson('/api/v1/government/states/AP/overview', { token: apStateAdmin.token });
      assert.equal(apRes.status, 200);
      assert.ok(apRes.data.districts.length >= 4);

      // Jurisdiction restriction: AP State admin blocked from Telangana (TG)
      const tgDenied = await reqJson('/api/v1/government/states/TG/overview', { token: apStateAdmin.token });
      assert.equal(tgDenied.status, 403);

      // Guntur DMHO blocked from National Overview and from Visakhapatnam District
      const natDenied = await reqJson('/api/v1/government/national/overview', { token: gunturDmho.token });
      assert.equal(natDenied.status, 403);
      const vspDenied = await reqJson('/api/v1/government/districts/dist-ap-vsp/overview', { token: gunturDmho.token });
      assert.equal(vspDenied.status, 403);
    });

    await t.test('2. Government Admins cannot read individual patient clinical PHI records (HTTP 403)', async () => {
      const phiAttempt = await reqJson(`/api/v1/patients/${patient.user.id}/records`, { token: nationalAdmin.token });
      assert.equal(phiAttempt.status, 403);
      const dmhoAttempt = await reqJson(`/api/v1/patients/${patient.user.id}/records`, { token: gunturDmho.token });
      assert.equal(dmhoAttempt.status, 403);
    });

    await t.test('3. Geohash & Intelligent PHC Selection ranks capable facilities and issues 108/112 emergency banner', async () => {
      const gh = encodeGeohash(16.4045, 80.5462, 7);
      assert.equal(gh.length, 7);

      const nearby = await reqJson('/api/v1/rural/facilities/nearby?stateCode=AP&districtId=dist-ap-guntur&mandalId=mnd-ap-mangalagiri&service=FEVER_TRIAGE&lat=16.4045&lng=80.5462');
      assert.equal(nearby.status, 200);
      assert.ok(Array.isArray(nearby.data.candidates) && nearby.data.candidates.length >= 2);
      assert.ok(nearby.data.candidates[0].selectionReasons.length >= 2);

      // Emergency symptoms immediately emit 108/112 guidance without delaying
      const urgentReq = await reqJson('/api/v1/rural/requests', {
        method: 'POST',
        token: patient.token,
        body: {
          citizenName: 'Venkatesh Demo',
          contactMethod: '+91 98480 99001',
          preferredLanguage: 'te',
          stateCode: 'AP',
          districtId: 'dist-ap-guntur',
          mandalId: 'mnd-ap-mangalagiri',
          villageName: 'Chinakakani',
          category: 'FEVER_TRIAGE',
          symptomsSummary: 'Severe chest pain and breathing difficulty since 20 minutes',
        },
      });
      assert.equal(urgentReq.status, 201);
      assert.ok(urgentReq.data.emergencyBanner);
      assert.ok(urgentReq.data.emergencyBanner.helplines.includes('108'));
      const reqId = urgentReq.data.request.id;

      // PHC MO acknowledges, assigns ASHA, refers to CHC, escalates & completes
      const ack = await reqJson(`/api/v1/rural/requests/${reqId}/acknowledge`, { method: 'POST', token: phcMo.token, body: { notes: 'Confirmed by Chinakakani MO' } });
      assert.equal(ack.status, 200);
      assert.equal(ack.data.request.status, 'ACKNOWLEDGED');

      const assign = await reqJson(`/api/v1/rural/requests/${reqId}/assign`, { method: 'POST', token: phcMo.token, body: { workerName: 'Padmavathi Devi' } });
      assert.equal(assign.status, 200);
      assert.equal(assign.data.request.status, 'ASSIGNED');

      const refer = await reqJson(`/api/v1/rural/requests/${reqId}/refer`, { method: 'POST', token: phcMo.token, body: { targetFacilityId: 'fac-chc-mangalagiri' } });
      assert.equal(refer.status, 200);
      assert.equal(refer.data.request.status, 'REFERRED');

      const comp = await reqJson(`/api/v1/rural/requests/${reqId}/complete`, { method: 'POST', token: gunturDmho.token, body: { notes: 'Completed CHC stabilization' } });
      assert.equal(comp.status, 200);
      assert.equal(comp.data.request.status, 'COMPLETED');
    });

    await t.test('4. Real-Time Alert Deduplication prevents duplicate alert storms', async () => {
      const a1 = await reqJson('/api/v1/alerts', {
        method: 'POST',
        token: gunturDmho.token,
        body: {
          category: 'MEDICINE_SHORTAGE',
          sourceModule: 'PHARMACY',
          severity: 'HIGH',
          title: 'Paracetamol Syrup Stock Warning',
          message: 'Below buffer threshold in Mandal Store',
          dedupKey: 'test-dedup-paracetamol-gnt',
        },
      });
      assert.equal(a1.status, 201);
      assert.equal(a1.data.deduplicated, false);

      const a2 = await reqJson('/api/v1/alerts', {
        method: 'POST',
        token: gunturDmho.token,
        body: {
          category: 'MEDICINE_SHORTAGE',
          sourceModule: 'PHARMACY',
          severity: 'HIGH',
          title: 'Paracetamol Syrup Stock Warning',
          message: 'Below buffer threshold in Mandal Store',
          dedupKey: 'test-dedup-paracetamol-gnt',
        },
      });
      assert.equal(a2.status, 200);
      assert.equal(a2.data.deduplicated, true);
      assert.equal(a2.data.alert.occurrenceCount, 2);
    });

    await t.test('5. Multilingual Module Feedback & Human-Reviewed NLP Classification', async () => {
      const fb = await reqJson('/api/v1/feedback', {
        method: 'POST',
        token: patient.token,
        body: {
          moduleId: 'PHARMACY',
          rating: 2,
          comment: 'Mandulu out of stock unnay, waiting time chala ekkuva ayindi.',
          language: 'te',
          stateCode: 'AP',
          districtId: 'dist-ap-guntur',
        },
      });
      assert.equal(fb.status, 201);
      assert.equal(fb.data.analysis.detectedLanguage, 'te-en');
      assert.equal(fb.data.analysis.category, 'MEDICINE_SHORTAGE');

      const rev = await reqJson(`/api/v1/feedback/analysis/${fb.data.analysis.id}/review`, {
        method: 'PATCH',
        token: grievanceOfficer.token,
        body: { sentiment: 'NEGATIVE', category: 'MEDICINE_SHORTAGE' },
      });
      assert.equal(rev.status, 200);
      assert.equal(rev.data.analysis.humanReviewed, true);
    });

    await t.test('6. Government Grievance Escalation Lifecycle (SUBMITTED -> ESCALATED -> RESOLVED -> REOPENED)', async () => {
      const create = await reqJson('/api/v1/grievances', {
        method: 'POST',
        token: patient.token,
        body: {
          category: 'PHC_DELAY',
          subject: 'OPD token queue delay at morning shift',
          description: 'Waited 50 mins at PHC counter',
          stateCode: 'AP',
          districtId: 'dist-ap-guntur',
        },
      });
      assert.equal(create.status, 201);
      const gid = create.data.grievance.id;

      const esc = await reqJson(`/api/v1/grievances/${gid}/escalate`, {
        method: 'POST',
        token: grievanceOfficer.token,
        body: { reason: 'Escalating to Facility/District authority' },
      });
      assert.equal(esc.status, 200);
      assert.equal(esc.data.grievance.status, 'ESCALATED');

      const resv = await reqJson(`/api/v1/grievances/${gid}/resolve`, {
        method: 'POST',
        token: grievanceOfficer.token,
        body: { resolutionNotes: 'Additional morning registration counter activated.' },
      });
      assert.equal(resv.status, 200);
      assert.equal(resv.data.grievance.status, 'RESOLVED');

      const reop = await reqJson(`/api/v1/grievances/${gid}/reopen`, {
        method: 'POST',
        token: patient.token,
        body: { reason: 'Need confirmation on Saturday queue staffing' },
      });
      assert.equal(reop.status, 200);
      assert.equal(reop.data.grievance.status, 'REOPENED');
    });

    await t.test('7. ASHA Offline Batch Sync Deduplication & Configurable CSV Export', async () => {
      const syncBody = {
        items: [
          {
            clientId: 'OFF-VISIT-TEST-991',
            kind: 'HOUSEHOLD_VISIT',
            payload: { citizenFirstName: 'Padma', visitCategory: 'MATERNAL_ANC', villageName: 'Chinakakani' },
          },
        ],
      };
      const s1 = await reqJson('/api/v1/rural/asha/sync', { method: 'POST', token: ashaWorker.token, body: syncBody });
      assert.equal(s1.status, 200);
      assert.equal(s1.data.results[0].status, 'SYNCED');

      const s2 = await reqJson('/api/v1/rural/asha/sync', { method: 'POST', token: ashaWorker.token, body: syncBody });
      assert.equal(s2.status, 200);
      assert.equal(s2.data.results[0].status, 'DEDUPLICATED');

      const exp = await fetch(`${baseUrl}/api/v1/government/reports/export?stateCode=AP&format=csv`, {
        headers: { Authorization: `Bearer ${apStateAdmin.token}` },
      });
      assert.equal(exp.status, 200);
      const csvText = await exp.text();
      assert.ok(csvText.includes('SYNTHETIC_DEMO'));

      // Honest adapter status check
      const integ = await reqJson('/api/v1/monitoring/integrations', { token: apStateAdmin.token });
      assert.equal(integ.status, 200);
      assert.ok(integ.data.adapters.some((a: any) => a.key === 'ABDM_ABHA' && ['NOT_CONFIGURED', 'CONNECTED'].includes(a.status)));
    });
  } finally {
    server.closeAllConnections?.();
    server.close();
  }
});
