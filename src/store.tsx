import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  DBShape, HealthWorker, Patient, VitalRecord, SymptomRecord, Medication,
  MedicationLog, VisitRecord, FollowUp, SyncStatus, loadDB, saveDB, resetDB,
  getSession, setSession, clearSession, DEFAULT_WORKER, uid, todayISO, nowTime,
  pendingCount, loadWorker, saveWorker, ageFromDOB,
} from './db/storage';

export type Route =
  | 'login' | 'dashboard' | 'directory' | 'profile'
  | 'reminders' | 'reports' | 'settings' | 'sync';

export type ModalType =
  | 'addPatient' | 'editPatient' | 'symptoms' | 'vitals' | 'visit' | 'medication' | 'followup'
  | 'medLog' | 'forgotPin' | 'createWorker' | null;

export interface Toast { id: number; msg: string; kind: 'success' | 'error' | 'info'; }

interface AppCtx {
  db: DBShape;
  worker: HealthWorker;
  route: Route;
  patientId: string | null;
  modal: ModalType;
  toasts: Toast[];
  navigate: (r: Route, patientId?: string | null) => void;
  openModal: (m: ModalType, patientId?: string | null) => void;
  closeModal: () => void;
  toast: (msg: string, kind?: Toast['kind']) => void;
  // auth
  login: (username: string, pin: string) => boolean;
  instantUnlock: () => void;
  lock: () => void;
  changePin: (pin: string) => void;
  // mutations
  addPatient: (p: Patient) => void;
  updatePatient: (p: Patient) => void;
  addVital: (v: VitalRecord) => void;
  addSymptom: (s: SymptomRecord) => void;
  addMedication: (m: Medication) => void;
  setMedStatus: (id: string, status: Medication['status']) => void;
  addMedLog: (l: MedicationLog) => void;
  addVisit: (v: VisitRecord) => void;
  addFollowUp: (f: FollowUp) => void;
  setFollowUpStatus: (id: string, status: FollowUp['status'], completedNotes?: string) => void;
  runSync: () => Promise<void>;
  setAutoLogout: (mins: number) => void;
  resetDemo: () => void;
  exportJSON: () => void;
  importJSON: (raw: string) => boolean;
  getPatient: (id: string | null) => Patient | undefined;
  syncing: boolean;
}

const Ctx = createContext<AppCtx | null>(null);
export const useApp = () => {
  const v = useContext(Ctx);
  if (!v) throw new Error('useApp outside provider');
  return v;
};

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [db, setDb] = useState<DBShape>(() => loadDB());
  const [worker, setWorker] = useState<HealthWorker>(() => loadWorker());
  const [route, setRoute] = useState<Route>('login');
  const [patientId, setPatientId] = useState<string | null>(null);
  const [modal, setModal] = useState<ModalType>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [syncing, setSyncing] = useState(false);
  const toastSeq = useRef(0);

  // restore session
  useEffect(() => {
    const s = getSession();
    if (s) setRoute('dashboard');
  }, []);

  const persist = useCallback((next: DBShape) => {
    setDb(next);
    saveDB(next);
  }, []);

  const toast = useCallback((msg: string, kind: Toast['kind'] = 'info') => {
    const id = ++toastSeq.current;
    setToasts((t) => [...t, { id, msg, kind }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3200);
  }, []);

  const navigate = useCallback((r: Route, pid: string | null = null) => {
    setRoute(r);
    if (r === 'profile') setPatientId(pid);
  }, []);

  const openModal = useCallback((m: ModalType, pid?: string | null) => {
    if (pid !== undefined) setPatientId(pid);
    setModal(m);
  }, []);
  const closeModal = useCallback(() => setModal(null), []);

  // mark a record group as Pending Sync on write
  const touch = <T extends { syncStatus: SyncStatus; updatedAt?: string }>(rec: T): T => ({
    ...rec,
    syncStatus: 'Pending Sync',
    ...( 'updatedAt' in rec ? { updatedAt: new Date().toISOString() } : {} ),
  } as T);

  const addPatient = useCallback((p: Patient) => {
    persist({ ...db, patients: [touch(p), ...db.patients] });
    toast(`Patient ${p.patientId} registered`, 'success');
  }, [db, persist, toast]);

  const updatePatient = useCallback((p: Patient) => {
    persist({ ...db, patients: db.patients.map((x) => (x.patientId === p.patientId ? touch({ ...p, age: ageFromDOB(p.dateOfBirth) || p.age }) : x)) });
    toast(`Patient ${p.patientId} updated`, 'success');
  }, [db, persist, toast]);

  const addVital = useCallback((v: VitalRecord) => {
    persist({ ...db, vitals: [touch(v), ...db.vitals] });
    toast('Vital signs recorded', 'success');
  }, [db, persist, toast]);

  const addSymptom = useCallback((s: SymptomRecord) => {
    persist({ ...db, symptoms: [touch(s), ...db.symptoms] });
    toast('Symptoms logged', 'success');
  }, [db, persist, toast]);

  const addMedication = useCallback((m: Medication) => {
    persist({ ...db, meds: [touch(m), ...db.meds] });
    toast('Medication added', 'success');
  }, [db, persist, toast]);

  const setMedStatus = useCallback((id: string, status: Medication['status']) => {
    persist({ ...db, meds: db.meds.map((m) => (m.medicationId === id ? { ...m, status } : m)) });
    toast(`Medication marked ${status}`, 'info');
  }, [db, persist, toast]);

  const addMedLog = useCallback((l: MedicationLog) => {
    persist({ ...db, medLogs: [l, ...db.medLogs] });
    toast(`Dose marked ${l.status}`, 'success');
  }, [db, persist, toast]);

  const addVisit = useCallback((v: VisitRecord) => {
    const next: DBShape = { ...db, visits: [touch(v), ...db.visits] };
    if (v.followUpDate) {
      next.followUps = [
        touch({
          followUpId: uid('FU'), patientId: v.patientId, date: v.followUpDate,
          time: '09:00', reason: `Follow-up: ${v.complaint.slice(0, 40) || 'Scheduled review'}`,
          status: 'Scheduled' as const, syncStatus: 'Local' as SyncStatus,
        }),
        ...db.followUps,
      ];
    }
    persist(next);
    toast('Visit documented', 'success');
  }, [db, persist, toast]);

  const addFollowUp = useCallback((f: FollowUp) => {
    persist({ ...db, followUps: [touch(f), ...db.followUps] });
    toast('Follow-up scheduled', 'success');
  }, [db, persist, toast]);

  const setFollowUpStatus = useCallback((id: string, status: FollowUp['status'], completedNotes?: string) => {
    persist({ ...db, followUps: db.followUps.map((f) => (f.followUpId === id ? { ...f, status, ...(completedNotes !== undefined ? { completedNotes } : {}) } : f)) });
    toast(`Follow-up ${status.toLowerCase()}`, 'info');
  }, [db, persist, toast]);

  // keep scheduled follow-ups past their date flagged Overdue (offline-safe)
  useEffect(() => {
    const t = todayISO();
    if (db.followUps.some((f) => f.status === 'Scheduled' && f.date < t)) {
      persist({ ...db, followUps: db.followUps.map((f) => (f.status === 'Scheduled' && f.date < t ? { ...f, status: 'Overdue' as const } : f)) });
    }
  }, [db, persist]);

  const runSync = useCallback(async () => {
    if (syncing) return;
    setSyncing(true);
    toast('Packaging records…', 'info');
    await new Promise((r) => setTimeout(r, 1400));
    const mark = <T extends { syncStatus: SyncStatus }>(arr: T[]) =>
      arr.map((r) => (r.syncStatus === 'Synced' ? r : { ...r, syncStatus: 'Synced' as SyncStatus }));
    persist({
      ...db,
      patients: mark(db.patients), vitals: mark(db.vitals), meds: mark(db.meds),
      symptoms: mark(db.symptoms), visits: mark(db.visits), followUps: mark(db.followUps),
      settings: { ...db.settings, lastSync: new Date().toISOString() },
    });
    setSyncing(false);
    toast('Sync complete — all records up to date', 'success');
  }, [db, persist, syncing, toast]);

  const setAutoLogout = useCallback((mins: number) => {
    persist({ ...db, settings: { ...db.settings, autoLogoutMinutes: mins } });
    toast(mins === 0 ? 'Auto-lock disabled' : `Auto-lock set to ${mins} min`, 'info');
  }, [db, persist, toast]);

  const resetDemo = useCallback(() => {
    const fresh = resetDB();
    setDb(fresh);
    toast('Demo dataset restored', 'success');
  }, [toast]);

  const exportJSON = useCallback(() => {
    const blob = new Blob([JSON.stringify(db, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sha-backup-${todayISO()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast('Backup exported', 'success');
  }, [db, toast]);

  const importJSON = useCallback((raw: string) => {
    try {
      const parsed = JSON.parse(raw) as DBShape;
      if (!parsed.patients) throw new Error('invalid');
      persist(parsed);
      toast('Backup restored', 'success');
      return true;
    } catch {
      toast('Invalid backup file', 'error');
      return false;
    }
  }, [persist, toast]);

  // ---- auth ----
  const login = useCallback((username: string, pin: string) => {
    if (username.trim().toUpperCase() === worker.username.toUpperCase() && pin === worker.pin) {
      setSession(worker.userId);
      setRoute('dashboard');
      toast('Welcome back, ' + worker.name, 'success');
      return true;
    }
    toast('Invalid Worker ID or PIN', 'error');
    return false;
  }, [worker, toast]);

  const instantUnlock = useCallback(() => {
    setSession(worker.userId);
    setRoute('dashboard');
    toast('Instant unlock — demo session', 'success');
  }, [worker, toast]);

  const lock = useCallback(() => {
    clearSession();
    setRoute('login');
    setModal(null);
    toast('Session locked', 'info');
  }, [toast]);

  const changePin = useCallback((pin: string) => {
    const w = { ...worker, pin };
    setWorker(w);
    saveWorker(w);
    toast('PIN updated', 'success');
    setModal(null);
  }, [worker, toast]);

  const getPatient = useCallback((id: string | null) => db.patients.find((p) => p.patientId === id), [db.patients]);

  // ---- auto-lock on inactivity ----
  const lastActivity = useRef(Date.now());
  useEffect(() => {
    if (route === 'login') return;
    const bump = () => { lastActivity.current = Date.now(); };
    const evs = ['click', 'keydown', 'touchstart', 'mousemove'] as const;
    evs.forEach((e) => window.addEventListener(e, bump, { passive: true }));
    const iv = setInterval(() => {
      const mins = db.settings.autoLogoutMinutes;
      if (mins > 0 && Date.now() - lastActivity.current > mins * 60 * 1000) lock();
    }, 15000);
    return () => {
      evs.forEach((e) => window.removeEventListener(e, bump));
      clearInterval(iv);
    };
  }, [route, db.settings.autoLogoutMinutes, lock]);

  const value = useMemo<AppCtx>(() => ({
    db, worker, route, patientId, modal, toasts, syncing,
    navigate, openModal, closeModal, toast,
    login, instantUnlock, lock, changePin,
    addPatient, updatePatient, addVital, addSymptom, addMedication, setMedStatus, addMedLog,
    addVisit, addFollowUp, setFollowUpStatus, runSync, setAutoLogout, resetDemo,
    exportJSON, importJSON, getPatient,
  }), [db, worker, route, patientId, modal, toasts, syncing, navigate, openModal,
    closeModal, toast, login, instantUnlock, lock, changePin, addPatient, updatePatient, addVital,
    addSymptom, addMedication, setMedStatus, addMedLog, addVisit, addFollowUp,
    setFollowUpStatus, runSync, setAutoLogout, resetDemo, exportJSON, importJSON, getPatient]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export { pendingCount };