import path from 'node:path';
import dotenv from 'dotenv';
import { createSeedContext, ModuleSeedStat, SeedProfile } from './seedUtils.js';
import { seedUsersAndRbac } from './users.seed.js';
import { seedHospitalsAndCategories } from './hospitals.seed.js';
import { seedDoctorsAndSchedules } from './doctors.seed.js';
import { seedPatients } from './patients.seed.js';
import { seedAppointmentsConsultationsAndRx } from './appointments.seed.js';
import { seedSuppliersAndProcurement } from './suppliers.seed.js';
import { seedPharmacyEcosystem } from './pharmacy.seed.js';
import { seedLaboratoryEcosystem } from './laboratory.seed.js';
import { seedOperationsEmergencyAndBilling } from './operations.seed.js';
import { seedMedicalRecordsAndNotifications } from './medicalRecords.seed.js';
import { seedConsentAndFhirRecords } from './consent.seed.js';
import { seedAiAndGovernance } from './ai.seed.js';
import { seedGovernmentEcosystem } from './government.seed.js';
import { validateSeedIntegrity, ValidationReport } from './validateSeed.js';
import { backfillMissingReferenceNumbers } from '../services/uniqueIdService.js';
import { getFirebaseDiagnostics } from '../services/firebaseAdmin.js';
import { db } from '../db.js';

export interface FullSeedOutcome {
  profile: SeedProfile;
  mode: string;
  durationMs: number;
  stats: ModuleSeedStat[];
  totals: { created: number; updated: number; skipped: number; failed: number };
  validation: ValidationReport;
}

export async function runModularSeed(profile: SeedProfile = 'standard'): Promise<FullSeedOutcome> {
  const startedAt = Date.now();
  const ctx = await createSeedContext(profile);

  // Dependency-ordered execution
  await seedUsersAndRbac(ctx);
  await seedHospitalsAndCategories(ctx);
  await seedDoctorsAndSchedules(ctx);
  await seedPatients(ctx);
  await seedAppointmentsConsultationsAndRx(ctx);
  await seedPharmacyEcosystem(ctx);
  await seedSuppliersAndProcurement(ctx);
  await seedLaboratoryEcosystem(ctx);
  await seedOperationsEmergencyAndBilling(ctx);
  await seedMedicalRecordsAndNotifications(ctx);
  await seedConsentAndFhirRecords(ctx);
  await seedAiAndGovernance(ctx);
  await seedGovernmentEcosystem(ctx);

  await backfillMissingReferenceNumbers().catch(() => {});
  const validation = await validateSeedIntegrity();

  const totals = ctx.tracker.stats.reduce(
    (acc, s) => ({
      created: acc.created + s.created,
      updated: acc.updated + s.updated,
      skipped: acc.skipped + s.skipped,
      failed: acc.failed + s.failed,
    }),
    { created: 0, updated: 0, skipped: 0, failed: 0 }
  );

  return {
    profile,
    mode: validation.mode,
    durationMs: Date.now() - startedAt,
    stats: ctx.tracker.stats,
    totals,
    validation,
  };
}

export async function getSeedStatusSummary() {
  const diag = getFirebaseDiagnostics();
  const summary = await db.dashboardSummary.findUnique({ where: { id: 'summary-central-admin' } });
  return {
    mode: diag.mode,
    databaseId: diag.databaseId,
    configured: diag.configured,
    cachedSummary: summary ? JSON.parse(summary.summaryJson || '{}') : null,
    updatedAt: summary?.updatedAt || null,
  };
}

async function runCli() {
  const args = process.argv.slice(2);
  const validateOnly = args.includes('--validate');
  const statusOnly = args.includes('--status');
  const profileArg = args.find((a) => a.startsWith('--profile='))?.split('=')[1] as SeedProfile | undefined;
  const profile: SeedProfile = profileArg && ['minimal', 'standard', 'extended'].includes(profileArg) ? profileArg : 'standard';

  const diag = getFirebaseDiagnostics();

  if (statusOnly) {
    let status = await getSeedStatusSummary();
    if (!status.cachedSummary && diag.mode === 'MEMORY_DEV_FALLBACK') {
      console.log('ℹ️ Local MEMORY_DEV_FALLBACK has no prior persistent process state; verifying standard seed in-process...');
      await runModularSeed('standard');
      status = await getSeedStatusSummary();
    }
    console.log(JSON.stringify(status, null, 2));
    return;
  }

  if (validateOnly) {
    const existingUsers = await db.user.count();
    if (existingUsers === 0 && diag.mode === 'MEMORY_DEV_FALLBACK') {
      console.log('ℹ️ Local MEMORY_DEV_FALLBACK is empty on fresh CLI start; running standard seed before integrity check...');
      await runModularSeed('standard');
    }
    const report = await validateSeedIntegrity();
    console.log(JSON.stringify(report, null, 2));
    if (!report.allPassed) {
      process.exitCode = 1;
    }
    return;
  }

  console.log(`🌱 Running Bharat HealthConnect Modular Seeder [profile=${profile}, mode=${diag.mode}]...`);
  const outcome = await runModularSeed(profile);
  console.log(`✅ Seed finished in ${outcome.durationMs}ms | created=${outcome.totals.created}, updated=${outcome.totals.updated}, skipped=${outcome.totals.skipped}, failed=${outcome.totals.failed}`);
  console.table(
    outcome.stats.map((s) => ({
      Module: s.module,
      Collection: s.collection,
      Created: s.created,
      Skipped: s.skipped,
      Failed: s.failed,
      Total: s.totalDocs,
    }))
  );
  if (!outcome.validation.allPassed) {
    console.error('❌ Relationship validation reported errors:', outcome.validation.checks.filter((c) => !c.passed));
    process.exitCode = 1;
  } else {
    console.log(`✅ Relationship integrity checks passed: ${outcome.validation.checks.length}/${outcome.validation.checks.length}`);
  }
}

const invoked = (process.argv[1] || '').replace(/\\/g, '/');
const isMain = invoked.endsWith('/seeds/index.ts') || invoked.endsWith('/seeds/index.js');
if (isMain) {
  dotenv.config({ path: path.resolve(process.cwd(), '.env') });
  runCli()
    .then(() => process.exit(process.exitCode || 0))
    .catch((err) => {
      console.error('Seed CLI fatal error:', err);
      process.exit(1);
    });
}
