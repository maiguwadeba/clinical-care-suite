import React from 'react';

// Inline SVG icon set (flat medical iconography). No icon libraries.
type P = { size?: number; className?: string };
const S = (size = 22) => ({
  width: size, height: size, viewBox: '0 0 24 24', fill: 'none',
  stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
});

export const IconHeart = ({ size, className }: P) => (<svg {...S(size)} className={className}><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.29 1.51 4.04 3 5.5l7 7Z" /><path d="M3.22 12H9.5l.5-1 2 4.5 2-7 1.5 3.5h5.27" /></svg>);
export const IconStethoscope = ({ size, className }: P) => (<svg {...S(size)} className={className}><path d="M4.8 2.3A.3.3 0 1 0 5 2H4a2 2 0 0 0-2 2v5a6 6 0 0 0 6 6 6 6 0 0 0 6-6V4a2 2 0 0 0-2-2h-1a.2.2 0 1 0 .3.3" /><path d="M8 15v1a6 6 0 0 0 6 6 6 6 0 0 0 6-6v-4" /><circle cx="20" cy="10" r="2" /></svg>);
export const IconPill = ({ size, className }: P) => (<svg {...S(size)} className={className}><path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z" /><path d="m8.5 8.5 7 7" /></svg>);
export const IconCalendar = ({ size, className }: P) => (<svg {...S(size)} className={className}><rect width="18" height="18" x="3" y="4" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" /></svg>);
export const IconFile = ({ size, className }: P) => (<svg {...S(size)} className={className}><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" /><path d="M14 2v5h5M9 13h6M9 17h6" /></svg>);
export const IconUserPlus = ({ size, className }: P) => (<svg {...S(size)} className={className}><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M19 8v6M22 11h-6" /></svg>);
export const IconUsers = ({ size, className }: P) => (<svg {...S(size)} className={className}><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></svg>);
export const IconSearch = ({ size, className }: P) => (<svg {...S(size)} className={className}><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /></svg>);
export const IconShield = ({ size, className }: P) => (<svg {...S(size)} className={className}><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1Z" /><path d="m9 12 2 2 4-4" /></svg>);
export const IconAlert = ({ size, className }: P) => (<svg {...S(size)} className={className}><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" /><path d="M12 9v4M12 17h.01" /></svg>);
export const IconPrinter = ({ size, className }: P) => (<svg {...S(size)} className={className}><path d="M6 9V2h12v7" /><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" /><rect width="12" height="8" x="6" y="14" /></svg>);
export const IconDownload = ({ size, className }: P) => (<svg {...S(size)} className={className}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><path d="M7 10l5 5 5-5M12 15V3" /></svg>);
export const IconRefresh = ({ size, className }: P) => (<svg {...S(size)} className={className}><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" /><path d="M21 3v5h-5M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" /><path d="M8 16H3v5" /></svg>);
export const IconLock = ({ size, className }: P) => (<svg {...S(size)} className={className}><rect width="18" height="11" x="3" y="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></svg>);
export const IconHome = ({ size, className }: P) => (<svg {...S(size)} className={className}><path d="M3 9.5 12 3l9 6.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1Z" /></svg>);
export const IconSettings = ({ size, className }: P) => (<svg {...S(size)} className={className}><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-2.82 1.17V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 8 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 3.6 15H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.6h.09A1.65 1.65 0 0 0 11 3.09V3a2 2 0 0 1 4 0v.09A1.65 1.65 0 0 0 16 4.6l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 21 9v.09a2 2 0 0 1 0 4Z" /></svg>);
export const IconBell = ({ size, className }: P) => (<svg {...S(size)} className={className}><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" /></svg>);
export const IconPlus = ({ size, className }: P) => (<svg {...S(size)} className={className}><path d="M12 5v14M5 12h14" /></svg>);
export const IconX = ({ size, className }: P) => (<svg {...S(size)} className={className}><path d="M18 6 6 18M6 6l12 12" /></svg>);
export const IconChevronLeft = ({ size, className }: P) => (<svg {...S(size)} className={className}><path d="m15 18-6-6 6-6" /></svg>);
export const IconChevronRight = ({ size, className }: P) => (<svg {...S(size)} className={className}><path d="m9 18 6-6-6-6" /></svg>);
export const IconActivity = ({ size, className }: P) => (<svg {...S(size)} className={className}><path d="M22 12h-4l-3 9L9 3l-3 9H2" /></svg>);
export const IconCheck = ({ size, className }: P) => (<svg {...S(size)} className={className}><path d="M20 6 9 17l-5-5" /></svg>);
export const IconWifiOff = ({ size, className }: P) => (<svg {...S(size)} className={className}><path d="m2 2 20 20M8.5 16.5a5 5 0 0 1 7 0M5 12.9a10 10 0 0 1 5.2-2.7M2 8.8a15 15 0 0 1 4.2-2.4M22 8.8a15 15 0 0 0-4.2-2.4M19 12.9a10 10 0 0 0-2.3-1.7M12 20h.01" /></svg>);
export const IconCloud = ({ size, className }: P) => (<svg {...S(size)} className={className}><path d="M17.5 19a4.5 4.5 0 1 0-.4-8.98A6 6 0 1 0 6 16.9" /><path d="m9 15 3-3 3 3M12 12v9" /></svg>);
export const IconDatabase = ({ size, className }: P) => (<svg {...S(size)} className={className}><ellipse cx="12" cy="5" rx="9" ry="3" /><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5M3 12c0 1.66 4 3 9 3s9-1.34 9-3" /></svg>);
export const IconLogout = ({ size, className }: P) => (<svg {...S(size)} className={className}><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" /></svg>);
export const IconPhone = ({ size, className }: P) => (<svg {...S(size)} className={className}><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.9.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92Z" /></svg>);
export const IconThermometer = ({ size, className }: P) => (<svg {...S(size)} className={className}><path d="M14 4v10.54a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0Z" /></svg>);
export const IconClipboard = ({ size, className }: P) => (<svg {...S(size)} className={className}><rect width="8" height="4" x="8" y="2" rx="1" /><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" /><path d="M9 12h6M9 16h6" /></svg>);
export const IconFilter = ({ size, className }: P) => (<svg {...S(size)} className={className}><path d="M22 3H2l8 9.46V19l4 2v-8.54Z" /></svg>);

export function Badge({ tone, children }: { tone: 'teal' | 'amber' | 'red' | 'green' | 'slate' | 'blue'; children: React.ReactNode }) {
  return <span className={`badge badge-${tone}`}>{children}</span>;
}

export function SyncBadge({ status }: { status: string }) {
  const tone = status === 'Synced' ? 'green' : status === 'Pending Sync' ? 'amber' : status === 'Sync Failed' ? 'red' : 'slate';
  return <Badge tone={tone as any}>{status}</Badge>;
}

export function initials(name: string): string {
  return name.split(' ').map((w) => w[0]).filter(Boolean).slice(0, 2).join('').toUpperCase();
}

export function Avatar({ name, size = 44 }: { name: string; size?: number }) {
  return (
    <div className="avatar" style={{ width: size, height: size, fontSize: size * 0.4 }}>
      {initials(name)}
    </div>
  );
}

export function Modal({ title, onClose, children, wide }: { title: string; onClose: () => void; children: React.ReactNode; wide?: boolean }) {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className={`modal ${wide ? 'modal-wide' : ''}`} onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h3>{title}</h3>
          <button className="icon-btn" onClick={onClose} aria-label="Close"><IconX size={20} /></button>
        </div>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  );
}

export function Field({ label, children, required }: { label: string; children: React.ReactNode; required?: boolean }) {
  return (
    <label className="field">
      <span className="field-label">{label}{required && <em className="req">*</em>}</span>
      {children}
    </label>
  );
}
