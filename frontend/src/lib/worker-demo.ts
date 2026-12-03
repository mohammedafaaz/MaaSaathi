export type WorkerLanguage = 'en' | 'kn';
export type FollowUpStatus = 'pending' | 'completed';

export type DemoFollowUp = {
  id: string;
  dueDate: string;
  note: string;
  status: FollowUpStatus;
  completedAt?: string;
};

export type DemoMother = {
  id: string;
  name: string;
  age: number;
  language: WorkerLanguage;
  deliveryDate: string;
  registeredAt: string;
  followUps: DemoFollowUp[];
};

export type MotherRegistrationInput = Pick<DemoMother, 'name' | 'age' | 'language' | 'deliveryDate'>;

const STORAGE_KEY = 'maasaathi-worker-demo-mothers';

function dateOffset(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function isDateOnly(value: string): boolean {
  const parts = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!parts) return false;
  const date = new Date(Date.UTC(Number(parts[1]), Number(parts[2]) - 1, Number(parts[3])));
  return date.getUTCFullYear() === Number(parts[1])
    && date.getUTCMonth() === Number(parts[2]) - 1
    && date.getUTCDate() === Number(parts[3]);
}

function createSeedRecords(): DemoMother[] {
  const now = new Date().toISOString();
  return [
    {
      id: 'demo-mother-001',
      name: 'Sample Mother 001 (Demo)',
      age: 24,
      language: 'kn',
      deliveryDate: dateOffset(-12),
      registeredAt: now,
      followUps: [
        { id: 'demo-follow-up-001', dueDate: dateOffset(2), note: 'Demo follow-up', status: 'pending' },
        { id: 'demo-follow-up-002', dueDate: dateOffset(-4), note: 'Demo follow-up completed', status: 'completed', completedAt: now },
      ],
    },
    {
      id: 'demo-mother-002',
      name: 'Sample Mother 002 (Demo)',
      age: 29,
      language: 'en',
      deliveryDate: dateOffset(-20),
      registeredAt: now,
      followUps: [
        { id: 'demo-follow-up-003', dueDate: dateOffset(4), note: 'Demo follow-up', status: 'pending' },
      ],
    },
  ];
}

function isDemoMother(value: unknown): value is DemoMother {
  if (!value || typeof value !== 'object') return false;
  const mother = value as Partial<DemoMother>;
  return typeof mother.id === 'string'
    && typeof mother.name === 'string'
    && typeof mother.age === 'number'
    && (mother.language === 'en' || mother.language === 'kn')
    && typeof mother.deliveryDate === 'string'
    && typeof mother.registeredAt === 'string'
    && Array.isArray(mother.followUps)
    && mother.followUps.every(item => item && typeof item.id === 'string'
      && typeof item.dueDate === 'string'
      && typeof item.note === 'string'
      && (item.status === 'pending' || item.status === 'completed'));
}

export function validateMotherRegistration(input: MotherRegistrationInput): string[] {
  const errors: string[] = [];
  if (!input.name.trim()) errors.push('Enter the mother’s name.');
  if (!Number.isInteger(input.age) || input.age < 10 || input.age > 120) {
    errors.push('Enter an age from 10 to 120.');
  }
  if (input.language !== 'en' && input.language !== 'kn') errors.push('Choose a language.');
  const deliveryDate = new Date(`${input.deliveryDate}T00:00:00`);
  if (!isDateOnly(input.deliveryDate) || Number.isNaN(deliveryDate.getTime())) {
    errors.push('Choose a valid delivery date.');
  } else if (deliveryDate.getTime() > new Date().setHours(23, 59, 59, 999)) {
    errors.push('Delivery date cannot be in the future.');
  }
  return errors;
}

export function readDemoMothers(): DemoMother[] {
  const stored = window.localStorage.getItem(STORAGE_KEY);
  if (stored === null) {
    const seed = createSeedRecords();
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
    return seed;
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(stored);
  } catch {
    throw new Error('Demo records could not be read. Clear this browser’s MaaSaathi demo data and try again.');
  }
  if (!Array.isArray(parsed) || !parsed.every(isDemoMother)) {
    throw new Error('Demo records have an unsupported format. Clear this browser’s MaaSaathi demo data and try again.');
  }
  return parsed;
}

function writeDemoMothers(mothers: DemoMother[]): void {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(mothers));
}

export function registerDemoMother(input: MotherRegistrationInput): DemoMother {
  const errors = validateMotherRegistration(input);
  if (errors.length) throw new Error(errors.join(' '));
  const mother: DemoMother = {
    id: crypto.randomUUID(),
    name: input.name.trim(),
    age: input.age,
    language: input.language,
    deliveryDate: input.deliveryDate,
    registeredAt: new Date().toISOString(),
    followUps: [],
  };
  writeDemoMothers([mother, ...readDemoMothers()]);
  return mother;
}

export function addDemoFollowUp(motherId: string, dueDate: string, note: string): DemoMother[] {
  if (!isDateOnly(dueDate) || Number.isNaN(new Date(`${dueDate}T00:00:00`).getTime())) {
    throw new Error('Choose a valid follow-up date.');
  }
  if (new Date(`${dueDate}T23:59:59`).getTime() < Date.now()) {
    throw new Error('Follow-up date cannot be in the past.');
  }
  if (!note.trim()) throw new Error('Add a short follow-up note.');
  const mothers = readDemoMothers();
  const exists = mothers.some(mother => mother.id === motherId);
  if (!exists) throw new Error('Mother record was not found in the demo data.');
  const updated = mothers.map(mother => mother.id !== motherId ? mother : {
    ...mother,
    followUps: [...mother.followUps, {
      id: crypto.randomUUID(),
      dueDate,
      note: note.trim(),
      status: 'pending' as const,
    }],
  });
  writeDemoMothers(updated);
  return updated;
}

export function updateDemoFollowUpStatus(
  mothers: DemoMother[],
  motherId: string,
  followUpId: string,
  status: FollowUpStatus,
  completedAt = new Date().toISOString(),
): DemoMother[] {
  let found = false;
  const updated = mothers.map(mother => ({
    ...mother,
    followUps: mother.followUps.map(followUp => {
      if (mother.id !== motherId || followUp.id !== followUpId) return followUp;
      found = true;
      return status === 'completed'
        ? { ...followUp, status, completedAt }
        : { id: followUp.id, dueDate: followUp.dueDate, note: followUp.note, status };
    }),
  }));
  if (!found) throw new Error('Follow-up was not found in the demo data.');
  return updated;
}

export function saveDemoMothers(mothers: DemoMother[]): void {
  writeDemoMothers(mothers);
}
