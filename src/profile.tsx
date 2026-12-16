import React, { useMemo, useState } from 'react';
import { useApp } from './store';
import {
  VitalRecord, evaluateVitals, REVIEW_BANNER, bmi, todayISO,
  ASSESSMENT_ADVISORY, CONCERNING_SYMPTOMS, computeDuration, followUpState,
} from './db/storage';
import {
  Avatar, Badge, SyncBadge, IconChevronLeft, IconPlus, IconActivity,
  IconHeart, IconPill, IconCalendar, IconClipboard, IconFile, IconAlert, IconPhone, IconStethoscope,
} from './ui';

const TABS = ['Overview', 'Symptoms', 'Vitals', 'Medications', 'Visits', 'Follow-ups', 'Reports'] as const;
type Tab = typeof TABS[number];

function Sparkline({ values }: { values: number[] }) {
  if (values.length < 2) return null;
  const w = 220, h = 48, pad = 4;
  const min = Math.min(...values), max = Math.max(...values);
  const span = max - min || 1;
  const pts = values.map((v, i) => {
    const x = pad + (i / (values.length - 1)) * (w - 2 * pad);
    const y = h - pad - ((v - min) / span) * (h - 2 * pad);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="spark">
      <polyline points={pts.join(' ')} fill="none" stroke="#14b8a6" strokeWidth={2} />
      {pts.map((p, i) => { const [x, y] = p.split(','); return <circle key={i} cx={x} cy={y} r={2.4} fill="#0f766e" />; })}
    </svg>
  );
}

export function PatientProfile() {
  const { getPatient, patientId, navigate, openModal, db, setMedStatus, setFollowUpStatus } = useApp();
  const [tab, setTab] = useState<Tab>('Overview');
  const p = getPatient(patientId);
  if (!p) {
    return <div className="screen"><p className="muted">No patient selected.</p><button className="btn btn-ghost" onClick={() => navigate('directory')}>Back to Directory</button></div>;
  }
  const vitals = db.vitals.filter((v) => v.patientId === p.patientId);
  const symptoms = db.symptoms.filter((s) => s.patientId === p.patientId);
  const meds = db.meds.filter((m) => m.patientId === p.patientId);
  const visits = db.visits.filter((v) => v.patientId === p.patientId);
  const fus = db.followUps.filter((f) => f.patientId === p.patientId);
  const activeMeds = meds.filter((m) => m.status === 'Active');
  const highRisk = p.allergies.some((a) => a !== 'None') || p.medicalConditions.some((c) => c !== 'None');

  return (
    <div className="screen">
      <div className="profile-banner">
        <button className="icon-btn back-btn" onClick={() => navigate('directory')} aria-label="Back"><IconChevronLeft /></button>
        <button className="btn btn-sm edit-patient-btn" onClick={() => openModal('editPatient', p.patientId)}>Edit Patient</button>
        <div className="banner-main">
          <Avatar name={p.name} size={52} />
          <div>
            <h2>{p.name}</h2>
            <div className="banner-meta">{p.patientId} · {p.age} yrs · {p.sex}</div>
            <div className="banner-meta"><IconPhone size={13} /> {p.phone} · {p.community}</div>
          </div>
        </div>
        <div className="banner-pills">
          {p.allergies.filter((a) => a !== 'None').map((a) => <Badge key={a} tone="red">⚠ Allergy: {a}</Badge>)}
          {p.medicalConditions.filter((c) => c !== 'None').map((c) => <Badge key={c} tone="amber">{c}</Badge>)}
          <SyncBadge status={p.syncStatus} />
        </div>
      </div>

      <div className="quick-actions">
        <button className="qa" onClick={() => openModal('visit', p.patientId)}><IconClipboard size={18} /> Add Visit</button>
        <button className="qa" onClick={() => openModal('symptoms', p.patientId)}><IconStethoscope size={18} /> Symptoms</button>
        <button className="qa" onClick={() => openModal('vitals', p.patientId)}><IconActivity size={18} /> Vitals</button>
        <button className="qa" onClick={() => openModal('medication', p.patientId)}><IconPill size={18} /> Medication</button>
        <button className="qa" onClick={() => openModal('followup', p.patientId)}><IconCalendar size={18} /> Follow-up</button>
      </div>

      <div className="tabs">
        {TABS.map((t) => <button key={t} className={`tab ${tab === t ? 'tab-on' : ''}`} onClick={() => setTab(t)}>{t}</button>)}
      </div>

      <div className="tab-body">
        {tab === 'Overview' && (
          <div className="stack">
            <div className="card">
              <div className="card-title">Demographics</div>
              <div className="kv"><span>Date of Birth</span><b>{p.dateOfBirth}</b></div>
              <div className="kv"><span>Address</span><b>{p.address || '—'}</b></div>
              <div className="kv"><span>Community</span><b>{p.community}</b></div>
              <div className="kv"><span>Registered</span><b>{p.registrationDate}</b></div>
              <div className="kv"><span>Health Worker</span><b>{p.healthWorkerName}</b></div>
            </div>
            <div className="card">
              <div className="card-title">Emergency Contact</div>
              <div className="kv"><span>{p.nextOfKin.name || '—'}</span><b>{p.nextOfKin.relationship} · {p.nextOfKin.phone}</b></div>
            </div>
            <div className="card allergy-card">
              <div className="card-title"><IconAlert size={15} /> Known Allergies</div>
              {p.allergies.filter((a) => a !== 'None').length === 0
                ? <p className="muted">No known allergies.</p>
                : <div className="chip-row">{p.allergies.filter((a) => a !== 'None').map((a) => <Badge key={a} tone="red">⚠ Allergy: {a}</Badge>)}</div>}
              <p className="muted allergy-note">Allergies are alerts — they are NOT prescribed medications.</p>
            </div>
            <div className="card">
              <div className="card-title">Active Medications ({activeMeds.length})</div>
              {activeMeds.length === 0 && <p className="muted">None currently active.</p>}
              {activeMeds.map((m) => <div key={m.medicationId} className="list-row"><div><b>{m.medicationName}</b> {m.strength}<div className="muted">{m.dose} · {m.route} · {m.frequency}</div></div><SyncBadge status={m.syncStatus} /></div>)}
            </div>
            <div className="card">
              <div className="card-title">Upcoming Appointments</div>
              {fus.filter((f) => f.status === 'Scheduled').length === 0 && <p className="muted">No scheduled follow-ups.</p>}
              {fus.filter((f) => f.status === 'Scheduled').map((f) => <div key={f.followUpId} className="list-row"><div><b>{f.reason}</b><div className="muted">{f.date} · {f.time}</div></div><Badge tone="blue">Scheduled</Badge></div>)}
            </div>
          </div>
        )}

        {tab === 'Symptoms' && (
          <div className="stack">
            {symptoms.length === 0 && <p className="muted">No symptom records yet.</p>}
            {symptoms.map((s) => {
              const recordConcerning = s.symptoms.some((sy) => CONCERNING_SYMPTOMS.includes(sy.name) || (sy.name === 'Fever' && sy.severity === 'Severe'));
              return (
              <div key={s.symptomId} className="card">
                <div className="card-head"><b>{s.date} · {s.time}</b><SyncBadge status={s.syncStatus} /></div>
                <div className="muted">Recorded by {s.healthWorkerName} ({s.healthWorkerId})</div>
                {s.symptoms.map((sy) => (
                  <div key={sy.id} className="list-row">
                    <div><b>{sy.name}</b><div className="muted">Onset: {sy.onset || 'Unknown'} · Started {sy.dateStarted} · {sy.duration || '—'}</div>{sy.notes && <div className="muted">“{sy.notes}”</div>}</div>
                    <Badge tone={sy.severity === 'Severe' ? 'red' : sy.severity === 'Moderate' ? 'amber' : 'green'}>{sy.severity}</Badge>
                  </div>
                ))}
                {recordConcerning && (
                  <div className="review-banner review-inline advisory-banner">
                    <IconAlert size={16} /><span>{ASSESSMENT_ADVISORY}</span>
                  </div>
                )}
                {s.notes && <p className="note">{s.notes}</p>}
              </div>
              );
            })}
            <button className="btn btn-primary" onClick={() => openModal('symptoms', p.patientId)}><IconPlus size={16} /> Record Symptoms</button>
          </div>
        )}

        {tab === 'Vitals' && <VitalsTab vitals={vitals} onAdd={() => openModal('vitals', p.patientId)} />}

        {tab === 'Medications' && (
          <div className="stack">
            {meds.length === 0 && <p className="muted">No medications recorded.</p>}
            {meds.map((m) => (
              <div key={m.medicationId} className="card">
                <div className="card-head">
                  <b>{m.medicationName} {m.strength}</b>
                  <Badge tone={m.status === 'Active' ? 'green' : m.status === 'Stopped' ? 'red' : m.status === 'On Hold' ? 'amber' : 'slate'}>{m.status}</Badge>
                </div>
                <div className="muted">{m.dose} · {m.route} · {m.frequency}</div>
                <div className="muted">Prescriber: {m.prescriber} · {m.startDate} → {m.endDate}{(m.duration || computeDuration(m.startDate, m.endDate)) ? ` · Duration: ${m.duration || computeDuration(m.startDate, m.endDate)}` : ''}</div>
                {m.instructions && <p className="note">{m.instructions}</p>}
                <div className="row-actions">
                  {m.status === 'Active' && <button className="btn btn-sm btn-green" onClick={() => { (window as any).__sha_medlog = m.medicationId; openModal('medLog'); }}>Log Dose</button>}
                  {m.status === 'Active' && <button className="btn btn-sm btn-ghost" onClick={() => setMedStatus(m.medicationId, 'Completed')}>Mark Completed</button>}
                  {m.status === 'Active' && <button className="btn btn-sm btn-red" onClick={() => setMedStatus(m.medicationId, 'Stopped')}>Stop</button>}
                  {m.status === 'Active' && <button className="btn btn-sm btn-amber" onClick={() => setMedStatus(m.medicationId, 'On Hold')}>Hold</button>}
                  {m.status === 'On Hold' && <button className="btn btn-sm btn-green" onClick={() => setMedStatus(m.medicationId, 'Active')}>Resume</button>}
                </div>
              </div>
            ))}
            <button className="btn btn-primary" onClick={() => openModal('medication', p.patientId)}><IconPlus size={16} /> Add Medication</button>
          </div>
        )}

        {tab === 'Visits' && (
          <div className="stack">
            {visits.length === 0 && <p className="muted">No visits documented.</p>}
            {visits.map((v) => (
              <div key={v.visitId} className="card">
                <div className="card-head"><b>{v.date} · {v.time}</b><SyncBadge status={v.syncStatus} /></div>
                <div className="kv"><span>Complaint</span><b>{v.complaint}</b></div>
                {v.symptomsSummary && <div className="kv"><span>Symptoms</span><b>{v.symptomsSummary}</b></div>}
                {v.observations && <div className="kv"><span>Observations</span><b>{v.observations}</b></div>}
                {v.assessment && <div className="kv"><span>Assessment</span><b>{v.assessment}</b></div>}
                {v.referral && <div className="kv"><span>Referral</span><b>{v.referral}</b></div>}
                {v.followUpDate && <div className="kv"><span>Follow-up</span><b>{v.followUpDate}</b></div>}
              </div>
            ))}
            <button className="btn btn-primary" onClick={() => openModal('visit', p.patientId)}><IconPlus size={16} /> Document Visit</button>
          </div>
        )}

        {tab === 'Follow-ups' && (
          <div className="stack">
            {fus.length === 0 && <p className="muted">No follow-ups.</p>}
            {fus.map((f) => {
              const st = followUpState(f, todayISO());
              return (
              <div key={f.followUpId} className="card">
                <div className="card-head"><b>{f.reason}</b><Badge tone={st === 'Overdue' ? 'red' : st === 'Completed' ? 'green' : st === 'Cancelled' ? 'slate' : st === 'Due Today' ? 'amber' : 'blue'}>{st}</Badge></div>
                <div className="muted">{f.type ? `${f.type} · ` : ''}{f.date} · {f.time}</div>
                {f.notes && <p className="note">{f.notes}</p>}
                {f.completedNotes && <p className="note">Completion notes: {f.completedNotes}</p>}
                {st !== 'Completed' && st !== 'Cancelled' && (
                  <div className="row-actions">
                    <button className="btn btn-sm btn-green" onClick={() => setFollowUpStatus(f.followUpId, 'Completed', window.prompt('Completion notes (optional):') || undefined)}>Complete</button>
                    <button className="btn btn-sm btn-primary" onClick={() => { setFollowUpStatus(f.followUpId, 'Completed', window.prompt('Completion notes (optional):') || undefined); openModal('visit', f.patientId); }}>Complete &amp; Start Visit</button>
                    <button className="btn btn-sm btn-ghost" onClick={() => { setFollowUpStatus(f.followUpId, 'Cancelled'); openModal('followup', f.patientId); }}>Reschedule</button>
                    <button className="btn btn-sm btn-red" onClick={() => setFollowUpStatus(f.followUpId, 'Cancelled')}>Cancel</button>
                  </div>
                )}
              </div>
              );
            })}
            <button className="btn btn-primary" onClick={() => openModal('followup', p.patientId)}><IconPlus size={16} /> Schedule Follow-up</button>
          </div>
        )}

        {tab === 'Reports' && <PatientReport patientId={p.patientId} />}
      </div>
    </div>
  );
}

function VitalsTab({ vitals, onAdd }: { vitals: VitalRecord[]; onAdd: () => void }) {
  const sorted = [...vitals].sort((a, b) => (a.date + a.time < b.date + b.time ? 1 : -1));
  const trend = (key: keyof VitalRecord) => sorted.map((v) => v[key]).filter((x): x is number => typeof x === 'number').reverse();
  return (
    <div className="stack">
      {sorted.length === 0 && <p className="muted">No vitals recorded.</p>}
      {sorted.length >= 2 && (
        <div className="grid-2">
          <div className="card"><div className="card-title">Pulse Trend</div><Sparkline values={trend('pulse')} /><div className="muted">{trend('pulse').join(' · ')} bpm</div></div>
          <div className="card"><div className="card-title">Systolic Trend</div><Sparkline values={trend('systolic')} /><div className="muted">{trend('systolic').join(' · ')} mmHg</div></div>
        </div>
      )}
      {sorted.map((v) => {
        const flags = evaluateVitals(v);
        const abnormal = flags.filter((f) => f.review);
        const b = bmi(v.weight, v.height);
        return (
          <div key={v.vitalId} className="card">
            <div className="card-head"><b>{v.date} · {v.time}</b><SyncBadge status={v.syncStatus} /></div>
            <div className="vital-grid">
              {flags.map((f) => (
                <div key={f.label} className={`vital-cell ${f.review ? 'vital-alert' : ''}`}>
                  <span>{f.label}</span><b>{f.value}</b>
                </div>
              ))}
              {b && <div className="vital-cell"><span>BMI</span><b>{b}</b></div>}
            </div>
            {abnormal.length > 0 && (
              <div className="review-banner review-inline">
                <IconAlert size={16} /><span>{REVIEW_BANNER}</span>
              </div>
            )}
            {v.notes && <p className="note">{v.notes}</p>}
          </div>
        );
      })}
      <button className="btn btn-primary" onClick={onAdd}><IconPlus size={16} /> Record Vitals</button>
    </div>
  );
}

function PatientReport({ patientId }: { patientId: string }) {
  const { getPatient, db } = useApp();
  const p = getPatient(patientId);
  if (!p) return null;
  const vitals = db.vitals.filter((v) => v.patientId === patientId);
  const meds = db.meds.filter((m) => m.patientId === patientId);
  const visits = db.visits.filter((v) => v.patientId === patientId);
  const last = vitals[0];
  return (
    <div className="stack">
      <div className="print-area card" id="patient-summary">
        <div className="report-head">
          <h3>Patient Medical Summary</h3>
          <div className="muted">Generated {todayISO()} · {p.healthWorkerName}</div>
        </div>
        <div className="kv"><span>Patient</span><b>{p.name} ({p.patientId})</b></div>
        <div className="kv"><span>Age / Sex</span><b>{p.age} yrs · {p.sex}</b></div>
        <div className="kv"><span>Community</span><b>{p.community}</b></div>
        <div className="kv"><span>Allergies</span><b>{p.allergies.join(', ')}</b></div>
        <div className="kv"><span>Conditions</span><b>{p.medicalConditions.join(', ')}</b></div>
        <div className="section-label">Latest Vitals</div>
        {last ? <div className="vital-grid">{evaluateVitals(last).map((f) => <div key={f.label} className={`vital-cell ${f.review ? 'vital-alert' : ''}`}><span>{f.label}</span><b>{f.value}</b></div>)}</div> : <p className="muted">None recorded.</p>}
        <div className="section-label">Medications</div>
        {meds.length ? meds.map((m) => <div key={m.medicationId} className="kv"><span>{m.medicationName} {m.strength}</span><b>{m.dose} · {m.frequency} · {m.status}</b></div>) : <p className="muted">None.</p>}
        <div className="section-label">Visit History</div>
        {visits.length ? visits.map((v) => <div key={v.visitId} className="kv"><span>{v.date}</span><b>{v.complaint}</b></div>) : <p className="muted">None.</p>}
        <p className="disclaimer">This document is a clinical record for care continuity. It does not constitute an automated diagnosis or prescription.</p>
      </div>
      <button className="btn btn-primary" onClick={() => window.print()}><IconFile size={16} /> Print / Save PDF</button>
    </div>
  );
}