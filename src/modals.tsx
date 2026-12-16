import React, { useEffect, useMemo, useState } from 'react';
import { useApp } from './store';
import {
  Patient, VitalRecord, SymptomRecord, Medication, VisitRecord, FollowUp,
  STANDARD_SYMPTOMS, COMMON_MEDICATIONS, ALLERGY_PRESETS, CONDITION_PRESETS,
  CONCERNING_SYMPTOMS, ASSESSMENT_ADVISORY, FOLLOW_UP_TYPES, FollowUpType, computeDuration,
  uid, todayISO, nowTime, ageFromDOB, bmi, evaluateVitals, REVIEW_BANNER,
} from './db/storage';
import { Modal, Field, IconPlus, IconX, IconAlert } from './ui';

const inputCls = 'input';
const today = todayISO();

// ------------------------------------------------------- Add / Edit Patient
function PatientModal({ editing }: { editing?: Patient }) {
  const { closeModal, addPatient, updatePatient, worker } = useApp();
  const existing = editing;
  const [f, setF] = useState({
    name: existing?.name ?? '', sex: (existing?.sex ?? 'Female') as Patient['sex'],
    dob: existing?.dateOfBirth ?? '', phone: existing?.phone ?? '', address: existing?.address ?? '',
    community: existing?.community ?? '', kinName: existing?.nextOfKin?.name ?? '',
    kinRel: existing?.nextOfKin?.relationship ?? '', kinPhone: existing?.nextOfKin?.phone ?? '',
  });
  const [allergies, setAllergies] = useState<string[]>(existing?.allergies?.filter((a) => a !== 'None') ?? []);
  const [conditions, setConditions] = useState<string[]>(existing?.medicalConditions?.filter((c) => c !== 'None') ?? []);
  const [customAllergy, setCustomAllergy] = useState('');
  const [customCond, setCustomCond] = useState('');
  const [err, setErr] = useState<string[]>([]);
  const age = useMemo(() => ageFromDOB(f.dob), [f.dob]);

  const toggle = (arr: string[], set: (v: string[]) => void, v: string) =>
    set(arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);

  const save = () => {
    const e: string[] = [];
    if (!f.name.trim()) e.push('Full name');
    if (!f.dob) e.push('Date of birth');
    if (!f.phone.trim()) e.push('Phone');
    if (!f.community.trim()) e.push('Community');
    setErr(e);
    if (e.length) return;
    const p: Patient = {
      patientId: existing?.patientId ?? uid('PAT'), name: f.name.trim(), sex: f.sex, dateOfBirth: f.dob,
      age, phone: f.phone.trim(), address: f.address.trim(), community: f.community.trim(),
      nextOfKin: { name: f.kinName.trim(), relationship: f.kinRel.trim(), phone: f.kinPhone.trim() },
      allergies: allergies.length ? allergies : ['None'],
      medicalConditions: conditions.length ? conditions : ['None'],
      registrationDate: existing?.registrationDate ?? today, healthWorkerName: worker.name,
      syncStatus: 'Local', updatedAt: new Date().toISOString(),
    };
    if (existing) updatePatient(p); else addPatient(p);
    closeModal();
  };

  return (
    <Modal title={existing ? `Edit Patient — ${existing.patientId}` : 'Register New Patient'} onClose={closeModal} wide>
      <div className="section-label">Personal Information</div>
      <div className="grid-2">
        <Field label="Full Name" required><input className={inputCls} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder="e.g. Amina Yusuf" /></Field>
        <Field label="Sex" required>
          <select className={inputCls} value={f.sex} onChange={(e) => setF({ ...f, sex: e.target.value as Patient['sex'] })}>
            <option>Female</option><option>Male</option><option>Other</option>
          </select>
        </Field>
        <Field label="Date of Birth" required><input className={inputCls} type="date" value={f.dob} onChange={(e) => setF({ ...f, dob: e.target.value })} /></Field>
        <Field label="Age (auto)"><input className={inputCls} value={age ? `${age} yrs` : '—'} readOnly /></Field>
        <Field label="Phone Number" required><input className={inputCls} value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} placeholder="+233 ..." /></Field>
        <Field label="Community / Village" required><input className={inputCls} value={f.community} onChange={(e) => setF({ ...f, community: e.target.value })} /></Field>
      </div>
      <Field label="Residential Address"><input className={inputCls} value={f.address} onChange={(e) => setF({ ...f, address: e.target.value })} /></Field>

      <div className="section-label">Emergency / Next of Kin</div>
      <div className="grid-3">
        <Field label="Name"><input className={inputCls} value={f.kinName} onChange={(e) => setF({ ...f, kinName: e.target.value })} /></Field>
        <Field label="Relationship"><input className={inputCls} value={f.kinRel} onChange={(e) => setF({ ...f, kinRel: e.target.value })} /></Field>
        <Field label="Phone"><input className={inputCls} value={f.kinPhone} onChange={(e) => setF({ ...f, kinPhone: e.target.value })} /></Field>
      </div>

      <div className="section-label">Known Allergies</div>
      <div className="chips">
        {ALLERGY_PRESETS.map((a) => (
          <button key={a} className={`chip ${allergies.includes(a) ? 'chip-on' : ''}`} onClick={() => toggle(allergies, setAllergies, a)}>{a}</button>
        ))}
        <span className="chip-add">
          <input className="input input-sm" placeholder="Add allergy" value={customAllergy} onChange={(e) => setCustomAllergy(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter' && customAllergy.trim()) { toggle(allergies, setAllergies, customAllergy.trim()); setCustomAllergy(''); } }} />
        </span>
      </div>

      <div className="section-label">Existing Medical Conditions</div>
      <div className="chips">
        {CONDITION_PRESETS.map((c) => (
          <button key={c} className={`chip ${conditions.includes(c) ? 'chip-on' : ''}`} onClick={() => toggle(conditions, setConditions, c)}>{c}</button>
        ))}
        <span className="chip-add">
          <input className="input input-sm" placeholder="Add condition" value={customCond} onChange={(e) => setCustomCond(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter' && customCond.trim()) { toggle(conditions, setConditions, customCond.trim()); setCustomCond(''); } }} />
        </span>
      </div>

      {err.length > 0 && <div className="form-error">Required: {err.join(', ')}</div>}
      <div className="modal-actions">
        <button className="btn btn-ghost" onClick={closeModal}>Cancel</button>
        <button className="btn btn-primary" onClick={save}>{existing ? 'Save Changes' : 'Save Patient'}</button>
      </div>
    </Modal>
  );
}

// ------------------------------------------------------------------- Symptoms
function SymptomsModal() {
  const { closeModal, addSymptom, patientId, worker } = useApp();
  const [rows, setRows] = useState(() => STANDARD_SYMPTOMS.map((n) => ({
    name: n, present: false, severity: 'Mild' as 'Mild' | 'Moderate' | 'Severe',
    durationValue: '', durationUnit: 'Days' as 'Hours' | 'Days' | 'Weeks' | 'Months',
    onset: 'Unknown' as 'Sudden' | 'Gradual' | 'Unknown', dateStarted: today, notes: '',
  })));
  const [notes, setNotes] = useState('');
  const present = rows.filter((r) => r.present);
  const concerning = present.some((r) => CONCERNING_SYMPTOMS.includes(r.name) || (r.name === 'Fever' && r.severity === 'Severe'));

  const save = () => {
    if (!patientId || present.length === 0) return;
    const rec: SymptomRecord = {
      symptomId: uid('SYM'), patientId, date: today, time: nowTime(),
      healthWorkerId: worker.userId, healthWorkerName: worker.name, notes,
      symptoms: present.map((r) => ({
        id: uid('S'), name: r.name, present: true, severity: r.severity,
        durationValue: r.durationValue, durationUnit: r.durationUnit,
        duration: r.durationValue ? `${r.durationValue} ${r.durationUnit}` : '',
        onset: r.onset, dateStarted: r.dateStarted, notes: r.notes || undefined,
      })),
      syncStatus: 'Local',
    };
    addSymptom(rec);
    closeModal();
  };

  return (
    <Modal title="Record Symptoms" onClose={closeModal} wide>
      <div className="section-label">Symptom Checklist</div>
      <div className="symptom-list">
        {rows.map((r, i) => (
          <div key={r.name} className={`symptom-row ${r.present ? 'on' : ''}`}>
            <label className="check">
              <input type="checkbox" checked={r.present} onChange={(e) => setRows(rows.map((x, j) => (j === i ? { ...x, present: e.target.checked } : x)))} />
              <span>{r.name}</span>
            </label>
            {r.present && (
              <div className="symptom-detail">
                <select className="input input-sm" value={r.severity} onChange={(e) => setRows(rows.map((x, j) => (j === i ? { ...x, severity: e.target.value as any } : x)))}>
                  <option>Mild</option><option>Moderate</option><option>Severe</option>
                </select>
                <input className="input input-sm" placeholder="Duration" inputMode="numeric" value={r.durationValue} onChange={(e) => setRows(rows.map((x, j) => (j === i ? { ...x, durationValue: e.target.value } : x)))} />
                <select className="input input-sm" value={r.durationUnit} onChange={(e) => setRows(rows.map((x, j) => (j === i ? { ...x, durationUnit: e.target.value as any } : x)))}>
                  <option>Hours</option><option>Days</option><option>Weeks</option><option>Months</option>
                </select>
                <select className="input input-sm" value={r.onset} onChange={(e) => setRows(rows.map((x, j) => (j === i ? { ...x, onset: e.target.value as any } : x)))}>
                  <option>Sudden</option><option>Gradual</option><option>Unknown</option>
                </select>
                <input className="input input-sm" type="date" value={r.dateStarted} onChange={(e) => setRows(rows.map((x, j) => (j === i ? { ...x, dateStarted: e.target.value } : x)))} />
                <input className="input input-sm" placeholder="Symptom notes" value={r.notes} onChange={(e) => setRows(rows.map((x, j) => (j === i ? { ...x, notes: e.target.value } : x)))} />
              </div>
            )}
          </div>
        ))}
      </div>
      {concerning && (
        <div className="review-banner advisory-banner">
          <IconAlert size={18} />
          <div>
            <div className="review-title">{ASSESSMENT_ADVISORY}</div>
            <div className="muted">Recorded by {worker.name} · {today} {nowTime()} — no automated diagnosis is made.</div>
          </div>
        </div>
      )}
      <Field label="Additional Notes"><textarea className={inputCls} rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} /></Field>
      <div className="modal-actions">
        <button className="btn btn-ghost" onClick={closeModal}>Cancel</button>
        <button className="btn btn-primary" disabled={!patientId || present.length === 0} onClick={save}>Save Symptoms</button>
      </div>
    </Modal>
  );
}

// --------------------------------------------------------------------- Vitals
function VitalsModal() {
  const { closeModal, addVital, patientId, worker } = useApp();
  const [v, setV] = useState<Record<string, string>>({});
  const num = (k: string) => (v[k] === '' || v[k] === undefined ? undefined : Number(v[k]));
  const draft: VitalRecord = {
    vitalId: '', patientId: patientId || '', temperature: num('temperature'), systolic: num('systolic'),
    diastolic: num('diastolic'), pulse: num('pulse'), respiratoryRate: num('resp'),
    oxygenSaturation: num('spo2'), weight: num('weight'), height: num('height'),
    bloodGlucose: num('glucose'), glucoseType: (v.glucoseType as VitalRecord['glucoseType']) || 'Random', date: today, time: nowTime(),
    healthWorkerId: worker.userId, healthWorkerName: worker.name, notes: v.notes || undefined, syncStatus: 'Local',
  };
  const flags = evaluateVitals(draft);
  const abnormal = flags.filter((f) => f.review);
  const b = bmi(num('weight'), num('height'));

  const save = () => {
    if (!patientId) return;
    addVital({ ...draft, vitalId: uid('VIT') });
    closeModal();
  };

  const cell = (k: string, label: string, ph: string) => (
    <Field label={label}><input className={inputCls} inputMode="decimal" placeholder={ph} value={v[k] || ''} onChange={(e) => setV({ ...v, [k]: e.target.value })} /></Field>
  );

  return (
    <Modal title="Record Vital Signs" onClose={closeModal} wide>
      <div className="grid-3">
        {cell('temperature', 'Temperature (°C)', '36.8')}
        {cell('systolic', 'Systolic (mmHg)', '120')}
        {cell('diastolic', 'Diastolic (mmHg)', '80')}
        {cell('pulse', 'Pulse (bpm)', '72')}
        {cell('resp', 'Respiratory Rate', '16')}
        {cell('spo2', 'SpO₂ (%)', '98')}
        {cell('weight', 'Weight (kg)', '70')}
        {cell('height', 'Height (cm)', '165')}
        {cell('glucose', 'Blood Glucose (mg/dL)', '95')}
      </div>
      <Field label="Glucose Type">
        <div className="chip-group">
          {(['Fasting', 'Random', 'Other'] as const).map((g) => (
            <button key={g} type="button" className={`chip ${(v.glucoseType || 'Random') === g ? 'chip-on' : ''}`} onClick={() => setV({ ...v, glucoseType: g })}>{g}</button>
          ))}
        </div>
      </Field>
      {b && <div className="bmi-line">Body Mass Index: <strong>{b}</strong> (reference only — not a diagnosis)</div>}
      {abnormal.length > 0 && (
        <div className="review-banner">
          <IconAlert size={18} />
          <div>
            <div className="review-title">{REVIEW_BANNER}</div>
            <ul>{abnormal.map((a) => <li key={a.label}>{a.label}: {a.value}</li>)}</ul>
          </div>
        </div>
      )}
      <Field label="Notes"><textarea className={inputCls} rows={2} value={v.notes || ''} onChange={(e) => setV({ ...v, notes: e.target.value })} /></Field>
      <div className="modal-actions">
        <button className="btn btn-ghost" onClick={closeModal}>Cancel</button>
        <button className="btn btn-primary" disabled={!patientId} onClick={save}>Save Vitals</button>
      </div>
    </Modal>
  );
}

// ---------------------------------------------------------------------- Visit
function VisitModal() {
  const { closeModal, addVisit, patientId, worker, db } = useApp();
  const [f, setF] = useState({ date: today, time: nowTime(), complaint: '', observations: '', assessment: '', referral: '', medicationNotes: '', followUpDate: '' });
  const latestVitals = db.vitals.filter((x) => x.patientId === patientId)[0];
  const save = () => {
    if (!patientId || !f.complaint.trim()) return;
    const rec: VisitRecord = {
      visitId: uid('VIS'), patientId, date: f.date, time: f.time, complaint: f.complaint.trim(),
      symptomsSummary: db.symptoms.find((s) => s.patientId === patientId)?.symptoms.map((s) => `${s.name} (${s.severity})`).join(', '),
      vitalsSnapshot: latestVitals ? { temperature: latestVitals.temperature, systolic: latestVitals.systolic, diastolic: latestVitals.diastolic, pulse: latestVitals.pulse, oxygenSaturation: latestVitals.oxygenSaturation } : undefined,
      observations: f.observations, assessment: f.assessment, referral: f.referral, medicationNotes: f.medicationNotes,
      followUpDate: f.followUpDate || undefined, healthWorkerId: worker.userId, healthWorkerName: worker.name, syncStatus: 'Local',
    };
    addVisit(rec);
    closeModal();
  };
  return (
    <Modal title="Document Visit" onClose={closeModal} wide>
      <div className="grid-2">
        <Field label="Date"><input className={inputCls} type="date" value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} /></Field>
        <Field label="Time"><input className={inputCls} type="time" value={f.time} onChange={(e) => setF({ ...f, time: e.target.value })} /></Field>
      </div>
      <Field label="Chief Complaint" required><textarea className={inputCls} rows={2} value={f.complaint} onChange={(e) => setF({ ...f, complaint: e.target.value })} /></Field>
      <Field label="Health Worker Observations"><textarea className={inputCls} rows={2} value={f.observations} onChange={(e) => setF({ ...f, observations: e.target.value })} /></Field>
      <Field label="Assessment Notes"><textarea className={inputCls} rows={2} value={f.assessment} onChange={(e) => setF({ ...f, assessment: e.target.value })} /></Field>
      <div className="grid-2">
        <Field label="Referral Destination"><input className={inputCls} value={f.referral} onChange={(e) => setF({ ...f, referral: e.target.value })} placeholder="e.g. District Hospital" /></Field>
        <Field label="Recommended Follow-up"><input className={inputCls} type="date" value={f.followUpDate} onChange={(e) => setF({ ...f, followUpDate: e.target.value })} /></Field>
      </div>
      <Field label="Medication Notes"><textarea className={inputCls} rows={2} value={f.medicationNotes} onChange={(e) => setF({ ...f, medicationNotes: e.target.value })} /></Field>
      <div className="modal-actions">
        <button className="btn btn-ghost" onClick={closeModal}>Cancel</button>
        <button className="btn btn-primary" disabled={!patientId || !f.complaint.trim()} onClick={save}>Save Visit</button>
      </div>
    </Modal>
  );
}

// ----------------------------------------------------------------- Medication
function MedicationModal() {
  const { closeModal, addMedication, patientId, worker } = useApp();
  const [f, setF] = useState({ medicationName: '', strength: '', dose: '', route: 'Oral', frequency: 'Once daily', startDate: today, endDate: '', instructions: '', indication: '', status: 'Active' as Medication['status'] });
  const duration = computeDuration(f.startDate, f.endDate || f.startDate);
  const save = () => {
    if (!patientId || !f.medicationName.trim()) return;
    const m: Medication = {
      medicationId: uid('MED'), patientId, medicationName: f.medicationName.trim(), strength: f.strength,
      dose: f.dose, route: f.route, frequency: f.frequency, startDate: f.startDate,
      endDate: f.endDate || f.startDate, duration: duration || undefined, instructions: f.instructions, indication: f.indication,
      prescriber: worker.name, status: f.status, syncStatus: 'Local',
    };
    addMedication(m);
    closeModal();
  };
  return (
    <Modal title="Add Medication" onClose={closeModal} wide>
      <Field label="Medication Name" required>
        <input className={inputCls} list="common-meds" value={f.medicationName} onChange={(e) => setF({ ...f, medicationName: e.target.value })} placeholder="Start typing…" />
        <datalist id="common-meds">{COMMON_MEDICATIONS.map((m) => <option key={m} value={m} />)}</datalist>
      </Field>
      <div className="quick-med-row">
        {COMMON_MEDICATIONS.slice(0, 6).map((m) => (
          <button key={m} className="chip" onClick={() => setF({ ...f, medicationName: m })}>{m}</button>
        ))}
      </div>
      <div className="grid-3">
        <Field label="Strength"><input className={inputCls} value={f.strength} onChange={(e) => setF({ ...f, strength: e.target.value })} placeholder="500 mg" /></Field>
        <Field label="Dose"><input className={inputCls} value={f.dose} onChange={(e) => setF({ ...f, dose: e.target.value })} placeholder="1 tablet" /></Field>
        <Field label="Route">
          <select className={inputCls} value={f.route} onChange={(e) => setF({ ...f, route: e.target.value })}>
            <option>Oral</option><option>Injection</option><option>Inhalation</option><option>Topical</option><option>Sublingual</option>
          </select>
        </Field>
        <Field label="Frequency">
          <select className={inputCls} value={f.frequency} onChange={(e) => setF({ ...f, frequency: e.target.value })}>
            <option>Once daily</option><option>Twice daily</option><option>Three times daily</option><option>Four times daily</option><option>As needed</option><option>Weekly</option>
          </select>
        </Field>
        <Field label="Start Date"><input className={inputCls} type="date" value={f.startDate} onChange={(e) => setF({ ...f, startDate: e.target.value })} /></Field>
        <Field label="End Date"><input className={inputCls} type="date" value={f.endDate} onChange={(e) => setF({ ...f, endDate: e.target.value })} /></Field>
        <Field label="Status">
          <select className={inputCls} value={f.status} onChange={(e) => setF({ ...f, status: e.target.value as Medication['status'] })}>
            <option>Active</option><option>Completed</option><option>Stopped</option><option>On Hold</option>
          </select>
        </Field>
      </div>
      {duration && <div className="bmi-line">Treatment duration: <strong>{duration}</strong> (auto-calculated from start &amp; end dates)</div>}
      <Field label="Indication"><input className={inputCls} value={f.indication} onChange={(e) => setF({ ...f, indication: e.target.value })} /></Field>
      <Field label="Patient Instructions"><textarea className={inputCls} rows={2} value={f.instructions} onChange={(e) => setF({ ...f, instructions: e.target.value })} /></Field>
      <div className="modal-actions">
        <button className="btn btn-ghost" onClick={closeModal}>Cancel</button>
        <button className="btn btn-primary" disabled={!patientId || !f.medicationName.trim()} onClick={save}>Save Medication</button>
      </div>
    </Modal>
  );
}

// ----------------------------------------------------------------- Follow-up
function FollowUpModal() {
  const { closeModal, addFollowUp, patientId, db } = useApp();
  const [pid, setPid] = useState(patientId || db.patients[0]?.patientId || '');
  const [f, setF] = useState({ type: 'Routine review' as FollowUpType, date: today, time: '09:00', reason: '', notes: '' });
  const save = () => {
    if (!pid || !f.reason.trim()) return;
    const fu: FollowUp = { followUpId: uid('FU'), patientId: pid, type: f.type, date: f.date, time: f.time, reason: f.reason.trim(), notes: f.notes, status: 'Scheduled', syncStatus: 'Local' };
    addFollowUp(fu);
    closeModal();
  };
  return (
    <Modal title="Schedule Follow-up" onClose={closeModal}>
      <Field label="Patient" required>
        <select className={inputCls} value={pid} onChange={(e) => setPid(e.target.value)}>
          {db.patients.map((p) => <option key={p.patientId} value={p.patientId}>{p.name} ({p.patientId})</option>)}
        </select>
      </Field>
      <Field label="Follow-up Type">
        <select className={inputCls} value={f.type} onChange={(e) => setF({ ...f, type: e.target.value as FollowUpType })}>
          {FOLLOW_UP_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
      </Field>
      <div className="grid-2">
        <Field label="Date"><input className={inputCls} type="date" value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} /></Field>
        <Field label="Time"><input className={inputCls} type="time" value={f.time} onChange={(e) => setF({ ...f, time: e.target.value })} /></Field>
      </div>
      <Field label="Reason" required><input className={inputCls} value={f.reason} onChange={(e) => setF({ ...f, reason: e.target.value })} placeholder="e.g. BP recheck" /></Field>
      <Field label="Notes"><textarea className={inputCls} rows={2} value={f.notes} onChange={(e) => setF({ ...f, notes: e.target.value })} /></Field>
      <div className="modal-actions">
        <button className="btn btn-ghost" onClick={closeModal}>Cancel</button>
        <button className="btn btn-primary" disabled={!pid || !f.reason.trim()} onClick={save}>Schedule</button>
      </div>
    </Modal>
  );
}

// ------------------------------------------------------------------ Med Log
function MedLogModal() {
  const { closeModal, addMedLog, db } = useApp();
  const medId = (window as any).__sha_medlog as string | undefined;
  const med = db.meds.find((m) => m.medicationId === medId);
  useEffect(() => { if (!med) closeModal(); }, [med, closeModal]);
  if (!med) return null;
  const mark = (status: 'Taken' | 'Missed' | 'Skipped') => {
    addMedLog({ logId: uid('LOG'), medicationId: med.medicationId, patientId: med.patientId, scheduledTime: nowTime(), status, recordedTime: nowTime() });
    closeModal();
  };
  return (
    <Modal title={`Adherence — ${med.medicationName}`} onClose={closeModal}>
      <p className="muted">{med.dose} · {med.route} · {med.frequency}</p>
      <div className="medlog-grid">
        <button className="btn btn-green" onClick={() => mark('Taken')}>Taken</button>
        <button className="btn btn-amber" onClick={() => mark('Skipped')}>Skipped</button>
        <button className="btn btn-red" onClick={() => mark('Missed')}>Missed</button>
      </div>
    </Modal>
  );
}

// ---------------------------------------------------------------- PIN flows
function ForgotPinModal() {
  const { closeModal, toast, worker } = useApp();
  const [wid, setWid] = useState('');
  const submit = () => {
    if (wid.trim().toUpperCase() === worker.username.toUpperCase()) toast(`PIN reset link sent to registered phone (demo). Use PIN ${worker.pin}.`, 'info');
    else toast('No account found for that Worker ID', 'error');
    closeModal();
  };
  return (
    <Modal title="Forgot PIN" onClose={closeModal}>
      <Field label="Health Worker ID"><input className={inputCls} value={wid} onChange={(e) => setWid(e.target.value)} placeholder="HW-1042" /></Field>
      <p className="muted">A supervisor-approved reset will be sent to your registered phone.</p>
      <div className="modal-actions"><button className="btn btn-primary" onClick={submit}>Request Reset</button></div>
    </Modal>
  );
}

function CreateWorkerModal() {
  const { closeModal, toast } = useApp();
  const [f, setF] = useState({ name: '', facility: '', dept: '', wid: '', pin: '' });
  const submit = () => {
    if (!f.name.trim() || !f.wid.trim() || f.pin.length !== 4) { toast('Fill name, Worker ID and a 4-digit PIN', 'error'); return; }
    toast('Account created (demo). Sign in with your Worker ID & PIN.', 'success');
    closeModal();
  };
  return (
    <Modal title="Create Health Worker Account" onClose={closeModal}>
      <Field label="Full Name"><input className={inputCls} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field>
      <div className="grid-2">
        <Field label="Facility"><input className={inputCls} value={f.facility} onChange={(e) => setF({ ...f, facility: e.target.value })} /></Field>
        <Field label="Department"><input className={inputCls} value={f.dept} onChange={(e) => setF({ ...f, dept: e.target.value })} /></Field>
      </div>
      <div className="grid-2">
        <Field label="Worker ID"><input className={inputCls} value={f.wid} onChange={(e) => setF({ ...f, wid: e.target.value })} /></Field>
        <Field label="4-digit PIN"><input className={inputCls} maxLength={4} inputMode="numeric" value={f.pin} onChange={(e) => setF({ ...f, pin: e.target.value.replace(/\D/g, '') })} /></Field>
      </div>
      <div className="modal-actions"><button className="btn btn-primary" onClick={submit}>Create Account</button></div>
    </Modal>
  );
}

function EditPatientHost() {
  const { getPatient, patientId } = useApp();
  const p = getPatient(patientId);
  if (!p) return null;
  return <PatientModal editing={p} />;
}

export function ModalHost() {
  const { modal } = useApp();
  if (!modal) return null;
  switch (modal) {
    case 'addPatient': return <PatientModal />;
    case 'editPatient': return <EditPatientHost />;
    case 'symptoms': return <SymptomsModal />;
    case 'vitals': return <VitalsModal />;
    case 'visit': return <VisitModal />;
    case 'medication': return <MedicationModal />;
    case 'followup': return <FollowUpModal />;
    case 'medLog': return <MedLogModal />;
    case 'forgotPin': return <ForgotPinModal />;
    case 'createWorker': return <CreateWorkerModal />;
    default: return null;
  }
}