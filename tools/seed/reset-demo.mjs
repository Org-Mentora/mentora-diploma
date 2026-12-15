import { spawnSync } from 'node:child_process';

const EMAIL = process.env.DEMO_EMAIL ?? 'demo@mentora.test';
const DATABASE = process.env.MONGO_DATABASE ?? 'mentora';
const PAID_UNTIL = '2099-12-31T23:59:59.000Z';

function run(args, { capture = false } = {}) {
  const result = spawnSync('docker', ['compose', ...args], {
    encoding: 'utf8',
    stdio: capture ? ['ignore', 'pipe', 'inherit'] : 'inherit',
  });
  if (result.status !== 0) {
    throw new Error(`docker compose ${args[0]} ${args[1] ?? ''} failed (exit ${result.status})`);
  }
  return result.stdout?.trim() ?? '';
}

function mongo(script) {
  return run(['exec', '-T', 'mongo', 'mongosh', DATABASE, '--quiet', '--eval', script], {
    capture: true,
  });
}

const email = JSON.stringify(EMAIL);

const removeDemoAccount = `
  const professional = db.professionals.findOne({ email: ${email} });
  let removed = 0;
  if (professional) {
    const owned = { $or: [{ _id: professional._id }, { professionalId: professional._id }] };
    for (const name of db.getCollectionNames()) {
      removed += db.getCollection(name).deleteMany(owned).deletedCount;
    }
  }
  removed += db.rate_limits.deleteMany({
    $or: [{ _id: 'login-email:' + ${email} }, { _id: /^register-ip:/ }],
  }).deletedCount;
  print(removed);
`;

const completeDemoAccount = `
  const professional = db.professionals.findOne({ email: ${email} });
  if (!professional) {
    throw new Error('the seed did not create ' + ${email});
  }
  const id = professional._id;
  db.subscriptions.updateOne(
    { _id: id },
    {
      $set: {
        phase: 'active',
        periodEndsAt: new Date(${JSON.stringify(PAID_UNTIL)}),
        failedChargeAttempts: 0,
        cancelledAt: null,
        updatedAt: new Date(),
      },
    },
  );
  const fees = db.consultation_fees.findOne({ _id: id })?.amounts ?? {};
  const { randomUUID } = require('crypto');
  const past = [];
  db.clinical_records.find({ professionalId: id }).forEach((record) => {
    const visits = [...record.consultations].sort((a, b) => a.date - b.date);
    visits.forEach((consultation, index) => {
      const type =
        index === 0 ? 'first_visit' : consultation.medications.length > 0 ? 'medication' : 'follow_up';
      const startsAt = consultation.date;
      past.push({
        _id: randomUUID(),
        professionalId: id,
        patientId: record.patientId,
        startsAt,
        endsAt: new Date(startsAt.getTime() + 45 * 60 * 1000),
        durationMinutes: 45,
        type,
        modality: consultation.type,
        status: 'scheduled',
        notes: null,
        fee: fees[type] ?? null,
        source: 'agenda',
        createdAt: startsAt,
        updatedAt: startsAt,
        cancelledAt: null,
        reminderSentAt: startsAt,
      });
    });
  });
  if (past.length > 0) {
    db.appointments.insertMany(past);
  }
  print(past.length);
`;

try {
  console.log(`demo:reset: removing ${EMAIL} and everything it owns`);
  const removed = mongo(removeDemoAccount);
  console.log(`demo:reset: ${removed} documents removed`);

  run(['run', '--rm', 'seed']);

  const attended = mongo(completeDemoAccount);
  console.log(`demo:reset: plan active until ${PAID_UNTIL.slice(0, 10)}`);
  console.log(`demo:reset: ${attended} attended appointments added for the earnings report`);
} catch (error) {
  console.error(`demo:reset: failed: ${error instanceof Error ? error.message : error}`);
  process.exit(1);
}
