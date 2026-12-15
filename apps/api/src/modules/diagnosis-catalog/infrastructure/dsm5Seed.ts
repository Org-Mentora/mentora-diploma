export interface Dsm5SeedEntry {
  code: string;
  name: string;
  category: string;
}

const NEURODEVELOPMENTAL = 'Trastornos del desarrollo neurológico';
const PSYCHOTIC = 'Espectro de la esquizofrenia y otros trastornos psicóticos';
const BIPOLAR = 'Trastorno bipolar y trastornos relacionados';
const DEPRESSIVE = 'Trastornos depresivos';
const ANXIETY = 'Trastornos de ansiedad';
const OBSESSIVE = 'Trastorno obsesivo-compulsivo y trastornos relacionados';
const TRAUMA = 'Trastornos relacionados con traumas y factores de estrés';
const SOMATIC = 'Trastorno de síntomas somáticos y trastornos relacionados';
const EATING = 'Trastornos de la conducta alimentaria y de la ingesta de alimentos';
const SLEEP = 'Trastornos del sueño-vigilia';
const SUBSTANCE = 'Trastornos relacionados con sustancias y trastornos adictivos';
const PERSONALITY = 'Trastornos de la personalidad';

export const DSM5_SEED: readonly Dsm5SeedEntry[] = [
  { code: 'F84.0', name: 'Trastorno del espectro autista', category: NEURODEVELOPMENTAL },
  {
    code: 'F90.0',
    name: 'Trastorno por déficit de atención con hiperactividad, presentación predominante con falta de atención',
    category: NEURODEVELOPMENTAL,
  },
  {
    code: 'F90.1',
    name: 'Trastorno por déficit de atención con hiperactividad, presentación predominante hiperactiva/impulsiva',
    category: NEURODEVELOPMENTAL,
  },
  {
    code: 'F90.2',
    name: 'Trastorno por déficit de atención con hiperactividad, presentación combinada',
    category: NEURODEVELOPMENTAL,
  },
  { code: 'F20.9', name: 'Esquizofrenia', category: PSYCHOTIC },
  { code: 'F20.81', name: 'Trastorno esquizofreniforme', category: PSYCHOTIC },
  { code: 'F22', name: 'Trastorno delirante', category: PSYCHOTIC },
  { code: 'F23', name: 'Trastorno psicótico breve', category: PSYCHOTIC },
  { code: 'F25.0', name: 'Trastorno esquizoafectivo, tipo bipolar', category: PSYCHOTIC },
  { code: 'F25.1', name: 'Trastorno esquizoafectivo, tipo depresivo', category: PSYCHOTIC },
  {
    code: 'F31.11',
    name: 'Trastorno bipolar I, episodio actual o más reciente maníaco, leve',
    category: BIPOLAR,
  },
  {
    code: 'F31.31',
    name: 'Trastorno bipolar I, episodio actual o más reciente depresivo, leve',
    category: BIPOLAR,
  },
  { code: 'F31.81', name: 'Trastorno bipolar II', category: BIPOLAR },
  { code: 'F34.0', name: 'Trastorno ciclotímico', category: BIPOLAR },
  {
    code: 'F32.0',
    name: 'Trastorno de depresión mayor, episodio único, leve',
    category: DEPRESSIVE,
  },
  {
    code: 'F32.1',
    name: 'Trastorno de depresión mayor, episodio único, moderado',
    category: DEPRESSIVE,
  },
  {
    code: 'F32.2',
    name: 'Trastorno de depresión mayor, episodio único, grave',
    category: DEPRESSIVE,
  },
  {
    code: 'F33.0',
    name: 'Trastorno de depresión mayor, episodio recurrente, leve',
    category: DEPRESSIVE,
  },
  {
    code: 'F33.1',
    name: 'Trastorno de depresión mayor, episodio recurrente, moderado',
    category: DEPRESSIVE,
  },
  { code: 'F34.1', name: 'Trastorno depresivo persistente (distimia)', category: DEPRESSIVE },
  { code: 'F32.81', name: 'Trastorno disfórico premenstrual', category: DEPRESSIVE },
  { code: 'F93.0', name: 'Trastorno de ansiedad por separación', category: ANXIETY },
  { code: 'F94.0', name: 'Mutismo selectivo', category: ANXIETY },
  { code: 'F40.218', name: 'Fobia específica, animal', category: ANXIETY },
  { code: 'F40.10', name: 'Trastorno de ansiedad social', category: ANXIETY },
  { code: 'F41.0', name: 'Trastorno de pánico', category: ANXIETY },
  { code: 'F40.00', name: 'Agorafobia', category: ANXIETY },
  { code: 'F41.1', name: 'Trastorno de ansiedad generalizada', category: ANXIETY },
  { code: 'F42.2', name: 'Trastorno obsesivo-compulsivo', category: OBSESSIVE },
  { code: 'F45.22', name: 'Trastorno dismórfico corporal', category: OBSESSIVE },
  { code: 'F42.3', name: 'Trastorno de acumulación', category: OBSESSIVE },
  { code: 'F63.3', name: 'Tricotilomanía (trastorno de arrancarse el pelo)', category: OBSESSIVE },
  { code: 'F43.10', name: 'Trastorno de estrés postraumático', category: TRAUMA },
  { code: 'F43.0', name: 'Trastorno de estrés agudo', category: TRAUMA },
  {
    code: 'F43.21',
    name: 'Trastorno de adaptación con estado de ánimo deprimido',
    category: TRAUMA,
  },
  { code: 'F43.22', name: 'Trastorno de adaptación con ansiedad', category: TRAUMA },
  {
    code: 'F43.23',
    name: 'Trastorno de adaptación con ansiedad mixta y estado de ánimo deprimido',
    category: TRAUMA,
  },
  { code: 'F45.1', name: 'Trastorno de síntomas somáticos', category: SOMATIC },
  { code: 'F45.21', name: 'Trastorno de ansiedad por enfermedad', category: SOMATIC },
  { code: 'F50.01', name: 'Anorexia nerviosa, tipo restrictivo', category: EATING },
  { code: 'F50.2', name: 'Bulimia nerviosa', category: EATING },
  { code: 'F50.81', name: 'Trastorno de atracones', category: EATING },
  { code: 'F51.01', name: 'Trastorno de insomnio', category: SLEEP },
  { code: 'F51.11', name: 'Trastorno de hipersomnia', category: SLEEP },
  { code: 'F10.20', name: 'Trastorno por consumo de alcohol, moderado', category: SUBSTANCE },
  { code: 'F12.20', name: 'Trastorno por consumo de cannabis, moderado', category: SUBSTANCE },
  { code: 'F17.200', name: 'Trastorno por consumo de tabaco, moderado', category: SUBSTANCE },
  { code: 'F60.0', name: 'Trastorno de la personalidad paranoide', category: PERSONALITY },
  { code: 'F60.2', name: 'Trastorno de la personalidad antisocial', category: PERSONALITY },
  { code: 'F60.3', name: 'Trastorno de la personalidad límite', category: PERSONALITY },
  {
    code: 'F60.5',
    name: 'Trastorno de la personalidad obsesivo-compulsiva',
    category: PERSONALITY,
  },
  { code: 'F60.6', name: 'Trastorno de la personalidad evitativa', category: PERSONALITY },
  { code: 'F60.81', name: 'Trastorno de la personalidad narcisista', category: PERSONALITY },
];
