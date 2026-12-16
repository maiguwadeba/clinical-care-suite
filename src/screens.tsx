import React, { useMemo, useState } from 'react';
import { useApp } from './store';
import {
  todayISO, addDays, pendingCount, Patient, followUpState,
} from './db/storage';
import {
  Avatar, Badge, SyncBadge, IconSearch, IconUserPlus, IconUsers, IconStethoscope,
  IconActivity, IconPill, IconCalendar, IconFile, IconShield, IconLock, IconWifiOff,
  IconCloud, IconRefresh, IconBell, IconPlus, IconSettings, IconDownload, IconDatabase,
  IconLogout, IconHeart, IconClipboard, IconChevronRight, IconCheck, IconAlert, IconFilter,
} from './ui';

const today = todayISO();

// ------------------------------------------------------------------- Login
export function LoginScreen() {
  const { login, instantUnlock, openModal } = useApp();
  const [wid, setWid] = useState('HW-1042');
  const [pin, setPin] = useState('');

  const press = (d: string) => setPin((p) => (p.length >= 4 ? p : p + d));
  const back = () => setPin((p) => p.slice(0, -1));
  const submit = () => { login(wid, pin); };

  return (
    <div className="login">
      <div className="login-brand">
        <div className="login-logo"><IconHeart size={30} /></div>
        <h1>Smart Health Assistant</h1>
        <p>Offline-first clinical records for community health workers</p>
      </div>
      <div className="login-card">
        <label className="field">
          <span className="field-label">Health Worker ID</span>
          <input className="input" value={wid} onChange={(e) => setWid(e.target.value)} />
        </label>
        <div className="field">
          <span className="field-label">Enter PIN</span>
          <div className="pin-dots">
            {[0, 1, 2, 3].map((i) => <span key={i} className={`pin-dot ${pin[i] ? 'on' : ''}`}>{pin[i] ? '•' : ''}</span>)}
          </div>
        </div>
        <div className="keypad">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => <button key={d} className="key" onClick={() => press(d)}>{d}</button>)}
          <button className="key key-ghost" onClick={() => openModal('createWorker')}>New</button>
          <button className="key" onClick={() => press('0')}>0</button>
          <button className="key key-ghost" onClick={back}>⌫</button>
        </div>
        <button className="btn btn-primary btn-block" onClick={submit}>Unlock</button>
        <div className="login-links">
          <button className="link" onClick={() => openModal('forgotPin')}>Forgot PIN?</button>
          <button className="link" onClick={instantUnlock}>Instant Unlock (Demo)</button>
        </div>
        <div className="demo-hint">Demo credentials — ID: <b>HW-1042</b> · PIN: <b>1234</b></div>
      </div>
    </div>
  );
}

// --------------------------------------------------------------- Dashboard
export function DashboardScreen() {
  const { db, worker, navigate, openModal, lock, runSync, syncing } = useApp();
  const pending = pendingCount(db);
  const seenToday = db.visits.filter((v) => v.date === today).length;
  const followToday = db.followUps.filter((f) => f.date === today && f.status === 'Scheduled').length;
  const overdue = db.followUps.filter((f) => f.status === 'Overdue' || (f.date < today && f.status === 'Scheduled')).length;
  const activeMeds = db.meds.filter((m) => m.status === 'Active').length;
  const recent = [...db.patients].sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1)).slice(0, 5);

  const stats = [
    { label: 'Total Patients', value: db.patients.length, icon: <IconUsers size={18} />, tone: 'teal' },
    { label: 'Seen Today', value: seenToday, icon: <IconClipboard size={18} />, tone: 'blue' },
    { label: 'Follow-ups Today', value: followToday, icon: <IconCalendar size={18} />, tone: 'amber', badge: overdue ? `${overdue} overdue` : undefined },
    { label: 'Active Medications', value: activeMeds, icon: <IconPill size={18} />, tone: 'green' },
    { label: 'Pending Sync', value: pending, icon: <IconCloud size={18} />, tone: 'slate' },
  ];

  const actions = [
    { label: 'Add Patient', icon: <IconUserPlus size={24} />, onClick: () => openModal('addPatient') },
    { label: 'Patient Records', icon: <IconUsers size={24} />, onClick: () => navigate('directory') },
    { label: 'Record Symptoms', icon: <IconStethoscope size={24} />, onClick: () => navigate('directory') },
    { label: 'Record Vitals', icon: <IconActivity size={24} />, onClick: () => navigate('directory') },
    { label: 'Medications', icon: <IconPill size={24} />, onClick: () => navigate('directory') },
    { label: 'Follow-ups', icon: <IconCalendar size={24} />, onClick: () => navigate('reminders') },
    { label: 'Reports', icon: <IconFile size={24} />, onClick: () => navigate('reports') },
    { label: 'Sync Center', icon: <IconRefresh size={24} />, onClick: () => navigate('sync') },
  ];

  return (
    <div className="screen">
      <div className="dash-header">
        <div className="who">
          <Avatar name={worker.name} size={40} />
          <div>
            <b>{worker.name}</b>
            <div className="muted">{worker.role} · {worker.facility}</div>
          </div>
        </div>
        <div className="hdr-actions">
          <span className="offline-pill"><IconWifiOff size={13} /> Offline · Local</span>
          <button className="icon-btn" onClick={() => navigate('directory')} aria-label="Search"><IconSearch /></button>
          <button className="icon-btn" onClick={lock} aria-label="Lock"><IconLock /></button>
        </div>
      </div>

      <div className="stat-grid">
        {stats.map((s) => (
          <div key={s.label} className={`stat stat-${s.tone}`}>
            <div className="stat-ic">{s.icon}</div>
            <div className="stat-val">{s.value}</div>
            <div className="stat-label">{s.label}{s.badge && <span className="stat-badge">{s.badge}</span>}</div>
          </div>
        ))}
      </div>

      {pending > 0 && (
        <button className="sync-strip" onClick={() => (syncing ? null : runSync())}>
          <IconCloud size={18} />
          <span>{pending} record{pending > 1 ? 's' : ''} waiting to sync</span>
          <span className="sync-cta">{syncing ? 'Syncing…' : 'Sync Now'}</span>
        </button>
      )}

      <div className="section-label">Quick Actions</div>
      <div className="action-grid">
        {actions.map((a) => (
          <button key={a.label} className="action-tile" onClick={a.onClick}>
            <span className="action-ic">{a.icon}</span>
            <span className="action-label">{a.label}</span>
          </button>
        ))}
      </div>

      <div className="section-label">Today's Reminders & Overdue</div>
      <ReminderMini />

      <div className="section-label">Recent Patients</div>
      <div className="recent-list">
        {recent.map((p) => (
          <button key={p.patientId} className="recent-row" onClick={() => navigate('profile', p.patientId)}>
            <Avatar name={p.name} size={40} />
            <div className="recent-main">
              <b>{p.name}</b>
              <div className="muted">{p.patientId} · {p.age} yrs · {p.sex} · {p.community}</div>
            </div>
            <IconChevronRight size={18} />
          </button>
        ))}
      </div>
    </div>
  );
}

function ReminderMini() {
  const { db, navigate } = useApp();
  const items = db.followUps
    .filter((f) => (f.date <= today && f.status === 'Scheduled') || f.status === 'Overdue')
    .slice(0, 4);
  if (items.length === 0) return <p className="muted">No reminders due today.</p>;
  return (
    <div className="stack">
      {items.map((f) => {
        const p = db.patients.find((x) => x.patientId === f.patientId);
        return (
          <div key={f.followUpId} className="card compact">
            <div className="card-head">
              <b>{f.reason}</b>
              <Badge tone={f.status === 'Overdue' || f.date < today ? 'red' : 'amber'}>{f.status === 'Overdue' || f.date < today ? 'Overdue' : 'Today'}</Badge>
            </div>
            <div className="muted">{p?.name} · {f.date} · {f.time}</div>
            <button className="link" onClick={() => navigate('reminders')}>Open Reminders →</button>
          </div>
        );
      })}
    </div>
  );
}

// --------------------------------------------------------------- Directory
type AgeGroup = 'All' | 'Pediatric' | 'Youth' | 'Adult' | 'Senior';
export function DirectoryScreen() {
  const { db, navigate, openModal } = useApp();
  const [q, setQ] = useState('');
  const [sex, setSex] = useState<'All' | 'Male' | 'Female'>('All');
  const [age, setAge] = useState<AgeGroup>('All');
  const [community, setCommunity] = useState('All');
  const [status, setStatus] = useState<'All' | 'Active Meds' | 'Follow-up Due' | 'High Risk'>('All');
  const [sort, setSort] = useState<'recent' | 'name' | 'id' | 'registered'>('recent');
  const [detailed, setDetailed] = useState(true);

  const communities = useMemo(() => ['All', ...Array.from(new Set(db.patients.map((p) => p.community)))], [db.patients]);

  const inAge = (p: Patient) => {
    if (age === 'All') return true;
    if (age === 'Pediatric') return p.age < 5;
    if (age === 'Youth') return p.age >= 5 && p.age <= 18;
    if (age === 'Adult') return p.age >= 19 && p.age <= 59;
    return p.age >= 60;
  };
  const hasActiveMeds = (id: string) => db.meds.some((m) => m.patientId === id && m.status === 'Active');
  const hasFollowUp = (id: string) => db.followUps.some((f) => f.patientId === id && (f.status === 'Scheduled' || f.status === 'Overdue'));

  const list = useMemo(() => {
    let r = db.patients.filter((p) => {
      const s = q.trim().toLowerCase();
      const matchQ = !s || [p.name, p.patientId, p.phone, p.community].some((v) => v.toLowerCase().includes(s));
      const matchSex = sex === 'All' || p.sex === sex;
      const matchComm = community === 'All' || p.community === community;
      const matchStatus = status === 'All' || (status === 'Active Meds' && hasActiveMeds(p.patientId)) || (status === 'Follow-up Due' && hasFollowUp(p.patientId)) || (status === 'High Risk' && (p.allergies.some((a) => a !== 'None') || p.medicalConditions.some((c) => c !== 'None')));
      return matchQ && matchSex && inAge(p) && matchComm && matchStatus;
    });
    r = [...r].sort((a, b) => {
      if (sort === 'name') return a.name.localeCompare(b.name);
      if (sort === 'id') return a.patientId.localeCompare(b.patientId);
      if (sort === 'registered') return a.registrationDate < b.registrationDate ? 1 : -1;
      return a.updatedAt < b.updatedAt ? 1 : -1;
    });
    return r;
  }, [db, q, sex, age, community, status, sort]);

  return (
    <div className="screen">
      <div className="dir-top">
        <div className="searchbar"><IconSearch size={18} /><input className="input" placeholder="Search name, ID, phone, community…" value={q} onChange={(e) => setQ(e.target.value)} /></div>
        <button className="btn btn-primary btn-icon" onClick={() => openModal('addPatient')}><IconPlus size={18} /></button>
      </div>

      <div className="filters">
        <div className="chip-group">
          {(['All', 'Male', 'Female'] as const).map((s) => <button key={s} className={`chip ${sex === s ? 'chip-on' : ''}`} onClick={() => setSex(s)}>{s}</button>)}
        </div>
        <div className="chip-group">
          {(['All', 'Pediatric', 'Youth', 'Adult', 'Senior'] as AgeGroup[]).map((a) => <button key={a} className={`chip ${age === a ? 'chip-on' : ''}`} onClick={() => setAge(a)}>{a}</button>)}
        </div>
        <div className="chip-group">
          {(['All', 'Active Meds', 'Follow-up Due', 'High Risk'] as const).map((s) => <button key={s} className={`chip ${status === s ? 'chip-on' : ''}`} onClick={() => setStatus(s)}>{s}</button>)}
        </div>
        <div className="chip-row">
          <select className="input input-sm" value={community} onChange={(e) => setCommunity(e.target.value)}>{communities.map((c) => <option key={c}>{c}</option>)}</select>
          <select className="input input-sm" value={sort} onChange={(e) => setSort(e.target.value as any)}>
            <option value="recent">Last activity</option><option value="name">Name A–Z</option><option value="id">Patient ID</option><option value="registered">Registered</option>
          </select>
          <button className="chip" onClick={() => setDetailed((d) => !d)}><IconFilter size={13} /> {detailed ? 'Compact' : 'Detailed'}</button>
        </div>
      </div>

      <div className="muted count-line">{list.length} patient{list.length !== 1 ? 's' : ''}</div>
      <div className="stack">
        {list.map((p) => (
          <div key={p.patientId} className="card patient-card">
            <div className="patient-row" onClick={() => navigate('profile', p.patientId)}>
              <Avatar name={p.name} size={44} />
              <div className="patient-main">
                <b>{p.name}</b>
                <div className="muted">{p.patientId} · {p.age} yrs · {p.sex} · {p.community}</div>
                {detailed && (
                  <div className="pill-row">
                    {p.allergies.filter((a) => a !== 'None').map((a) => <Badge key={a} tone="red">⚠ {a}</Badge>)}
                    {p.medicalConditions.filter((c) => c !== 'None').map((c) => <Badge key={c} tone="amber">{c}</Badge>)}
                    {hasActiveMeds(p.patientId) && <Badge tone="green">Active meds</Badge>}
                    {hasFollowUp(p.patientId) && <Badge tone="blue">Follow-up</Badge>}
                  </div>
                )}
              </div>
              <SyncBadge status={p.syncStatus} />
            </div>
            <div className="row-actions">
              <button className="btn btn-sm btn-ghost" onClick={() => openModal('visit', p.patientId)}>Add Visit</button>
              <button className="btn btn-sm btn-ghost" onClick={() => openModal('vitals', p.patientId)}>Record Vitals</button>
              <button className="btn btn-sm btn-primary" onClick={() => navigate('profile', p.patientId)}>View Profile</button>
            </div>
          </div>
        ))}
        {list.length === 0 && <p className="muted">No patients match your filters.</p>}
      </div>
    </div>
  );
}

// --------------------------------------------------------------- Reminders
export function RemindersScreen() {
  const { db, setFollowUpStatus, openModal, navigate } = useApp();
  const nameOf = (id: string) => db.patients.find((p) => p.patientId === id)?.name || id;
  const todayItems = db.followUps.filter((f) => f.date === today && f.status === 'Scheduled');
  const upcoming = db.followUps.filter((f) => f.date > today && f.status === 'Scheduled').sort((a, b) => a.date < b.date ? -1 : 1);
  const overdue = db.followUps.filter((f) => f.status === 'Overdue' || (f.date < today && f.status === 'Scheduled'));
  const activeMedsToday = db.meds.filter((m) => m.status === 'Active');

  const Queue = ({ title, items, tone }: any) => (
    <div className="stack">
      <div className="section-label">{title}</div>
      {items.length === 0 && <p className="muted">Nothing here.</p>}
      {items.map((f: any) => (
        <div key={f.followUpId} className="card compact">
          <div className="card-head"><b>{f.reason}</b><Badge tone={tone}>{followUpState(f, today)}</Badge></div>
          <div className="muted">{nameOf(f.patientId)} · {f.date} · {f.time}</div>
          {f.notes && <p className="note">{f.notes}</p>}
          <div className="row-actions">
            <button className="btn btn-sm btn-green" onClick={() => setFollowUpStatus(f.followUpId, 'Completed', window.prompt('Completion notes (optional):') || undefined)}><IconCheck size={14} /> Complete</button>
            <button className="btn btn-sm btn-primary" onClick={() => { setFollowUpStatus(f.followUpId, 'Completed', window.prompt('Completion notes (optional):') || undefined); openModal('visit', f.patientId); }}>Complete &amp; Start Visit</button>
            <button className="btn btn-sm btn-ghost" onClick={() => { setFollowUpStatus(f.followUpId, 'Cancelled'); openModal('followup', f.patientId); }}>Reschedule</button>
            <button className="btn btn-sm btn-red" onClick={() => setFollowUpStatus(f.followUpId, 'Cancelled')}>Cancel</button>
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <div className="screen">
      <div className="page-head">
        <h2><IconBell size={20} /> Reminders & Follow-ups</h2>
        <button className="btn btn-primary" onClick={() => openModal('followup')}><IconPlus size={16} /> Schedule</button>
      </div>
      <Queue title={`Today (${todayItems.length})`} items={todayItems} tone="amber" />
      <Queue title={`Overdue (${overdue.length})`} items={overdue} tone="red" />
      <Queue title={`Upcoming (${upcoming.length})`} items={upcoming} tone="blue" />

      <div className="section-label">Medications Due Today</div>
      <div className="stack">
        {activeMedsToday.map((m) => (
          <div key={m.medicationId} className="card compact">
            <div className="card-head"><b>{m.medicationName} {m.strength}</b><Badge tone="green">{m.frequency}</Badge></div>
            <div className="muted">{nameOf(m.patientId)} · {m.dose} · {m.route}</div>
            <button className="btn btn-sm btn-primary" onClick={() => { (window as any).__sha_medlog = m.medicationId; openModal('medLog'); }}>Log Dose</button>
          </div>
        ))}
        {activeMedsToday.length === 0 && <p className="muted">No active medications.</p>}
      </div>
    </div>
  );
}

// ----------------------------------------------------------------- Reports
export function ReportsScreen() {
  const { db, exportJSON, navigate } = useApp();
  const [from, setFrom] = useState(addDays(today, -30));
  const [to, setTo] = useState(today);
  const inRange = (d: string) => d >= from && d <= to;
  const visits = db.visits.filter((v) => inRange(v.date));
  const vitals = db.vitals.filter((v) => inRange(v.date));
  const completedFu = db.followUps.filter((f) => inRange(f.date) && f.status === 'Completed');
  const referrals = db.visits.filter((v) => inRange(v.date) && v.referral);
  const uniquePatients = new Set(visits.map((v) => v.patientId)).size;

  return (
    <div className="screen">
      <div className="page-head"><h2><IconFile size={20} /> Reports & Clinical Summary</h2></div>
      <div className="card">
        <div className="card-title">Date Range Activity Report</div>
        <div className="grid-2">
          <label className="field"><span className="field-label">From</span><input className="input" type="date" value={from} onChange={(e) => setFrom(e.target.value)} /></label>
          <label className="field"><span className="field-label">To</span><input className="input" type="date" value={to} onChange={(e) => setTo(e.target.value)} /></label>
        </div>
        <div className="report-stats">
          <div className="rstat"><b>{uniquePatients}</b><span>Patients attended</span></div>
          <div className="rstat"><b>{visits.length}</b><span>Visits logged</span></div>
          <div className="rstat"><b>{vitals.length}</b><span>Vitals recorded</span></div>
          <div className="rstat"><b>{completedFu.length}</b><span>Follow-ups completed</span></div>
          <div className="rstat"><b>{referrals.length}</b><span>Referrals initiated</span></div>
        </div>
      </div>

      <div className="section-label">Recent Visits</div>
      <div className="stack">
        {visits.slice(0, 10).map((v) => {
          const p = db.patients.find((x) => x.patientId === v.patientId);
          return (
            <button key={v.visitId} className="card compact visit-report" onClick={() => navigate('profile', v.patientId)}>
              <div className="card-head"><b>{p?.name}</b><span className="muted">{v.date}</span></div>
              <div className="muted">{v.complaint}</div>
            </button>
          );
        })}
        {visits.length === 0 && <p className="muted">No visits in this range.</p>}
      </div>

      <div className="section-label">Export Data</div>
      <div className="row-actions">
        <button className="btn btn-ghost" onClick={exportJSON}><IconDownload size={16} /> Export JSON Backup</button>
        <button className="btn btn-ghost" onClick={() => exportCSV(db)}><IconDownload size={16} /> Export Patients CSV</button>
        <button className="btn btn-primary" onClick={() => window.print()}><IconFile size={16} /> Print Report</button>
      </div>
    </div>
  );
}

function exportCSV(db: any) {
  const rows = [['Patient ID', 'Name', 'Sex', 'Age', 'Phone', 'Community', 'Allergies', 'Conditions']];
  db.patients.forEach((p: Patient) => rows.push([p.patientId, p.name, p.sex, String(p.age), p.phone, p.community, p.allergies.join('|'), p.medicalConditions.join('|')]));
  const NL = String.fromCharCode(10);
  const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join(NL);
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
  const a = document.createElement('a'); a.href = url; a.download = `patients-${todayISO()}.csv`; a.click(); URL.revokeObjectURL(url);
}

// ----------------------------------------------------------------- Settings
export function SettingsScreen() {
  const { worker, db, changePin, setAutoLogout, resetDemo, exportJSON, importJSON, lock, openModal, toast } = useApp();
  const [fileTxt, setFileTxt] = useState('');
  const onFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]; if (!f) return;
    const r = new FileReader(); r.onload = () => setFileTxt(String(r.result)); r.readAsText(f);
  };
  return (
    <div className="screen">
      <div className="page-head"><h2><IconSettings size={20} /> Settings & Security</h2></div>
      <div className="card">
        <div className="card-title">Health Worker Profile</div>
        <div className="kv"><span>Name</span><b>{worker.name}</b></div>
        <div className="kv"><span>Worker ID</span><b>{worker.userId}</b></div>
        <div className="kv"><span>Role</span><b>{worker.role}</b></div>
        <div className="kv"><span>Facility</span><b>{worker.facility}</b></div>
        <div className="kv"><span>Department</span><b>{worker.department}</b></div>
      </div>

      <div className="card">
        <div className="card-title"><IconShield size={16} /> Security & Access</div>
        <button className="btn btn-ghost btn-block" onClick={() => changePin('1234')}>Reset PIN to default (1234)</button>
        <label className="field"><span className="field-label">Auto-lock after inactivity</span>
          <select className="input" value={db.settings.autoLogoutMinutes} onChange={(e) => setAutoLogout(Number(e.target.value))}>
            <option value={0}>Never</option><option value={1}>1 minute</option><option value={5}>5 minutes</option><option value={15}>15 minutes</option><option value={30}>30 minutes</option>
          </select>
        </label>
        <button className="btn btn-ghost btn-block" onClick={lock}><IconLock size={16} /> Lock Session Now</button>
      </div>

      <div className="card">
        <div className="card-title"><IconDatabase size={16} /> Data Management</div>
        <div className="row-actions">
          <button className="btn btn-ghost" onClick={exportJSON}><IconDownload size={16} /> Backup (JSON)</button>
          <label className="btn btn-ghost file-btn"><IconRefresh size={16} /> Restore<input type="file" accept="application/json" onChange={onFile} hidden /></label>
          {fileTxt && <button className="btn btn-green" onClick={() => { if (importJSON(fileTxt)) setFileTxt(''); }}>Confirm Restore</button>}
        </div>
        <button className="btn btn-red btn-block" onClick={() => { if (confirm('Reset all local data to the prototype demo dataset?')) resetDemo(); }}><IconAlert size={16} /> Reset to Demo Data</button>
      </div>

      <div className="card">
        <div className="card-title">About & Clinical Disclaimer</div>
        <p className="note">Smart Health Assistant is an offline-first documentation and clinical decision-support tool for health workers. It records and organizes patient data, vital signs, medications, visits and follow-ups.</p>
        <p className="note"><b>This application does NOT provide autonomous diagnosis or automated prescriptions.</b> All reference-range indicators are prompts for qualified clinical review only.</p>
        <div className="muted">Version 1.0 · Prototype · Local storage engine</div>
      </div>
    </div>
  );
}

// -------------------------------------------------------------------- Sync
export function SyncScreen() {
  const { db, runSync, syncing } = useApp();
  const pending = pendingCount(db);
  const last = db.settings.lastSync ? new Date(db.settings.lastSync).toLocaleString() : 'Never';
  const groups = [
    { label: 'Patients', arr: db.patients }, { label: 'Vitals', arr: db.vitals },
    { label: 'Medications', arr: db.meds }, { label: 'Symptoms', arr: db.symptoms },
    { label: 'Visits', arr: db.visits }, { label: 'Follow-ups', arr: db.followUps },
  ];
  return (
    <div className="screen">
      <div className="page-head"><h2><IconCloud size={20} /> Synchronization Hub</h2></div>
      <div className="card sync-card">
        <div className="kv"><span>Connection</span><b><span className="offline-pill"><IconWifiOff size={13} /> Offline Mode</span></b></div>
        <div className="kv"><span>Last synchronization</span><b>{last}</b></div>
        <div className="kv"><span>Records waiting to sync</span><b>{pending}</b></div>
        <button className="btn btn-primary btn-block" disabled={syncing || pending === 0} onClick={runSync}>
          <IconRefresh size={16} /> {syncing ? 'Syncing…' : pending === 0 ? 'All Records Synced' : 'Sync Now'}
        </button>
        {syncing && <div className="progress"><div className="progress-bar" /></div>}
      </div>
      <div className="section-label">Queued Records</div>
      <div className="stack">
        {groups.map((g) => {
          const n = g.arr.filter((r: any) => r.syncStatus !== 'Synced').length;
          return <div key={g.label} className="card compact"><div className="card-head"><b>{g.label}</b><Badge tone={n ? 'amber' : 'green'}>{n ? `${n} pending` : 'Synced'}</Badge></div></div>;
        })}
      </div>
      <p className="note">Sync securely packages local records with a checksum and pushes them to the district server when connectivity is available (simulated in this prototype).</p>
    </div>
  );
}