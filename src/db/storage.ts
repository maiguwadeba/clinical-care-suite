// ============================================================================
// Smart Health Assistant — Offline-First Local Storage Engine
// Persistent localStorage CRUD layer + seed dataset + sync simulation.
// ============================================================================

export type SyncStatus = 'Local' | 'Pending Sync' | 'Synced' | 'Sync Failed';

export interface HealthWorker {
  userId: string;
  name: string;
  role: string;
  facility: string;
  department: string;
  username: string;
  pin: string;
}

export interface Patient {
  patientId: string;
  name: string;
  sex: 'Male' | 'Female' | 'Other';
  dateOfBirth: string;
  age: number;
  phone: string;
  address: string;
  community: string;
  nextOfKin: { name: string; relationship: string; phone: string };
  allergies: string[];
  medicalConditions: string[];
  registrationDate: string;
  healthWorkerName: string;
  syncStatus: SyncStatus;
  updatedAt: string;
}

export interface SymptomItem {
  id: string;
  name: string;
  present: boolean;
  severity: 'Mild' | 'Moderate' | 'Severe';
  durationValue?: string;
  durationUnit?: 'Hours' | 'Days' | 'Weeks' | 'Months';
  duration: string;
  onset?: 'Sudden' | 'Gradual' | 'Unknown';
  dateStarted: string;
  notes?: string;
}

export interface SymptomRecord {
  symptomId: string;
  patientId: string;
  date: string;
  time: string;
  healthWorkerId: string;
  healthWorkerName: string;
  symptoms: SymptomItem[];
  notes?: string;
  syncStatus: SyncStatus;
}

export interface VitalRecord {
  vitalId: string;
  patientId: string;
  temperature?: number;
  systolic?: number;
  diastolic?: number;
  pulse?: number;
  respiratoryRate?: number;
  oxygenSaturation?: number;
  weight?: number;
  height?: number;
  bloodGlucose?: number;
  glucoseType?: 'Fasting' | 'Random' | 'Other';
  date: string;
  time: string;
  healthWorkerId: string;
  healthWorkerName: string;
  notes?: string;
  syncStatus: SyncStatus;
}

export interface Medication {
  medicationId: string;
  patientId: string;
  medicationName: string;
  strength: string;
  dose: string;
  route: string;
  frequency: string;
  startDate: string;
  endDate: string;
  duration?: string;
  instructions: string;
  indication?: string;
  prescriber: string;
  status: 'Active' | 'Completed' | 'Stopped' | 'On Hold';
  syncStatus: SyncStatus;
}

export interface MedicationLog {
  logId: string;
  medicationId: string;
  patientId: string;
  scheduledTime: string;
  status: 'Taken' | 'Missed' | 'Skipped';
  recordedTime: string;
  notes?: string;
}

export interface VisitRecord {
  visitId: string;
  patientId: string;
  date: string;
  time: string;
  complaint: string;
  symptomsSummary?: string;
  vitalsSnapshot?: Partial<VitalRecord>;
  observations: string;
  assessment: string;
  referral?: string;
  medicationNotes?: string;
  followUpDate?: string;
  healthWorkerId: string;
  healthWorkerName: string;
  syncStatus: SyncStatus;
}

export const FOLLOW_UP_TYPES = [
  'Routine review', 'Medication review', 'BP check', 'Blood glucose check',
  'Immunization', 'Antenatal/postnatal follow-up', 'Wound review', 'Other',
] as const;
export type FollowUpType = typeof FOLLOW_UP_TYPES[number];

export interface FollowUp {
  followUpId: string;
  patientId: string;
  type?: FollowUpType;
  date: string;
  time: string;
  reason: string;
  notes?: string;
  completedNotes?: string;
  status: 'Scheduled' | 'Completed' | 'Overdue' | 'Cancelled';
  syncStatus: SyncStatus;
}

export interface AppSettings {
  autoLogoutMinutes: number; // 0 = never
  lastSync: string | null;
}

export interface DBShape {
  patients: Patient[];
  symptoms: SymptomRecord[];
  vitals: VitalRecord[];
  meds: Medication[];
  medLogs: MedicationLog[];
  visits: VisitRecord[];
  followUps: FollowUp[];
  settings: AppSettings;
}

const KEY = 'sha_db_v1';
const SESSION_KEY = 'sha_session_v1';
const WORKER_KEY = 'sha_worker_v1';

export const STANDARD_SYMPTOMS = [
  'Fever', 'Headache', 'Cough', 'Difficulty breathing', 'Chest pain',
  'Abdominal pain', 'Vomiting', 'Diarrhea', 'Nausea', 'Dizziness',
  'Weakness', 'Fatigue', 'Sore throat', 'Runny nose', 'Back pain',
  'Joint pain', 'Loss of appetite', 'Rash', 'Swelling', 'Convulsion',
  'Other',
];

// Symptoms that, when present, warrant the clinical-assessment advisory.
export const CONCERNING_SYMPTOMS = ['Chest pain', 'Difficulty breathing', 'Convulsion'];
export const ASSESSMENT_ADVISORY = 'This information may require further clinical assessment.';

export const COMMON_MEDICATIONS = [
  'Paracetamol', 'Amoxicillin', 'Artemether/Lumefantrine', 'Metformin',
  'Amlodipine', 'ORS', 'Ibuprofen', 'Cotrimoxazole', 'Salbutamol',
  'Atenolol', 'Glibenclamide', 'Ferrous Sulphate',
];

export const ALLERGY_PRESETS = ['Penicillin', 'Sulfa', 'Peanuts', 'Aspirin', 'Latex', 'None'];
export const CONDITION_PRESETS = ['Hypertension', 'Diabetes', 'Asthma', 'Sickle Cell', 'HIV/TB', 'Epilepsy', 'None'];

export const DEFAULT_WORKER: HealthWorker = {
  userId: 'HW-1042',
  name: 'Grace Mensah',
  role: 'Community Health Officer',
  facility: 'Riverside District Health Post',
  department: 'Outpatient & Maternal Care',
  username: 'HW-1042',
  pin: '1234',
};

export const uid = (prefix: string) =>
  `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`.toUpperCase();

export function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}
export function nowTime(): string {
  return new Date().toTimeString().slice(0, 5);
}
export function ageFromDOB(dob: string): number {
  if (!dob) return 0;
  const d = new Date(dob);
  if (isNaN(d.getTime())) return 0;
  const diff = Date.now() - d.getTime();
  return Math.max(0, Math.floor(diff / (365.25 * 24 * 3600 * 1000)));
}
export function addDays(base: string, days: number): string {
  const d = new Date(base);
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

/** Auto treatment duration from start/end dates, e.g. "5 days", "3 weeks", "2 months". */
export function computeDuration(startDate: string, endDate: string): string {
  if (!startDate || !endDate) return '';
  const s = new Date(startDate);
  const e = new Date(endDate);
  if (isNaN(s.getTime()) || isNaN(e.getTime()) || e < s) return '';
  const days = Math.round((e.getTime() - s.getTime()) / 86400000) + 1;
  if (days < 14) return `${days} day${days === 1 ? '' : 's'}`;
  if (days < 60) {
    const weeks = Math.round(days / 7);
    return `${weeks} week${weeks === 1 ? '' : 's'}`;
  }
  const months = Math.round(days / 30);
  return `${months} month${months === 1 ? '' : 's'}`;
}

/** Dynamic follow-up state: Completed/Cancelled are terminal; otherwise Due Today / Overdue / Upcoming. */
export function followUpState(f: FollowUp, today: string): 'Due Today' | 'Overdue' | 'Upcoming' | 'Completed' | 'Cancelled' {
  if (f.status === 'Completed') return 'Completed';
  if (f.status === 'Cancelled') return 'Cancelled';
  if (f.date === today) return 'Due Today';
  if (f.date < today || f.status === 'Overdue') return 'Overdue';
  return 'Upcoming';
}

function seed(): DBShape {
  const t = todayISO();
  const p1: Patient = {
    patientId: 'PAT-2026-0419', name: 'Amina Yusuf', sex: 'Female',
    dateOfBirth: '1990-04-12', age: 35, phone: '+233 20 555 1188',
    address: 'House 14, Market Road', community: 'Riverside',
    nextOfKin: { name: 'Ibrahim Yusuf', relationship: 'Spouse', phone: '+233 24 771 0099' },
    allergies: ['Penicillin'], medicalConditions: ['Hypertension'],
    registrationDate: addDays(t, -40), healthWorkerName: DEFAULT_WORKER.name,
    syncStatus: 'Pending Sync', updatedAt: new Date().toISOString(),
  };
  const p2: Patient = {
    patientId: 'PAT-2026-0842', name: 'Kwame Boateng', sex: 'Male',
    dateOfBirth: '2019-08-03', age: 6, phone: '+233 20 555 7721',
    address: 'Plot 6, Hillside', community: 'Hillcrest',
    nextOfKin: { name: 'Efua Boateng', relationship: 'Mother', phone: '+233 50 118 4420' },
    allergies: ['None'], medicalConditions: ['Asthma'],
    registrationDate: addDays(t, -12), healthWorkerName: DEFAULT_WORKER.name,
    syncStatus: 'Synced', updatedAt: new Date().toISOString(),
  };
  const p3: Patient = {
    patientId: 'PAT-2026-0910', name: 'Fatima Alhassan', sex: 'Female',
    dateOfBirth: '1958-11-20', age: 67, phone: '+233 27 990 3311',
    address: 'Old Town, Lane 3', community: 'Riverside',
    nextOfKin: { name: 'Musa Alhassan', relationship: 'Son', phone: '+233 24 660 7788' },
    allergies: ['Aspirin'], medicalConditions: ['Diabetes', 'Hypertension'],
    registrationDate: addDays(t, -3), healthWorkerName: DEFAULT_WORKER.name,
    syncStatus: 'Local', updatedAt: new Date().toISOString(),
  };
  const patients = [p1, p2, p3];

  const vitals: VitalRecord[] = [
    { vitalId: uid('VIT'), patientId: p1.patientId, temperature: 37.2, systolic: 152, diastolic: 96, pulse: 88, respiratoryRate: 18, oxygenSaturation: 97, weight: 74, height: 162, bloodGlucose: 108, date: addDays(t, -2), time: '09:15', healthWorkerId: DEFAULT_WORKER.userId, healthWorkerName: DEFAULT_WORKER.name, notes: 'BP elevated at follow-up.', syncStatus: 'Pending Sync' },
    { vitalId: uid('VIT'), patientId: p1.patientId, temperature: 36.8, systolic: 144, diastolic: 92, pulse: 82, respiratoryRate: 17, oxygenSaturation: 98, weight: 74.5, height: 162, bloodGlucose: 102, date: addDays(t, -20), time: '10:40', healthWorkerId: DEFAULT_WORKER.userId, healthWorkerName: DEFAULT_WORKER.name, syncStatus: 'Synced' },
    { vitalId: uid('VIT'), patientId: p2.patientId, temperature: 38.4, systolic: 98, diastolic: 62, pulse: 118, respiratoryRate: 28, oxygenSaturation: 93, weight: 20, height: 112, bloodGlucose: 90, date: addDays(t, -1), time: '14:05', healthWorkerId: DEFAULT_WORKER.userId, healthWorkerName: DEFAULT_WORKER.name, notes: 'Wheezing, febrile.', syncStatus: 'Local' },
    { vitalId: uid('VIT'), patientId: p3.patientId, temperature: 36.6, systolic: 138, diastolic: 84, pulse: 76, respiratoryRate: 16, oxygenSaturation: 96, weight: 68, height: 155, bloodGlucose: 188, date: t, time: '08:30', healthWorkerId: DEFAULT_WORKER.userId, healthWorkerName: DEFAULT_WORKER.name, syncStatus: 'Local' },
  ];

  const meds: Medication[] = [
    { medicationId: uid('MED'), patientId: p1.patientId, medicationName: 'Amlodipine', strength: '5 mg', dose: '1 tablet', route: 'Oral', frequency: 'Once daily', startDate: addDays(t, -40), endDate: addDays(t, 50), instructions: 'Take in the morning with water.', prescriber: DEFAULT_WORKER.name, status: 'Active', syncStatus: 'Pending Sync' },
    { medicationId: uid('MED'), patientId: p2.patientId, medicationName: 'Salbutamol', strength: '100 mcg', dose: '2 puffs', route: 'Inhalation', frequency: 'As needed', startDate: addDays(t, -12), endDate: addDays(t, 18), instructions: 'Use for wheezing episodes.', prescriber: DEFAULT_WORKER.name, status: 'Active', syncStatus: 'Local' },
    { medicationId: uid('MED'), patientId: p3.patientId, medicationName: 'Metformin', strength: '500 mg', dose: '1 tablet', route: 'Oral', frequency: 'Twice daily', startDate: addDays(t, -3), endDate: addDays(t, 87), instructions: 'Take with meals.', prescriber: DEFAULT_WORKER.name, status: 'Active', syncStatus: 'Local' },
  ];

  const symptoms: SymptomRecord[] = [
    { symptomId: uid('SYM'), patientId: p1.patientId, date: addDays(t, -2), time: '09:10', healthWorkerId: DEFAULT_WORKER.userId, healthWorkerName: DEFAULT_WORKER.name, notes: 'Intermittent morning headaches.', symptoms: [ { id: uid('S'), name: 'Headache', present: true, severity: 'Moderate', duration: '3 days', dateStarted: addDays(t, -5) }, { id: uid('S'), name: 'Dizziness', present: true, severity: 'Mild', duration: '2 days', dateStarted: addDays(t, -4) } ], syncStatus: 'Pending Sync' },
    { symptomId: uid('SYM'), patientId: p2.patientId, date: addDays(t, -1), time: '14:00', healthWorkerId: DEFAULT_WORKER.userId, healthWorkerName: DEFAULT_WORKER.name, symptoms: [ { id: uid('S'), name: 'Fever', present: true, severity: 'Severe', duration: '2 days', dateStarted: addDays(t, -3) }, { id: uid('S'), name: 'Cough', present: true, severity: 'Moderate', duration: '4 days', dateStarted: addDays(t, -5) }, { id: uid('S'), name: 'Difficulty breathing', present: true, severity: 'Severe', duration: '1 day', dateStarted: addDays(t, -2) } ], syncStatus: 'Local' },
  ];

  const visits: VisitRecord[] = [
    { visitId: uid('VIS'), patientId: p1.patientId, date: addDays(t, -2), time: '09:20', complaint: 'Headache and elevated blood pressure', symptomsSummary: 'Headache (moderate), dizziness (mild)', observations: 'Alert, no chest pain. BP 152/96.', assessment: 'Hypertension review; counselled on adherence and salt intake.', referral: '', medicationNotes: 'Continued Amlodipine 5 mg.', followUpDate: t, healthWorkerId: DEFAULT_WORKER.userId, healthWorkerName: DEFAULT_WORKER.name, syncStatus: 'Pending Sync' },
    { visitId: uid('VIS'), patientId: p2.patientId, date: addDays(t, -1), time: '14:10', complaint: 'Fever and fast breathing', symptomsSummary: 'Fever (severe), cough, difficulty breathing', observations: 'Wheezing, SpO2 93%, febrile 38.4.', assessment: 'Acute asthma exacerbation with fever; salbutamol given.', referral: 'District Hospital', medicationNotes: 'Salbutamol PRN, Paracetamol.', followUpDate: addDays(t, 3), healthWorkerId: DEFAULT_WORKER.userId, healthWorkerName: DEFAULT_WORKER.name, syncStatus: 'Local' },
  ];

  const followUps: FollowUp[] = [
    { followUpId: uid('FU'), patientId: p1.patientId, date: t, time: '09:00', reason: 'Blood pressure recheck', notes: 'Confirm amlodipine tolerance.', status: 'Scheduled', syncStatus: 'Pending Sync' },
    { followUpId: uid('FU'), patientId: p2.patientId, date: addDays(t, 3), time: '10:00', reason: 'Post-exacerbation review', status: 'Scheduled', syncStatus: 'Local' },
    { followUpId: uid('FU'), patientId: p3.patientId, date: addDays(t, -2), time: '08:00', reason: 'Diabetes glucose follow-up', status: 'Overdue', syncStatus: 'Local' },
  ];

  return {
    patients, vitals, meds, symptoms, visits, followUps,
    medLogs: [],
    settings: { autoLogoutMinutes: 15, lastSync: null },
  } as DBShape;
}

export function loadDB(): DBShape {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw) as DBShape;
  } catch {
    /* ignore corrupt store */
  }
  const fresh = seed();
  saveDB(fresh);
  return fresh;
}

export function saveDB(db: DBShape): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(db));
  } catch {
    /* storage full / unavailable */
  }
}

export function resetDB(): DBShape {
  const fresh = seed();
  saveDB(fresh);
  return fresh;
}

// ---- Session helpers ----
export function getSession(): string | null {
  try { return localStorage.getItem(SESSION_KEY); } catch { return null; }
}
export function setSession(userId: string): void {
  try { localStorage.setItem(SESSION_KEY, userId); } catch { /* noop */ }
}
export function clearSession(): void {
  try { localStorage.removeItem(SESSION_KEY); } catch { /* noop */ }
}

// ---- Persisted health worker (supports PIN change across refreshes) ----
export function loadWorker(): HealthWorker {
  try {
    const raw = localStorage.getItem(WORKER_KEY);
    if (raw) return { ...DEFAULT_WORKER, ...JSON.parse(raw) };
  } catch { /* ignore corrupt store */ }
  return DEFAULT_WORKER;
}
export function saveWorker(w: HealthWorker): void {
  try { localStorage.setItem(WORKER_KEY, JSON.stringify(w)); } catch { /* noop */ }
}

// ---- Reference ranges (non-diagnostic review flags) ----
export interface VitalFlag { label: string; value: string; review: boolean; }
export const REVIEW_BANNER = 'Measurement requires clinical review.';

export function evaluateVitals(v: VitalRecord): VitalFlag[] {
  const flags: VitalFlag[] = [];
  const push = (label: string, value: number | undefined, unit: string, bad: boolean) => {
    if (value === undefined || value === null || isNaN(value)) return;
    flags.push({ label, value: `${value} ${unit}`, review: bad });
  };
  push('Temperature', v.temperature, '°C', v.temperature !== undefined && (v.temperature < 35.5 || v.temperature > 37.8));
  if (v.systolic !== undefined || v.diastolic !== undefined) {
    const bad = (v.systolic !== undefined && (v.systolic >= 140 || v.systolic < 90)) || (v.diastolic !== undefined && v.diastolic >= 90);
    flags.push({ label: 'Blood Pressure', value: `${v.systolic ?? '—'}/${v.diastolic ?? '—'} mmHg`, review: !!bad });
  }
  push('Pulse', v.pulse, 'bpm', v.pulse !== undefined && (v.pulse < 55 || v.pulse > 100));
  push('Respiratory Rate', v.respiratoryRate, 'br/min', v.respiratoryRate !== undefined && (v.respiratoryRate < 12 || v.respiratoryRate > 22));
  push('SpO₂', v.oxygenSaturation, '%', v.oxygenSaturation !== undefined && v.oxygenSaturation < 94);
  push('Blood Glucose', v.bloodGlucose, v.glucoseType === 'Fasting' ? 'mg/dL (fasting)' : 'mg/dL', v.bloodGlucose !== undefined && (v.glucoseType === 'Fasting' ? (v.bloodGlucose < 70 || v.bloodGlucose > 126) : (v.bloodGlucose < 70 || v.bloodGlucose > 140)));
  if (v.temperature !== undefined && v.temperature >= 39) {
    const fever = flags.find((f) => f.label === 'Temperature');
    if (fever) fever.review = true;
  }
  return flags;
}

export function bmi(weight?: number, height?: number): number | null {
  if (!weight || !height) return null;
  const m = height / 100;
  return Math.round((weight / (m * m)) * 10) / 10;
}

export function pendingCount(db: DBShape): number {
  const all = [db.patients, db.vitals, db.meds, db.symptoms, db.visits, db.followUps];
  let n = 0;
  for (const arr of all) for (const r of arr) if (r.syncStatus === 'Pending Sync' || r.syncStatus === 'Local' || r.syncStatus === 'Sync Failed') n++;
  return n;
}