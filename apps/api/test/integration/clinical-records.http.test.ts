import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { type Agent, TestApp } from '../support/TestApp';

describe('Clinical record API (CU-08, CU-09, CU-11, CU-12)', () => {
  let t: TestApp;
  let agent: Agent;
  let patientId: string;
  let base: string;

  beforeAll(async () => {
    t = await TestApp.start();
    agent = await t.loggedInAgent();
    const { body } = await agent
      .post('/api/patients')
      .send(TestApp.patient({ firstName: 'Clara', lastName: 'Ruiz', dni: '35666777' }))
      .expect(201);
    patientId = body.id;
    base = `/api/patients/${patientId}/clinical-record`;
  });

  afterAll(async () => {
    await t.stop();
  });

  it('CU-11 searches the read-only DSM-5 catalog by name or code', async () => {
    const byName = await agent
      .get('/api/diagnoses')
      .query({ q: 'ansiedad generalizada' })
      .expect(200);
    const byCode = await agent.get('/api/diagnoses').query({ q: 'F32' }).expect(200);

    expect(byName.body.items).toEqual([
      {
        code: 'F41.1',
        name: 'Trastorno de ansiedad generalizada',
        category: 'Trastornos de ansiedad',
      },
    ]);
    expect(byCode.body.items.length).toBeGreaterThanOrEqual(3);
  });

  it('CU-11 finds a diagnosis whether or not the search has accents', async () => {
    const plain = await agent.get('/api/diagnoses').query({ q: 'panico' }).expect(200);
    const accented = await agent.get('/api/diagnoses').query({ q: 'PÁNICO' }).expect(200);

    expect(plain.body.items.map((item: { code: string }) => item.code)).toEqual(['F41.0']);
    expect(accented.body.items).toEqual(plain.body.items);
  });

  it('CU-08 an empty record is returned when there are no consultations', async () => {
    const response = await agent.get(base).expect(200);
    expect(response.body).toMatchObject({
      patientId,
      consultations: { items: [], nextCursor: null },
    });
  });

  it('CU-09 registers a consultation with evolution, DSM-5 diagnosis and medications', async () => {
    const response = await agent.post(`${base}/consultations`).send({
      date: '2029-12-05T15:00:00.000Z',
      type: 'in_person',
      reason: 'Persistent worry and insomnia',
      evolution: 'Reports improvement in sleep',
      diagnosisCode: 'f41.1',
      medications: [
        { name: 'Sertraline', dose: '50 mg', frequency: 'Once a day', duration: '3 months' },
        {
          name: 'Clonazepam',
          dose: '0.5 mg',
          frequency: 'At night',
          duration: '2 weeks',
          indications: 'Only if needed',
        },
      ],
    });

    expect(response.status).toBe(201);
    expect(response.body).toMatchObject({
      reason: 'Persistent worry and insomnia',
      evolution: 'Reports improvement in sleep',
      diagnosis: { code: 'F41.1', name: 'Trastorno de ansiedad generalizada' },
      medications: [{ name: 'Sertraline' }, { name: 'Clonazepam', indications: 'Only if needed' }],
    });
  });

  it('CU-09 requires the evolution, accepts no diagnosis and rejects future dates', async () => {
    const control = { date: '2029-12-15T15:00:00.000Z', type: 'virtual', reason: 'Control' };
    await agent.post(`${base}/consultations`).send(control).expect(400);
    await agent
      .post(`${base}/consultations`)
      .send({ ...control, evolution: '   ' })
      .expect(400);
    await agent
      .post(`${base}/consultations`)
      .send({ ...control, date: '2030-02-01T10:00:00.000Z', evolution: 'Stable' })
      .expect(400);
    await agent
      .post(`${base}/consultations`)
      .send({ ...control, evolution: 'Stable' })
      .expect(201);
  });

  it('CU-11 rejects diagnoses outside the catalog; CU-12 requires medication fields', async () => {
    const unknown = await agent.post(`${base}/consultations`).send({
      date: '2029-12-05T15:00:00.000Z',
      type: 'in_person',
      reason: 'x',
      evolution: 'Stable',
      diagnosisCode: 'Z99',
    });
    const incompleteMedication = await agent.post(`${base}/consultations`).send({
      date: '2029-12-05T15:00:00.000Z',
      type: 'in_person',
      reason: 'x',
      evolution: 'Stable',
      medications: [{ name: 'Sertraline' }],
    });

    expect(unknown.status).toBe(400);
    expect(unknown.body.error.details.field).toBe('diagnosisCode');
    expect(incompleteMedication.status).toBe(400);
  });

  it('CU-08 lists consultations newest first and shows the detail of one', async () => {
    const record = await agent.get(base).expect(200);
    const [latest, first] = record.body.consultations.items;

    expect(record.body.consultations.items).toHaveLength(2);
    expect(latest).toMatchObject({ type: 'virtual', diagnosis: null, medicationCount: 0 });
    expect(first).toMatchObject({ diagnosis: { code: 'F41.1' }, medicationCount: 2 });

    const detail = await agent.get(`${base}/consultations/${first.id}`).expect(200);
    expect(detail.body.evolution).toBe('Reports improvement in sleep');
  });

  it('CU-11 keeps the diagnosis history', async () => {
    await agent
      .post(`${base}/consultations`)
      .send({
        date: '2029-12-25T15:00:00.000Z',
        type: 'in_person',
        reason: 'Low mood',
        evolution: 'Stable',
        diagnosisCode: 'F32.1',
      })
      .expect(201);

    const history = await agent.get(`${base}/diagnoses`).expect(200);
    expect(
      history.body.items.map((h: { diagnosis: { code: string } }) => h.diagnosis.code),
    ).toEqual(['F32.1', 'F41.1']);
  });

  it("answers 404 for another professional's patient", async () => {
    const other = await t.loggedInAgent();
    await other.get(base).expect(404);
    await other
      .post(`${base}/consultations`)
      .send({
        date: '2029-12-05T15:00:00.000Z',
        type: 'in_person',
        reason: 'x',
        evolution: 'Stable',
      })
      .expect(404);
  });

  it('logs every read and write of the record, newest first, only for its owner', async () => {
    const { body: patient } = await agent
      .post('/api/patients')
      .send(TestApp.patient({ firstName: 'Inés', lastName: 'Sosa', dni: '30999888' }))
      .expect(201);
    const url = `/api/patients/${patient.id}/clinical-record`;

    const { body: consultation } = await agent
      .post(`${url}/consultations`)
      .send({
        date: '2029-12-05T15:00:00.000Z',
        type: 'in_person',
        reason: 'First visit',
        evolution: 'Stable',
      })
      .expect(201);
    for (const read of [url, `${url}/consultations/${consultation.id}`, `${url}/diagnoses`]) {
      t.clock.advanceMinutes(1);
      await agent.get(read).expect(200);
    }
    const log = await agent.get(`${url}/access-log`).expect(200);
    t.clock.set(TestApp.START);

    expect(log.body.items.map((a: { action: string }) => a.action)).toEqual([
      'view_diagnoses',
      'view_consultation',
      'view_record',
      'register_consultation',
    ]);
    expect(log.body.items[1].consultationId).toBe(consultation.id);
    const other = await t.loggedInAgent();
    await other.get(`${url}/access-log`).expect(404);
  });

  it('CU-09 keeps every consultation registered concurrently (ADR-0025)', async () => {
    const { body: patient } = await agent
      .post('/api/patients')
      .send(TestApp.patient({ firstName: 'Tomás', lastName: 'Paz', dni: '30111222' }))
      .expect(201);
    const url = `/api/patients/${patient.id}/clinical-record`;

    const responses = await Promise.all(
      Array.from({ length: 5 }, (_, i) =>
        agent.post(`${url}/consultations`).send({
          date: '2029-12-25T15:00:00.000Z',
          type: 'virtual',
          reason: `Visit ${i}`,
          evolution: 'Stable',
        }),
      ),
    );

    expect(responses.map((r) => r.status)).toEqual([201, 201, 201, 201, 201]);
    const record = await agent.get(url).expect(200);
    expect(record.body.consultations.items).toHaveLength(5);
  });
});
