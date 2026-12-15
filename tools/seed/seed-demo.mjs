const BASE_URL = (process.env.SEED_BASE_URL ?? 'http://localhost:3000').replace(/\/$/, '');
const EMAIL = process.env.DEMO_EMAIL ?? 'demo@mentora.test';
const PASSWORD = process.env.DEMO_PASSWORD ?? 'Demo1234';
const ENABLED = (process.env.SEED_DEMO_DATA ?? 'true') !== 'false';
const WAIT_SECONDS = Number(process.env.SEED_WAIT_SECONDS ?? 120);
const UTC_OFFSET_HOURS = 3;
const DAY_MS = 24 * 60 * 60 * 1000;

let cookie = '';

async function call(method, path, body) {
  const response = await fetch(`${BASE_URL}/api${path}`, {
    method,
    headers: {
      ...(body ? { 'Content-Type': 'application/json' } : {}),
      ...(cookie ? { Cookie: cookie } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const setCookie = response.headers.get('set-cookie');
  if (setCookie) {
    cookie = setCookie.split(';')[0];
  }
  const text = await response.text();
  return { status: response.status, body: text ? JSON.parse(text) : null };
}

async function must(expected, method, path, body) {
  const result = await call(method, path, body);
  if (result.status !== expected) {
    throw new Error(`${method} ${path} → ${result.status} ${JSON.stringify(result.body)}`);
  }
  return result.body;
}

async function waitUntilReady() {
  const deadline = Date.now() + WAIT_SECONDS * 1000;
  while (Date.now() < deadline) {
    try {
      if ((await call('GET', '/health/ready')).status === 200) {
        return;
      }
    } catch {}
    await new Promise((resolve) => setTimeout(resolve, 2000));
  }
  throw new Error(`${BASE_URL} was not ready after ${WAIT_SECONDS}s`);
}

function daysAgo(days, hour = 10) {
  const date = new Date(Date.now() - days * DAY_MS);
  date.setUTCHours(hour + UTC_OFFSET_HOURS, 0, 0, 0);
  return date.toISOString();
}

function inDays(days, hour, minute = 0) {
  const date = new Date(Date.now() + days * DAY_MS);
  date.setUTCHours(hour + UTC_OFFSET_HOURS, minute, 0, 0);
  return date.toISOString();
}

function laterToday() {
  const hour = new Date(Date.now() - UTC_OFFSET_HOURS * 60 * 60 * 1000).getUTCHours() + 2;
  if (hour > 19) {
    return null;
  }
  return {
    patient: 'carlos',
    startsAt: inDays(0, hour),
    durationMinutes: 45,
    type: 'control',
    modality: 'in_person',
  };
}

const professional = {
  firstName: 'Laura',
  lastName: 'Gómez',
  email: EMAIL,
  phone: '+54 11 5555 0100',
  specialty: 'Psicología clínica',
  licenseNumber: 'MN-48213',
  password: PASSWORD,
  offices: ['Av. Santa Fe 1234, 3° B, CABA', 'Av. Cabildo 2500, 1° A, CABA'],
};

const patients = [
  {
    key: 'juan',
    firstName: 'Juan',
    lastName: 'Pérez',
    dni: '30123456',
    birthDate: '1985-03-12',
    gender: 'male',
    phone: '11 5555 1234',
    email: 'juan.perez@example.com',
    address: 'Av. Corrientes 3200, CABA',
    healthInsurance: 'OSDE',
    memberNumber: '61-123456-01',
    familyContact: { name: 'María Pérez (hermana)', phone: '11 5555 9876' },
    allergies: ['Penicilina'],
    observations: 'Prefiere turnos por la mañana.',
  },
  {
    key: 'lucia',
    firstName: 'Lucía',
    lastName: 'Fernández',
    dni: '33222111',
    birthDate: '1992-07-04',
    gender: 'female',
    phone: '11 5555 2345',
    email: 'lucia.fernandez@example.com',
    address: 'Av. Rivadavia 5400, 2° C, CABA',
    healthInsurance: 'Swiss Medical',
    memberNumber: '80-554433',
  },
  {
    key: 'martin',
    firstName: 'Martín',
    lastName: 'Rodríguez',
    dni: '28111222',
    birthDate: '1979-11-30',
    gender: 'male',
    phone: '11 5555 3456',
    email: 'martin.rodriguez@example.com',
    address: 'Cramer 1850, CABA',
    healthInsurance: 'Galeno',
    memberNumber: 'G-998877',
    debt: 15000,
    observations: 'Adeuda dos sesiones.',
  },
  {
    key: 'diego',
    firstName: 'Diego',
    lastName: 'López',
    dni: '25987654',
    birthDate: '1970-05-20',
    gender: 'male',
    phone: '11 5555 4567',
    email: 'diego.lopez@example.com',
    healthInsurance: 'PAMI',
    memberNumber: '15-0987654-3',
  },
  {
    key: 'valentina',
    firstName: 'Valentina',
    lastName: 'García',
    dni: '38555444',
    birthDate: '1995-09-09',
    gender: 'female',
    phone: '11 5555 5678',
    email: 'valentina.garcia@example.com',
    familyContact: { name: 'Roberto García (padre)', phone: '11 5555 1122' },
  },
  {
    key: 'carlos',
    firstName: 'Carlos',
    lastName: 'Sánchez',
    dni: '31444555',
    birthDate: '1988-02-02',
    gender: 'male',
    phone: '11 5555 6789',
    email: 'carlos.sanchez@example.com',
    healthInsurance: 'Medifé',
    memberNumber: 'MF-445566',
    allergies: ['Ibuprofeno', 'Látex'],
  },
  {
    key: 'ana',
    firstName: 'Ana',
    lastName: 'Romero',
    dni: '42111999',
    birthDate: '1999-04-22',
    gender: 'undisclosed',
    phone: '11 5555 7890',
    email: 'ana.romero@example.com',
  },
];

const sertraline = {
  name: 'Sertralina',
  dose: '50 mg',
  frequency: 'Una vez al día, por la mañana',
  duration: '90 días',
  indications: 'Tomar después del desayuno.',
};

const consultations = {
  juan: [
    {
      date: daysAgo(60),
      type: 'in_person',
      reason: 'Preocupación persistente y dificultad para dormir',
      evolution: 'Primera evaluación realizada. Se acuerda el plan de tratamiento.',
      observations: 'Preocupación excesiva por el trabajo desde hace 8 meses. Tensión muscular.',
      diagnosisCode: 'F41.1',
    },
    {
      date: daysAgo(30),
      type: 'in_person',
      reason: 'Seguimiento',
      evolution: 'Mejora parcial con ejercicios de respiración. Inicia medicación.',
      diagnosisCode: 'F41.1',
      medications: [sertraline],
    },
    {
      date: daysAgo(7),
      type: 'virtual',
      reason: 'Control de medicación',
      evolution: 'Buena tolerancia. Duerme 7 horas. Se mantiene la dosis.',
      medications: [sertraline],
    },
  ],
  lucia: [
    {
      date: daysAgo(45, 11),
      type: 'in_person',
      reason: 'Ánimo bajo y pérdida de interés',
      evolution: 'Primera evaluación realizada. Se acuerda el plan de tratamiento.',
      observations: 'Síntomas desde hace 3 meses, tras perder el trabajo.',
      diagnosisCode: 'F32.1',
    },
    {
      date: daysAgo(14, 11),
      type: 'virtual',
      reason: 'Seguimiento',
      evolution: 'Retomó la actividad física. Ánimo levemente mejor.',
      diagnosisCode: 'F32.1',
      medications: [
        {
          name: 'Escitalopram',
          dose: '10 mg',
          frequency: 'Una vez al día',
          duration: '60 días',
          indications: null,
        },
      ],
    },
  ],
  martin: [
    {
      date: daysAgo(20, 15),
      type: 'in_person',
      reason: 'Pesadillas después de un accidente de tránsito',
      evolution: 'Primera evaluación realizada. Se acuerda el plan de tratamiento.',
      observations: 'Evita manejar. Hipervigilancia.',
      diagnosisCode: 'F43.10',
    },
  ],
  carlos: [
    {
      date: daysAgo(10, 16),
      type: 'in_person',
      reason: 'Pensamientos intrusivos y rituales de comprobación',
      evolution: 'Primera evaluación realizada. Se acuerda el plan de tratamiento.',
      diagnosisCode: 'F42.2',
      medications: [
        {
          name: 'Fluoxetina',
          dose: '20 mg',
          frequency: 'Una vez al día',
          duration: '90 días',
          indications: 'Evitar ibuprofeno (alergia).',
        },
      ],
    },
  ],
  diego: [
    {
      date: daysAgo(90, 9),
      type: 'in_person',
      reason: 'Adaptación después de la jubilación',
      evolution: 'Objetivos cumplidos. Se otorga el alta.',
      diagnosisCode: 'F43.21',
    },
  ],
};

const today = laterToday();

const appointments = [
  ...(today ? [today] : []),
  {
    patient: 'juan',
    startsAt: inDays(1, 10),
    durationMinutes: 45,
    type: 'follow_up',
    modality: 'in_person',
  },
  {
    patient: 'lucia',
    startsAt: inDays(1, 11),
    durationMinutes: 45,
    type: 'control',
    modality: 'virtual',
  },
  {
    patient: 'martin',
    startsAt: inDays(2, 15),
    durationMinutes: 60,
    type: 'follow_up',
    modality: 'in_person',
  },
  {
    patient: 'valentina',
    startsAt: inDays(5, 16),
    durationMinutes: 60,
    type: 'first_visit',
    modality: 'in_person',
  },
  {
    patient: 'carlos',
    startsAt: inDays(7, 10, 30),
    durationMinutes: 30,
    type: 'medication',
    modality: 'in_person',
    notes: 'Traer el último análisis de sangre.',
  },
  {
    patient: 'ana',
    startsAt: inDays(4, 12),
    durationMinutes: 45,
    type: 'first_visit',
    modality: 'in_person',
    cancel: true,
  },
];

async function seed() {
  if (!ENABLED) {
    console.log('seed: SEED_DEMO_DATA=false, nothing to do');
    return;
  }
  console.log(`seed: ${BASE_URL}`);
  await waitUntilReady();

  const login = await call('POST', '/auth/login', { email: EMAIL, password: PASSWORD });
  if (login.status === 200) {
    console.log(`seed: ${EMAIL} already exists, demo data is in place`);
    return;
  }
  const registered = await call('POST', '/auth/register', professional);
  if (registered.status === 409) {
    console.log(`seed: ${EMAIL} is registered with another password, skipping`);
    return;
  }
  if (registered.status !== 201) {
    throw new Error(`register → ${registered.status} ${JSON.stringify(registered.body)}`);
  }

  const ids = {};
  for (const { key, ...data } of patients) {
    ids[key] = (await must(201, 'POST', '/patients', data)).id;
  }

  let consultationCount = 0;
  for (const [key, list] of Object.entries(consultations)) {
    for (const consultation of list) {
      await must(201, 'POST', `/patients/${ids[key]}/clinical-record/consultations`, consultation);
      consultationCount += 1;
    }
  }
  await must(200, 'PATCH', `/patients/${ids.diego}/status`, { status: 'discharged' });

  await must(200, 'PUT', '/appointments/fees', {
    amounts: {
      first_visit: 45000,
      control: 30000,
      follow_up: 30000,
      medication: 25000,
      other: null,
    },
  });

  let virtualAppointment = null;
  for (const { patient, cancel, ...slot } of appointments) {
    const created = await must(201, 'POST', '/appointments', { patientId: ids[patient], ...slot });
    if (cancel) {
      await must(200, 'POST', `/appointments/${created.id}/cancel`);
    }
    if (patient === 'lucia') {
      virtualAppointment = created;
    }
  }
  await must(201, 'POST', '/virtual-meetings', {
    patientId: ids.lucia,
    appointmentId: virtualAppointment.id,
  });

  await must(200, 'GET', `/patients/${ids.juan}/clinical-record`);
  await must(201, 'POST', '/subscription/payment-methods', {
    holderName: 'Laura Gómez',
    cardNumber: '4242 4242 4242 4242',
    expMonth: 12,
    expYear: new Date().getUTCFullYear() + 3,
    cvc: '123',
    makeDefault: true,
  });
  await must(200, 'PUT', '/subscription/plan', { planId: 'monthly' });

  const booking = await must(200, 'PUT', '/booking/settings', {
    enabled: true,
    slotMinutes: 45,
    minNoticeHours: 12,
    horizonDays: 30,
    modalities: ['in_person', 'virtual'],
    weeklyHours: [1, 2, 3, 4, 5].flatMap((weekday) => [
      { weekday, start: '09:00', end: '13:00' },
      { weekday, start: '14:00', end: '18:00' },
    ]),
    instructions: 'Consultorio en planta baja. Si tenés estudios previos, traelos.',
  });
  const freeSlots = async () =>
    (await must(200, 'GET', `/booking/public/${booking.slug}/slots?days=14`)).days.filter(
      (day) => day.slots.length > 0,
    );

  const sofiaDay = (await freeSlots()).at(-1);
  const sofiaRequest = await must(201, 'POST', `/booking/public/${booking.slug}/requests`, {
    firstName: 'Sofía',
    lastName: 'Martínez',
    dni: '40123987',
    birthDate: '2001-01-15',
    email: 'sofia.martinez@example.com',
    startsAt: sofiaDay.slots.at(-1),
    modality: 'virtual',
    reason: 'Ansiedad antes de los exámenes.',
  });
  const accepted = await must(200, 'POST', `/booking/requests/${sofiaRequest.id}/accept`, {
    type: 'first_visit',
  });
  ids.sofia = (await must(200, 'GET', `/appointments/${accepted.appointmentId}`)).patientId;

  const freeDay = (await freeSlots()).at(-1);
  if (freeDay) {
    await must(201, 'POST', `/booking/public/${booking.slug}/requests`, {
      firstName: 'Paula',
      lastName: 'Ríos',
      dni: '40111222',
      phone: '+5491155550000',
      email: 'paula.rios@example.com',
      startsAt: freeDay.slots[0],
      modality: 'virtual',
      reason: 'Primera consulta por insomnio.',
    });
  }

  console.log(
    `seed: ${Object.keys(ids).length} patients, ${consultationCount} consultations, ` +
      `${appointments.length + 1} appointments (1 cancelled), 1 virtual meeting, 1 card, ` +
      `fees, online booking at /book/${booking.slug} with ${freeDay ? 1 : 0} pending request`,
  );
  console.log(`seed: log in with ${EMAIL} / ${PASSWORD}`);
}

try {
  await seed();
} catch (error) {
  console.error(`seed: failed: ${error instanceof Error ? error.message : error}`);
  process.exit(1);
}
