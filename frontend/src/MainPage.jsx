import React, { useEffect, useState } from 'react';
import './MainPage.css';
import { fetchDevices, fetchUsers, fetchUserProfile } from './api';

// ─── Helpers ───────────────────────────────────────────────────────────────────
const formatBytes = (bytes) => {
  if (!bytes || bytes === 0) return '0 B';
  const sizes = ['B','KB','MB','GB','TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return `${(bytes / Math.pow(1024, i)).toFixed(1)} ${sizes[i]}`;
};
const formatTime = (ts) => {
  if (!ts || ts === 0) return '—';
  return new Date(ts * 1000).toLocaleString();
};
const StatusBadge = ({ ok, labelOn = 'Enabled', labelOff = 'Disabled' }) => (
  <span className={`up-badge ${ok ? 'up-badge-on' : 'up-badge-off'}`}>
    {ok ? labelOn : labelOff}
  </span>
);

// ─── Add User Modal ────────────────────────────────────────────────────────────
function AddUserModal({ onCancel, onSave }) {
  const [tab, setTab]             = useState('single');
  const [accountName, setAccount] = useState('');
  const [username, setUsername]   = useState('');
  const [email, setEmail]         = useState('');
  const [password, setPassword]   = useState('');
  const [confirmPw, setConfirm]   = useState('');
  const [policy, setPolicy]       = useState('none');
  const [formError, setError]     = useState('');

  const genRandom = () => {
    const c = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789!@#$';
    const p = Array.from({ length: 12 }, () => c[Math.floor(Math.random() * c.length)]).join('');
    setPassword(p); setConfirm(p);
  };
  const handleSubmit = () => {
    setError('');
    if (!username.trim())       { setError('Username is required.');              return; }
    if (!password)              { setError('Password is required.');              return; }
    if (password !== confirmPw) { setError('Passwords do not match.');            return; }
    if (password.length < 6)   { setError('Password must be at least 6 chars.'); return; }
    onSave({ accountName, username, email, password });
  };

  return (
    <div className="mu-overlay" onClick={(e) => e.target === e.currentTarget && onCancel()}>
      <div className="mu-dialog">
        <div className="mu-header">
          <div className="mu-header-left">
            <span className="mu-header-icon">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
            </span>
            <h2 className="mu-title">Add user</h2>
          </div>
          <button type="button" className="mu-close" onClick={onCancel}>✕</button>
        </div>
        <div className="mu-tabs">
          <button type="button" className={`mu-tab${tab === 'single' ? ' mu-tab-active' : ''}`} onClick={() => setTab('single')}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
            Single
          </button>
          <button type="button" className={`mu-tab${tab === 'multiple' ? ' mu-tab-active' : ''}`} onClick={() => setTab('multiple')}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
            Multiple
          </button>
        </div>
        <div className="mu-body">
          {tab === 'multiple' ? (
            <div className="mu-multi-msg">Bulk user import is not yet available.</div>
          ) : (
            <div className="mu-form">
              <div className="mu-row">
                <label className="mu-label">Account Name:</label>
                <div className="mu-input-wrap">
                  <input className="mu-input" type="text" value={accountName} onChange={e => setAccount(e.target.value)} placeholder="Account Name (Optional)" />
                </div>
              </div>
              <div className="mu-row">
                <label className="mu-label">Username:</label>
                <div className="mu-input-wrap mu-input-with-help">
                  <input className="mu-input" type="text" value={username} onChange={e => setUsername(e.target.value)} placeholder="Username" />
                  <span className="mu-help" title="The username used to log in">?</span>
                </div>
              </div>
              <div className="mu-row">
                <label className="mu-label">
                  Password:
                  <button type="button" className="mu-random-btn" onClick={genRandom}>
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                    Random
                  </button>
                </label>
                <div className="mu-input-wrap mu-input-with-help">
                  <div className="mu-pw-pair">
                    <input className="mu-input" type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Password" />
                    <input className="mu-input" type="password" value={confirmPw} onChange={e => setConfirm(e.target.value)} placeholder="Confirm password" />
                  </div>
                  <span className="mu-help" title="Minimum 6 characters">?</span>
                </div>
              </div>
              <div className="mu-row">
                <label className="mu-label">Email:</label>
                <div className="mu-input-wrap">
                  <input className="mu-input" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Email (Optional)" />
                </div>
              </div>
              <div className="mu-row">
                <label className="mu-label">Apply Policy:</label>
                <div className="mu-input-wrap">
                  <select className="mu-select" value={policy} onChange={e => setPolicy(e.target.value)}>
                    <option value="none">(none)</option>
                  </select>
                </div>
              </div>
              <div className="mu-section-title">Storage Vault Provisioning</div>
              <div className="mu-row">
                <label className="mu-label">Mode:</label>
                <div className="mu-input-wrap">
                  <select className="mu-select">
                    <option>Provision Storage Vault automatically based on existing quota to this account / policy</option>
                  </select>
                </div>
              </div>
            </div>
          )}
          {formError && <p className="mu-error">{formError}</p>}
        </div>
        <div className="mu-footer">
          <button type="button" className="mu-btn mu-btn-cancel" onClick={onCancel}>Cancel</button>
          <button type="button" className="mu-btn mu-btn-submit" onClick={handleSubmit}>Add user</button>
        </div>
      </div>
    </div>
  );
}

// ─── Protected Item Detail ─────────────────────────────────────────────────────
function ProtectedItemDetail({ item, onBack }) {
  const job      = item.Statistics?.LastBackupJob;
  const hasJob   = !!job?.GUID;
  const includes = Object.entries(item.EngineProps || {})
    .filter(([k]) => k.startsWith('INCLUDE'))
    .map(([, v]) => v);

  return (
    <div>
      {/* Breadcrumb */}
      <div className="up-breadcrumb">
        <button type="button" className="up-back-btn" onClick={onBack}>← Protected Items</button>
        <span className="up-breadcrumb-sep">›</span>
        <span className="up-breadcrumb-current">{item.Description}</span>
      </div>

      {/* Header card */}
      <div className="up-header">
        <div className="pi-avatar">🗂</div>
        <div className="up-header-info">
          <div className="up-name">{item.Description}</div>
          <div className="up-username">Owner: {item._ownerUsername}</div>
        </div>
        <div className="up-header-badges">
          <StatusBadge
            ok={hasJob && job.Status === 5000}
            labelOn="Last: Success"
            labelOff={hasJob ? 'Last: Failed' : 'Never Run'}
          />
        </div>
      </div>

      {/* Details */}
      <div className="pi-detail-grid">

        {/* Info */}
        <div className="pi-detail-card">
          <div className="pi-detail-card-title">Details</div>
          <table className="up-table">
            <tbody>
              <tr><td className="up-td-label">Description</td><td>{item.Description}</td></tr>
              <tr><td className="up-td-label">Engine</td><td>{item.Engine}</td></tr>
              <tr><td className="up-td-label">Owner</td><td>{item._ownerUsername}</td></tr>
              <tr><td className="up-td-label">Device ID</td><td><span className="up-mono">{item.OwnerDevice}</span></td></tr>
              <tr><td className="up-td-label">Created</td><td>{formatTime(item.CreateTime)}</td></tr>
              <tr><td className="up-td-label">Modified</td><td>{formatTime(item.ModifyTime)}</td></tr>
              <tr><td className="up-td-label">Source ID</td><td><span className="up-mono">{item.id}</span></td></tr>
            </tbody>
          </table>
        </div>

        {/* Included paths */}
        <div className="pi-detail-card">
          <div className="pi-detail-card-title">Included Paths</div>
          {includes.length === 0
            ? <p className="up-empty-dest">No paths configured.</p>
            : (
              <div className="up-path-list">
                {includes.map((p, i) => (
                  <div key={i} className="up-path-tag">📁 {p}</div>
                ))}
              </div>
            )
          }
        </div>

        {/* Last job */}
        {hasJob && (
          <div className="pi-detail-card pi-detail-card-full">
            <div className="pi-detail-card-title">Last Backup Job</div>
            <div className="up-card-stats" style={{ gridTemplateColumns: 'repeat(4,1fr)' }}>
              <div className="up-stat"><span>Status</span><strong><StatusBadge ok={job.Status === 5000} labelOn="Success" labelOff="Failed" /></strong></div>
              <div className="up-stat"><span>Start</span><strong>{formatTime(job.StartTime)}</strong></div>
              <div className="up-stat"><span>End</span><strong>{formatTime(job.EndTime)}</strong></div>
              <div className="up-stat"><span>Duration</span><strong>{job.EndTime - job.StartTime}s</strong></div>
              <div className="up-stat"><span>Total Files</span><strong>{job.TotalFiles}</strong></div>
              <div className="up-stat"><span>Directories</span><strong>{job.TotalDirectories}</strong></div>
              <div className="up-stat"><span>Total Size</span><strong>{formatBytes(job.TotalSize)}</strong></div>
              <div className="up-stat"><span>Uploaded</span><strong>{formatBytes(job.UploadSize)}</strong></div>
              <div className="up-stat"><span>Downloaded</span><strong>{formatBytes(job.DownloadSize)}</strong></div>
              <div className="up-stat"><span>Client Ver.</span><strong>{job.ClientVersion}</strong></div>
              <div className="up-stat"><span>Destination</span><strong className="up-mono" style={{ fontSize: 10 }}>{job.DestinationGUID}</strong></div>
              <div className="up-stat"><span>Retry Count</span><strong>{job.RetryCount}</strong></div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}



// ─── Protected Item Detail View (inside modal) ─────────────────────────────────
function DetailView({ item }) {
  const [activeSection, setActiveSection] = useState(null); // null | 'backup' | 'storage'
  const [backupType,    setBackupType]    = useState('');
  const [storageDest,   setStorageDest]   = useState('');
  const [storagePath,   setStoragePath]   = useState('');

  const BACKUP_TYPES = [
    { id: 'files',      icon: '📁', label: 'Files & Folders' },
    { id: 'mysql',      icon: '🐬', label: 'MySQL'           },
    { id: 'mssql',      icon: '🗃',  label: 'Microsoft SQL'   },
    { id: 'mongodb',    icon: '🍃', label: 'MongoDB'         },
    { id: 'postgresql', icon: '🐘', label: 'PostgreSQL'      },
    { id: 'vss',        icon: '🪟', label: 'Windows VSS'     },
    { id: 'xtrabackup', icon: '⚡', label: 'Xtrabackup', tag: 'Percona' },
  ];

  const STORAGE_TYPES = [
    { id: 'local', icon: '💾', label: 'Local Disk',    placeholder: 'e.g. C:/Backups/'          },
    { id: 's3',    icon: '☁️', label: 'Amazon S3',     placeholder: 'e.g. my-backup-bucket'     },
    { id: 'sftp',  icon: '🔒', label: 'SFTP / SSH',    placeholder: 'e.g. backup.myserver.com'  },
    { id: 'ftp',   icon: '📡', label: 'FTP',           placeholder: 'e.g. ftp.myserver.com'     },
    { id: 'azure', icon: '🔷', label: 'Azure Blob',    placeholder: 'e.g. backups-container'    },
    { id: 'smb',   icon: '🖧',  label: 'SMB / Network', placeholder: 'e.g. //server/share'      },
  ];

  const selectedStorage = STORAGE_TYPES.find(s => s.id === storageDest);

  const toggle = (section) => setActiveSection(v => v === section ? null : section);

  return (
    <div className="pi-detail-inner">

      {/* ── Item Header with action buttons ── */}
      <div className="pi-detail-header">
        <div className="pi-avatar">🗂</div>
        <div style={{ flex: 1 }}>
          <div className="pi-detail-name">{item.Description}</div>
          <div className="pi-detail-sub">
            Owner: <strong>{item._ownerUsername}</strong>
            {item.Engine ? <> · {item.Engine}</> : null}
          </div>
        </div>

        {/* ── Two action buttons ── */}
        <div className="pi-header-actions">
          <button
            type="button"
            className={`pi-action-btn${activeSection === 'backup' ? ' pi-action-btn-active' : ''}`}
            onClick={() => toggle('backup')}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="3"/>
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>
            </svg>
            Customize
          </button>

          <button
            type="button"
            className={`pi-action-btn${activeSection === 'storage' ? ' pi-action-btn-active' : ''}`}
            onClick={() => toggle('storage')}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <ellipse cx="12" cy="5" rx="9" ry="3"/>
              <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/>
              <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>
            </svg>
            Storage Location
          </button>
        </div>
      </div>

      {/* ── Section: Backup Types ── */}
      {activeSection === 'backup' && (
        <div className="pi-section">
          <div className="pi-section-head">
            <div className="pi-section-title">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>
              </svg>
              Types of Backup
            </div>
            <span className="pi-section-sub">Select the type of data to back up</span>
          </div>

          <div className="pi-type-grid">
            {BACKUP_TYPES.map(bt => (
              <button
                key={bt.id}
                type="button"
                className={`pi-type-card${backupType === bt.id ? ' pi-type-card-active' : ''}`}
                onClick={() => setBackupType(bt.id)}
              >
                <span className="pi-type-icon">{bt.icon}</span>
                <span className="pi-type-label">{bt.label}</span>
                {bt.tag && <span className="pi-type-tag">{bt.tag}</span>}
                {backupType === bt.id && <span className="pi-type-check">✓</span>}
              </button>
            ))}
          </div>

          {backupType && (
            <div className="pi-section-footer">
              <span className="pi-selected-info">
                Selected: <strong>{BACKUP_TYPES.find(b => b.id === backupType)?.label}</strong>
              </span>
              <button type="button" className="pi-next-btn" onClick={() => setActiveSection('storage')}>
                Next: Storage Location
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
              </button>
            </div>
          )}
        </div>
      )}

      {/* ── Section: Storage Location ── */}
      {activeSection === 'storage' && (
        <div className="pi-section">
          <div className="pi-section-head">
            <div className="pi-section-title">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <ellipse cx="12" cy="5" rx="9" ry="3"/>
                <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/>
                <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>
              </svg>
              Storage Location
            </div>
            <span className="pi-section-sub">Choose where to store the backup data</span>
          </div>

          <div className="pi-type-grid">
            {STORAGE_TYPES.map(st => (
              <button
                key={st.id}
                type="button"
                className={`pi-type-card${storageDest === st.id ? ' pi-type-card-active' : ''}`}
                onClick={() => { setStorageDest(st.id); setStoragePath(''); }}
              >
                <span className="pi-type-icon">{st.icon}</span>
                <span className="pi-type-label">{st.label}</span>
                {storageDest === st.id && <span className="pi-type-check">✓</span>}
              </button>
            ))}
          </div>

          {selectedStorage && (
            <div className="pi-path-row">
              <label className="pi-path-label">{selectedStorage.label} path</label>
              <input
                type="text"
                className="mu-input"
                placeholder={selectedStorage.placeholder}
                value={storagePath}
                onChange={e => setStoragePath(e.target.value)}
              />
            </div>
          )}

          {storageDest && (
            <div className="pi-section-footer">
              <span className="pi-selected-info">
                Selected: <strong>{selectedStorage?.label}</strong>
                {storagePath && <> — <span className="up-mono">{storagePath}</span></>}
              </span>
              <button type="button" className="mu-btn mu-btn-submit" onClick={() => alert('Settings saved!')}>
                Save Settings
              </button>
            </div>
          )}
        </div>
      )}

    </div>
  );
}

// ─── Customize Wizard (inside modal) ──────────────────────────────────────────
function CustomizeWizard({ onClose }) {
  const [step,        setStep]        = useState(1);
  const [backupType,  setBackupType]  = useState('');
  const [storageDest, setStorageDest] = useState('');
  const [storagePath, setStoragePath] = useState('');

  const BACKUP_TYPES = [
    { id: 'files',      icon: '📁', label: 'Files & Folders', desc: 'Files and directories from the filesystem' },
    { id: 'mysql',      icon: '🐬', label: 'MySQL',           desc: 'MySQL / MariaDB databases'                },
    { id: 'mssql',      icon: '🗃',  label: 'Microsoft SQL',   desc: 'Microsoft SQL Server databases'           },
    { id: 'mongodb',    icon: '🍃', label: 'MongoDB',         desc: 'MongoDB collections and databases'        },
    { id: 'postgresql', icon: '🐘', label: 'PostgreSQL',      desc: 'PostgreSQL databases'                     },
    { id: 'vss',        icon: '🪟', label: 'Windows VSS',     desc: 'Volume Shadow Copy Service snapshots'     },
    { id: 'xtrabackup', icon: '⚡', label: 'Xtrabackup',      desc: 'Percona XtraBackup — fast hot MySQL backup', tag: 'Percona' },
  ];

  const STORAGE_TYPES = [
    { id: 'local', icon: '💾', label: 'Local Disk',     placeholder: 'e.g. C:/Backups/'         },
    { id: 's3',    icon: '☁️', label: 'Amazon S3',      placeholder: 'e.g. my-backup-bucket'    },
    { id: 'sftp',  icon: '🔒', label: 'SFTP / SSH',     placeholder: 'e.g. backup.example.com'  },
    { id: 'ftp',   icon: '📡', label: 'FTP',            placeholder: 'e.g. ftp.example.com'     },
    { id: 'azure', icon: '🔷', label: 'Azure Blob',     placeholder: 'e.g. backups-container'   },
    { id: 'smb',   icon: '🖧',  label: 'SMB / Network',  placeholder: 'e.g. //server/share'     },
  ];

  const selectedStorage = STORAGE_TYPES.find(s => s.id === storageDest);

  return (
    <div className="cw-wrap">

      {/* Step indicator */}
      <div className="cw-steps">
        <div className={`cw-step ${step >= 1 ? 'cw-step-active' : ''}`}>
          <div className="cw-step-num">1</div>
          <div className="cw-step-label">Backup Type</div>
        </div>
        <div className={`cw-step-line ${step >= 2 ? 'cw-step-line-done' : ''}`} />
        <div className={`cw-step ${step >= 2 ? 'cw-step-active' : ''}`}>
          <div className="cw-step-num">2</div>
          <div className="cw-step-label">Storage Location</div>
        </div>
      </div>

      {/* ── Step 1: Backup Type ── */}
      {step === 1 && (
        <div className="cw-section">
          <div className="cw-section-title">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>
            </svg>
            Types of Backup
          </div>
          <p className="cw-section-sub">Select the type of data you want to back up</p>

          <div className="cw-grid">
            {BACKUP_TYPES.map(bt => (
              <button
                key={bt.id}
                type="button"
                className={`cw-card ${backupType === bt.id ? 'cw-card-active' : ''}`}
                onClick={() => setBackupType(bt.id)}
              >
                <span className="cw-card-icon">{bt.icon}</span>
                <div className="cw-card-body">
                  <div className="cw-card-label">
                    {bt.label}
                    {bt.tag && <span className="cw-card-tag">{bt.tag}</span>}
                  </div>
                  <div className="cw-card-desc">{bt.desc}</div>
                </div>
                {backupType === bt.id && (
                  <span className="cw-check">✓</span>
                )}
              </button>
            ))}
          </div>

          <div className="cw-footer">
            <button type="button" className="mu-btn mu-btn-cancel" onClick={onClose}>Cancel</button>
            <button
              type="button"
              className="mu-btn mu-btn-submit"
              disabled={!backupType}
              style={{ opacity: backupType ? 1 : 0.45 }}
              onClick={() => setStep(2)}
            >
              Next: Storage Location
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{marginLeft:6}}><path d="M5 12h14M12 5l7 7-7 7"/></svg>
            </button>
          </div>
        </div>
      )}

      {/* ── Step 2: Storage Location ── */}
      {step === 2 && (
        <div className="cw-section">
          <div className="cw-section-title">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <ellipse cx="12" cy="5" rx="9" ry="3"/>
              <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/>
              <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>
            </svg>
            Storage Location
          </div>
          <p className="cw-section-sub">Choose where to store your backup data</p>

          <div className="cw-grid cw-grid-3">
            {STORAGE_TYPES.map(st => (
              <button
                key={st.id}
                type="button"
                className={`cw-card ${storageDest === st.id ? 'cw-card-active' : ''}`}
                onClick={() => { setStorageDest(st.id); setStoragePath(''); }}
              >
                <span className="cw-card-icon">{st.icon}</span>
                <div className="cw-card-body">
                  <div className="cw-card-label">{st.label}</div>
                </div>
                {storageDest === st.id && <span className="cw-check">✓</span>}
              </button>
            ))}
          </div>

          {selectedStorage && (
            <div className="cw-path-row">
              <label className="cw-path-label">{selectedStorage.label} path</label>
              <input
                type="text"
                className="mu-input"
                placeholder={selectedStorage.placeholder}
                value={storagePath}
                onChange={e => setStoragePath(e.target.value)}
              />
            </div>
          )}

          <div className="cw-footer">
            <button type="button" className="mu-btn mu-btn-cancel" onClick={() => setStep(1)}>
              ← Back
            </button>
            <button
              type="button"
              className="mu-btn mu-btn-submit"
              disabled={!storageDest}
              style={{ opacity: storageDest ? 1 : 0.45 }}
              onClick={() => { alert('Settings saved!'); onClose(); }}
            >
              Save Settings
            </button>
          </div>
        </div>
      )}

    </div>
  );
}

// ─── Protected Items Modal ─────────────────────────────────────────────────────
function ProtectedItemsModal({ onClose }) {
  const [items, setItems]             = useState([]);
  const [loading, setLoading]         = useState(true);
  const [error, setError]             = useState('');
  const [selected, setSelected]       = useState(null);
  const [showCustomize, setShowCustomize] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true); setError('');
        const users = await fetchUsers();
        console.log('[PI] Users fetched:', users.length, users.map(u => u.Username ?? u._key));
        const allItems = [];
        const errors = [];
        // Sequential fetching to avoid rate-limiting the Zmanda API
        for (const user of users) {
          const uname = user.Username ?? user._key;
          if (!uname) continue;
          try {
            const profile = await fetchUserProfile(uname);
            console.log(`[PI] Profile for ${uname}:`, profile ? Object.keys(profile) : 'null');
            if (profile?.Sources) {
              const srcs = Object.entries(profile.Sources);
              console.log(`[PI] Sources for ${uname}:`, srcs.length);
              srcs.forEach(([id, src]) => {
                allItems.push({ id, _ownerUsername: uname, ...src });
              });
            } else {
              console.warn(`[PI] No Sources for ${uname}`);
            }
          } catch(e) {
            console.error(`[PI] Failed profile for ${uname}:`, e.message);
            errors.push(`${uname}: ${e.message}`);
          }
        }
        console.log('[PI] Total items found:', allItems.length);
        if (allItems.length === 0 && errors.length > 0) {
          setError('Could not load profiles: ' + errors.slice(0,3).join('; '));
        }
        setItems(allItems);
      } catch (err) {
        setError(err.message || 'Failed to load protected items.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <div className="mu-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="mu-dialog pi-modal-dialog">

        {/* Header */}
        <div className="mu-header">
          <div className="mu-header-left">
            <span className="mu-header-icon">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M3 3h18v18H3z" rx="2"/><path d="M9 9h6M9 13h6M9 17h4"/>
              </svg>
            </span>
            {selected
              ? <>
                  <button type="button" className="pi-modal-back" onClick={() => setSelected(null)}>← Protected Items</button>
                  <span className="up-breadcrumb-sep">›</span>
                  <h2 className="mu-title">{selected.Description}</h2>
                </>
              : <h2 className="mu-title">Protected Items</h2>
            }
          </div>
          <div style={{display:'flex', alignItems:'center', gap:8}}>
            <button
              type="button"
              className={`pi-action-btn${showCustomize ? ' pi-action-btn-active' : ''}`}
              onClick={() => { setShowCustomize(v => !v); setSelected(null); }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="3"/>
                <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>
              </svg>
              Customize
            </button>
            <button type="button" className="mu-close" onClick={onClose}>✕</button>
          </div>
        </div>

        {/* Body */}
        <div className="pi-modal-body">

          {/* ── CUSTOMIZE WIZARD ── */}
          {showCustomize && (
            <CustomizeWizard onClose={() => setShowCustomize(false)} />
          )}

          {/* ── LIST VIEW ── */}
          {!showCustomize && !selected && (
            <>
              {loading && (
                <div style={{padding:'32px 0', textAlign:'center'}}>
                  <p className="up-loading">Fetching protected items from all users…</p>
                  <p style={{fontSize:11,color:'#9ab5d0',marginTop:6}}>This may take a moment — fetching each user profile</p>
                </div>
              )}
              {error   && <p className="up-error-msg" style={{margin:'16px 0'}}>{error}</p>}
              {!loading && items.length === 0 && !error && <p className="up-empty-dest" style={{padding:'20px 0'}}>No protected items found across any users.</p>}
              {items.length > 0 && (
                <table className="simple-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Name</th>
                      <th>Owner</th>
                      <th>Last Backup</th>
                      <th>Status</th>
                      <th>Size</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((item, i) => {
                      const job    = item.Statistics?.LastBackupJob;
                      const hasJob = !!job?.GUID;
                      return (
                        <tr key={item.id || i} className="user-row-clickable" onClick={() => setSelected(item)}>
                          <td>{i + 1}</td>
                          <td><span className="user-link">{item.Description}</span></td>
                          <td style={{fontSize:12,color:'#7a9bb5'}}>{item._ownerUsername}</td>
                          <td style={{fontSize:12}}>{hasJob ? formatTime(job.StartTime) : '—'}</td>
                          <td>
                            {hasJob
                              ? <StatusBadge ok={job.Status === 5000} labelOn="Success" labelOff="Failed" />
                              : <span className="up-badge up-badge-off">Never Run</span>
                            }
                          </td>
                          <td style={{fontSize:12}}>{hasJob ? formatBytes(job.TotalSize) : '—'}</td>
                          <td className="user-row-arrow">›</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </>
          )}

          {/* ── DETAIL VIEW ── */}
          {!showCustomize && selected && (
            <DetailView item={selected} />
          )}
        </div>

        {/* Footer */}
        <div className="mu-footer">
          {selected
            ? <button type="button" className="mu-btn mu-btn-cancel" onClick={() => setSelected(null)}>← Back to list</button>
            : <button type="button" className="mu-btn mu-btn-cancel" onClick={onClose}>Close</button>
          }
        </div>

      </div>
    </div>
  );
}

// ─── Protected Items Panel ─────────────────────────────────────────────────────
function ProtectedItemsPanel() {
  const [items, setItems]         = useState([]);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState('');
  const [selected, setSelected]   = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true); setError('');
        const users = await fetchUsers();
        const allItems = [];
        await Promise.all(
          users.map(async (user) => {
            const uname = user.Username ?? user._key;
            if (!uname) return;
            try {
              const profile = await fetchUserProfile(uname);
              if (profile?.Sources) {
                Object.entries(profile.Sources).forEach(([id, src]) => {
                  allItems.push({ id, _ownerUsername: uname, ...src });
                });
              }
            } catch {
              // skip users whose profile fails
            }
          })
        );
        setItems(allItems);
      } catch (err) {
        setError(err.message || 'Failed to load protected items.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (selected) {
    return <ProtectedItemDetail item={selected} onBack={() => setSelected(null)} />;
  }

  return (
    <div>
      <div className="users-header">
        <h3>Protected Items</h3>
        {!loading && <span className="users-hint">Click a row to view details</span>}
      </div>

      {loading && <p className="up-loading">Fetching protected items from all users…</p>}
      {error   && <p className="up-error-msg">{error}</p>}

      {!loading && items.length === 0 && (
        <p className="up-empty-dest">No protected items found across any users.</p>
      )}

      {items.length > 0 && (
        <table className="simple-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Name</th>
              <th>Owner</th>
              <th>Engine</th>
              <th>Last Backup</th>
              <th>Status</th>
              <th>Size</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {items.map((item, i) => {
              const job    = item.Statistics?.LastBackupJob;
              const hasJob = !!job?.GUID;
              return (
                <tr key={item.id || i} className="user-row-clickable" onClick={() => setSelected(item)}>
                  <td>{i + 1}</td>
                  <td><span className="user-link">{item.Description}</span></td>
                  <td>{item._ownerUsername}</td>
                  <td style={{ fontSize: 12, color: '#7a9bb5' }}>{item.Engine}</td>
                  <td style={{ fontSize: 12 }}>{hasJob ? formatTime(job.StartTime) : '—'}</td>
                  <td>
                    {hasJob
                      ? <StatusBadge ok={job.Status === 5000} labelOn="Success" labelOff="Failed" />
                      : <span className="up-badge up-badge-off">Never Run</span>
                    }
                  </td>
                  <td style={{ fontSize: 12 }}>{hasJob ? formatBytes(job.TotalSize) : '—'}</td>
                  <td className="user-row-arrow">›</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </div>
  );
}

// ─── User Profile Panel ────────────────────────────────────────────────────────
function UserProfilePanel({ targetUser, onBack }) {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');
  const [tab, setTab]         = useState('profile');

  useEffect(() => {
    setLoading(true); setError(''); setProfile(null); setTab('profile');
    fetchUserProfile(targetUser)
      .then(data => setProfile(data))
      .catch(err  => setError(err.message || 'Failed to load profile.'))
      .finally(()  => setLoading(false));
  }, [targetUser]);

  const sources      = profile?.Sources      ? Object.entries(profile.Sources).map(([id, v])      => ({ id, ...v })) : [];
  const destinations = profile?.Destinations ? Object.entries(profile.Destinations).map(([id, v]) => ({ id, ...v })) : [];
  const devices      = profile?.Devices      ? Object.entries(profile.Devices).map(([id, v])      => ({ id, ...v })) : [];
  const backupRules  = profile?.BackupRules  ? Object.entries(profile.BackupRules).map(([id, v])  => ({ id, ...v })) : [];
  const jobLogs      = sources.filter(s => s.Statistics?.LastBackupJob?.GUID).map(s => ({ sourceName: s.Description, ...s.Statistics.LastBackupJob }));

  const TABS = [
    { id: 'profile',  label: 'Profile'         },
    { id: 'sources',  label: 'Protected Items', count: sources.length      },
    { id: 'vaults',   label: 'Storage Vaults',  count: destinations.length },
    { id: 'devices',  label: 'Devices',         count: devices.length      },
    { id: 'policies', label: 'Policies'         },
    { id: 'joblogs',  label: 'Job Logs',        count: jobLogs.length      },
  ];

  return (
    <div>
      <div className="up-breadcrumb">
        <button type="button" className="up-back-btn" onClick={onBack}>← Users</button>
        <span className="up-breadcrumb-sep">›</span>
        <span className="up-breadcrumb-current">{targetUser}</span>
      </div>

      {loading && <p className="up-loading">Loading profile for <strong>{targetUser}</strong>…</p>}
      {error   && <p className="up-error-msg">{error}</p>}

      {profile && !loading && (
        <>
          <div className="up-header">
            <div className="up-avatar">{targetUser.charAt(0).toUpperCase()}</div>
            <div className="up-header-info">
              <div className="up-name">{profile.AccountName || targetUser}</div>
              <div className="up-username">@{profile.Username ?? targetUser}</div>
            </div>
            <div className="up-header-badges">
              <StatusBadge ok={!profile.IsSuspended} labelOn="Active"      labelOff="Suspended"   />
              <StatusBadge ok={profile.SendEmailReports} labelOn="Reports On" labelOff="Reports Off" />
            </div>
          </div>

          <div className="up-tabs">
            {TABS.map(t => (
              <button key={t.id} type="button" className={`up-tab${tab === t.id ? ' up-tab-active' : ''}`} onClick={() => setTab(t.id)}>
                {t.label}
                {t.count !== undefined && <span className="up-tab-count">{t.count}</span>}
              </button>
            ))}
          </div>

          <div className="up-tab-body">

            {tab === 'profile' && (
              <table className="up-table">
                <tbody>
                  {[
                    ['Username',       profile.Username ?? targetUser],
                    ['Account Name',   profile.AccountName || <em className="up-empty">Not set</em>],
                    ['Timezone',       profile.LocalTimezone || <em className="up-empty">Not set</em>],
                    ['Language',       profile.LanguageCode || <em className="up-empty">Not set</em>],
                    ['Organization ID',<span className="up-mono">{profile.OrganizationID || '—'}</span>],
                    ['Group ID',       profile.GroupID || <em className="up-empty">None</em>],
                    ['Created',        formatTime(profile.CreateTime)],
                    ['Status',         <StatusBadge ok={!profile.IsSuspended} labelOn="Active" labelOff="Suspended" />],
                    ['Email Reports',  <StatusBadge ok={profile.SendEmailReports} />],
                    ['Password Login', <StatusBadge ok={profile.AllowPasswordLogin} labelOn="Allowed" labelOff="Disabled" />],
                    ['Emails', (Array.isArray(profile.Emails) && profile.Emails.length > 0
                      ? profile.Emails.map((e, i) => <span key={i} className="up-email-tag">{e}</span>)
                      : <em className="up-empty">No emails configured</em>)],
                  ].map(([label, val]) => (
                    <tr key={label}><td className="up-td-label">{label}</td><td>{val}</td></tr>
                  ))}
                </tbody>
              </table>
            )}

            {tab === 'sources' && (
              sources.length === 0
                ? <p className="up-empty-dest">No protected items found.</p>
                : <div className="up-cards">
                    {sources.map(src => {
                      const job      = src.Statistics?.LastBackupJob;
                      const hasJob   = !!job?.GUID;
                      const includes = Object.entries(src.EngineProps || {}).filter(([k]) => k.startsWith('INCLUDE')).map(([, v]) => v);
                      return (
                        <div key={src.id} className="up-card">
                          <div className="up-card-header">
                            <div className="up-card-icon-wrap">🗂</div>
                            <div className="up-card-header-text">
                              <div className="up-card-title">{src.Description}</div>
                              <div className="up-card-sub">{src.Engine}</div>
                            </div>
                            <StatusBadge ok={hasJob && job.Status === 5000} labelOn="Success" labelOff={hasJob ? 'Failed' : 'Never Run'} />
                          </div>
                          {includes.length > 0 && (
                            <div>
                              <div className="up-card-section-label">Included Paths</div>
                              <div className="up-path-list">{includes.map((p, i) => <div key={i} className="up-path-tag">📁 {p}</div>)}</div>
                            </div>
                          )}
                          {hasJob && (
                            <div className="up-card-stats">
                              <div className="up-stat"><span>Last Backup</span><strong>{formatTime(job.StartTime)}</strong></div>
                              <div className="up-stat"><span>Duration</span><strong>{job.EndTime - job.StartTime}s</strong></div>
                              <div className="up-stat"><span>Total Files</span><strong>{job.TotalFiles}</strong></div>
                              <div className="up-stat"><span>Total Size</span><strong>{formatBytes(job.TotalSize)}</strong></div>
                              <div className="up-stat"><span>Uploaded</span><strong>{formatBytes(job.UploadSize)}</strong></div>
                              <div className="up-stat"><span>Client</span><strong>{job.ClientVersion}</strong></div>
                            </div>
                          )}
                          <div className="up-card-footer-id">{src.id}</div>
                        </div>
                      );
                    })}
                  </div>
            )}

            {tab === 'vaults' && (
              destinations.length === 0
                ? <p className="up-empty-dest">No storage vaults found.</p>
                : <div className="up-cards">
                    {destinations.map(dest => {
                      const usedBytes = dest.Statistics?.ClientProvidedSize?.Size || 0;
                      return (
                        <div key={dest.id} className="up-card">
                          <div className="up-card-header">
                            <div className="up-card-icon-wrap">🗄</div>
                            <div className="up-card-header-text">
                              <div className="up-card-title">{dest.Description}</div>
                              <div className="up-card-sub up-mono" style={{ fontSize: 11 }}>{dest.id}</div>
                            </div>
                          </div>
                          <div className="up-card-stats">
                            <div className="up-stat"><span>Local Path</span><strong className="up-mono">{dest.LocalcopyPath || '—'}</strong></div>
                            <div className="up-stat"><span>Used Storage</span><strong>{formatBytes(usedBytes)}</strong></div>
                            <div className="up-stat"><span>Storage Limit</span><strong>{dest.StorageLimitEnabled ? formatBytes(dest.StorageLimitBytes) : 'No limit'}</strong></div>
                            <div className="up-stat"><span>Created</span><strong>{formatTime(dest.CreateTime)}</strong></div>
                            <div className="up-stat"><span>Type</span><strong>{dest.DestinationType === 1002 ? 'Local Copy' : `Type ${dest.DestinationType}`}</strong></div>
                            <div className="up-stat"><span>Assoc. Devices</span><strong>{dest.AssociatedDevices?.length ?? 0}</strong></div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
            )}

            {tab === 'devices' && (
              devices.length === 0
                ? <p className="up-empty-dest">No devices registered.</p>
                : <div className="up-cards">
                    {devices.map(dev => (
                      <div key={dev.id} className="up-card">
                        <div className="up-card-header">
                          <div className="up-card-icon-wrap">💻</div>
                          <div className="up-card-header-text">
                            <div className="up-card-title">{dev.FriendlyName}</div>
                            <div className="up-card-sub">{dev.PlatformVersion?.distribution}</div>
                          </div>
                          <span className="up-badge up-badge-on">Registered</span>
                        </div>
                        <div className="up-card-stats">
                          <div className="up-stat"><span>OS</span><strong>{dev.PlatformVersion?.os} ({dev.PlatformVersion?.arch})</strong></div>
                          <div className="up-stat"><span>Build</span><strong>{dev.PlatformVersion?.version}</strong></div>
                          <div className="up-stat"><span>Client</span><strong>{dev.ClientVersion}</strong></div>
                          <div className="up-stat"><span>Timezone</span><strong>{dev.DeviceTimezone}</strong></div>
                          <div className="up-stat"><span>Registered</span><strong>{formatTime(dev.RegistrationTime)}</strong></div>
                        </div>
                        <div className="up-card-footer-id">{dev.id}</div>
                      </div>
                    ))}
                  </div>
            )}

            {tab === 'policies' && (
              <div>
                <div className="up-section-title" style={{ marginBottom: 12 }}>Account Limits</div>
                <table className="up-table" style={{ marginBottom: 24 }}>
                  <tbody>
                    {[
                      ['Policy ID',       profile.PolicyID || <em className="up-empty">None (defaults)</em>],
                      ['Max Devices',     profile.MaximumDevices === 0 ? 'Unlimited' : profile.MaximumDevices],
                      ['Password Login',  <StatusBadge ok={profile.AllowPasswordLogin} labelOn="Allowed" labelOff="No" />],
                      ['Require Pw Change',<StatusBadge ok={profile.RequirePasswordChange} labelOn="Yes" labelOff="No" />],
                    ].map(([l, v]) => <tr key={l}><td className="up-td-label">{l}</td><td>{v}</td></tr>)}
                  </tbody>
                </table>
                <div className="up-section-title" style={{ marginBottom: 12 }}>Permissions</div>
                <table className="up-table">
                  <tbody>
                    {[
                      ['Request Storage Vault',   !profile.Policy?.PreventRequestStorageVault],
                      ['Add Custom Storage Vault', !profile.Policy?.PreventAddCustomStorageVault],
                      ['Edit Storage Vault',       !profile.Policy?.PreventEditStorageVault],
                      ['Delete Storage Vault',     !profile.Policy?.PreventDeleteStorageVault],
                      ['New Protected Item',       !profile.Policy?.PreventNewProtectedItem],
                      ['Edit Protected Item',      !profile.Policy?.PreventEditProtectedItem],
                      ['Delete Protected Item',    !profile.Policy?.PreventDeleteProtectedItem],
                      ['Change Account Password',  !profile.Policy?.PreventChangeAccountPassword],
                      ['Change Account Name',      !profile.Policy?.PreventChangeAccountName],
                      ['Open Web UI',              !profile.Policy?.PreventOpenWebUI],
                    ].map(([l, ok]) => (
                      <tr key={l}><td className="up-td-label">{l}</td><td><StatusBadge ok={ok} labelOn="Allowed" labelOff="Prevented" /></td></tr>
                    ))}
                  </tbody>
                </table>
                {backupRules.length > 0 && (
                  <>
                    <div className="up-section-title" style={{ margin: '24px 0 12px' }}>Backup Schedules</div>
                    <div className="up-cards">
                      {backupRules.map(rule => {
                        const sched   = rule.Schedules?.[0];
                        const freqMap = { 8012: 'Every minute', 8004: 'Hourly', 8005: 'Daily', 8006: 'Weekly', 8007: 'Monthly' };
                        return (
                          <div key={rule.id} className="up-card">
                            <div className="up-card-header">
                              <div className="up-card-icon-wrap">🕐</div>
                              <div className="up-card-header-text">
                                <div className="up-card-title">{rule.Description}</div>
                                <div className="up-card-sub">Schedule Rule</div>
                              </div>
                            </div>
                            <div className="up-card-stats">
                              <div className="up-stat"><span>Frequency</span><strong>{freqMap[sched?.FrequencyType] ?? `Type ${sched?.FrequencyType}`}</strong></div>
                              <div className="up-stat"><span>Run on Boot if Missed</span><strong>{rule.EventTriggers?.OnPCBootIfLastJobMissed ? 'Yes' : 'No'}</strong></div>
                              <div className="up-stat"><span>Created</span><strong>{formatTime(rule.CreateTime)}</strong></div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </>
                )}
              </div>
            )}

            {tab === 'joblogs' && (
              jobLogs.length === 0
                ? <p className="up-empty-dest">No backup jobs have run yet.</p>
                : <table className="simple-table">
                    <thead>
                      <tr><th>Protected Item</th><th>Status</th><th>Start</th><th>End</th><th>Files</th><th>Dirs</th><th>Total Size</th><th>Uploaded</th><th>Client</th></tr>
                    </thead>
                    <tbody>
                      {jobLogs.map((job, i) => (
                        <tr key={job.GUID || i}>
                          <td><strong>{job.sourceName}</strong></td>
                          <td><StatusBadge ok={job.Status === 5000} labelOn="Success" labelOff="Failed" /></td>
                          <td style={{ fontSize: 12 }}>{formatTime(job.StartTime)}</td>
                          <td style={{ fontSize: 12 }}>{formatTime(job.EndTime)}</td>
                          <td>{job.TotalFiles}</td>
                          <td>{job.TotalDirectories}</td>
                          <td>{formatBytes(job.TotalSize)}</td>
                          <td>{formatBytes(job.UploadSize)}</td>
                          <td style={{ fontSize: 12 }}>{job.ClientVersion}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
            )}

          </div>
        </>
      )}
    </div>
  );
}

// ─── Main Page ─────────────────────────────────────────────────────────────────
export default function MainPage({ username, sessionData, onLogout }) {
  const [active, setActive]             = useState('home');
  const [showAddUser, setShowAddUser]         = useState(false);
  const [showProtectedItems, setShowProtectedItems] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [devices, setDevices]           = useState([]);
  const [users, setUsers]               = useState([]);
  const [userProfile, setUserProfile]   = useState(null);
  const [loading, setLoading]           = useState(false);
  const [error, setError]               = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true); setError('');
        const [d, u, p] = await Promise.all([fetchDevices(), fetchUsers(), fetchUserProfile(username)]);
        setDevices(d); setUsers(u); setUserProfile(p);
      } catch (err) {
        setError('Failed to load data. Is the backend running?');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [username]);

  const destinations = userProfile?.Destinations
    ? Object.entries(userProfile.Destinations).map(([id, v]) => ({ id, ...v }))
    : [];

  const NAV = ['home', 'users', 'devices'];
  const NAV_LABELS = { home: 'Home', users: 'Users', devices: 'Devices' };

  return (
    <div className="layout-main">

      {/* ── Sidebar ── */}
      <aside className="sidebar">
        <div className="sidebar-header">
          <div className="sidebar-logo">Z</div>
          <div className="sidebar-title">zmanda</div>
        </div>
        <div className="sidebar-section">
          <div className="sidebar-section-title">Management Console</div>
          {NAV.map(page => (
            <button key={page} type="button"
              className={`sidebar-link${active === page ? ' active' : ''}`}
              onClick={() => { setActive(page); setSelectedUser(null); }}>
              {NAV_LABELS[page]}
            </button>
          ))}
        </div>
        <div className="sidebar-section" style={{marginTop:12}}>
          <div className="sidebar-section-title">Quick Access</div>
          <button type="button" className="sidebar-link" onClick={() => setShowProtectedItems(true)}>
            Protected Items
          </button>
        </div>
        <div style={{ marginTop: 'auto', paddingTop: 16, borderTop: '1px solid rgba(255,255,255,0.08)' }}>
          <button type="button" className="sidebar-link" onClick={onLogout}>Logout</button>
        </div>
      </aside>

      {/* ── Content ── */}
      <div className="content">
        <header className="content-header">
          <input className="search-input" placeholder="Search…" type="text" />
          <span className="header-user">{username?.toUpperCase()}</span>
        </header>

        <main className="content-main">
          <div className="content-top-row">
            <div className="content-title">
              <h2>Overview</h2>
              <div className="content-date">March, 2026</div>
            </div>
            <div className="content-actions">
              <button type="button" className="small-btn primary" onClick={() => setShowAddUser(true)}>Add User</button>
              <button type="button" className="small-btn" onClick={() => { setActive('devices'); setSelectedUser(null); }}>Devices</button>
              <button type="button" className="small-btn">Settings</button>
            </div>
          </div>

          <div className="cards-row">
            <div className="card"><h3>Protected Items</h3><p style={{ fontSize: 26, fontWeight: 700 }}>{loading ? '…' : destinations.length}</p></div>
            <div className="card"><h3>Active Devices</h3><p style={{ fontSize: 26, fontWeight: 700 }}>{loading ? '…' : devices.length}</p></div>
            <div className="card"><h3>Total Users</h3><p style={{ fontSize: 26, fontWeight: 700 }}>{loading ? '…' : users.length}</p></div>
          </div>

          {loading && <p style={{ color: '#7a9bb5', fontSize: 13, marginBottom: 12 }}>Loading data from backend…</p>}
          {error   && <p style={{ color: '#c0392b', fontSize: 13, marginBottom: 12 }}>{error}</p>}

          <div className="active-panel">

            {/* HOME */}
            {active === 'home' && (
              <div className="profile-section">
                {destinations.length === 0 && !loading
                  ? <p className="up-empty-dest">No destinations data available.</p>
                  : destinations.length > 0 && (
                    <div>
                      <div className="profile-section-label">Destinations (Protected Items)</div>
                      <table className="simple-table">
                        <thead><tr><th>#</th><th>ID</th><th>Name</th></tr></thead>
                        <tbody>
                          {destinations.map((dest, i) => (
                            <tr key={dest.id}>
                              <td>{i + 1}</td>
                              <td style={{ fontSize: 11, fontFamily: 'monospace' }}>{dest.id}</td>
                              <td>{dest.Description ?? '—'}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )
                }
              </div>
            )}


            {/* USERS */}
            {active === 'users' && (
              selectedUser
                ? <UserProfilePanel targetUser={selectedUser} onBack={() => setSelectedUser(null)} />
                : (
                  <div>
                    <div className="users-header">
                      <h3>All Users</h3>
                      <span className="users-hint">Click a row to view profile &amp; protected items</span>
                    </div>
                    {users.length === 0
                      ? <p className="up-empty-dest">No users returned from API.</p>
                      : (
                        <table className="simple-table">
                          <thead>
                            <tr><th>#</th><th>Username</th><th>Account Name</th><th>Timezone</th><th>Language</th><th>Email Reports</th><th></th></tr>
                          </thead>
                          <tbody>
                            {users.map((user, i) => {
                              const uname = user.Username ?? user._key ?? '';
                              return (
                                <tr key={uname || i} className="user-row-clickable" onClick={() => setSelectedUser(uname)}>
                                  <td>{i + 1}</td>
                                  <td><span className="user-link">{uname || '—'}</span></td>
                                  <td>{user.AccountName ?? '—'}</td>
                                  <td>{user.LocalTimezone ?? '—'}</td>
                                  <td>{user.LanguageCode ?? '—'}</td>
                                  <td>{user.SendEmailReports ? 'Yes' : 'No'}</td>
                                  <td className="user-row-arrow">›</td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      )
                    }
                  </div>
                )
            )}

            {/* DEVICES */}
            {active === 'devices' && (
              <div>
                <div className="users-header"><h3>Active Devices</h3></div>
                {devices.length === 0
                  ? <p className="up-empty-dest">No active devices returned from API.</p>
                  : (
                    <table className="simple-table">
                      <thead><tr><th>#</th><th>Key / ID</th><th>Name</th><th>Status</th><th>Type</th></tr></thead>
                      <tbody>
                        {devices.map((dev, i) => (
                          <tr key={dev._key ?? dev.id ?? i}>
                            <td>{i + 1}</td>
                            <td style={{ fontSize: 11 }}>{dev._key ?? dev.id ?? '—'}</td>
                            <td>{dev.Name ?? dev.name ?? '—'}</td>
                            <td>{dev.Status ?? dev.status ?? '—'}</td>
                            <td>{dev.Type ?? dev.type ?? '—'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )
                }
              </div>
            )}

          </div>
        </main>
      </div>

      {/* Add User Modal */}
      {showAddUser && (
        <AddUserModal
          onCancel={() => setShowAddUser(false)}
          onSave={({ username: newUser }) => {
            alert(`Create user endpoint not yet implemented.\nUsername: ${newUser}`);
            setShowAddUser(false);
          }}
        />
      )}

      {/* Protected Items Modal */}
      {showProtectedItems && (
        <ProtectedItemsModal onClose={() => setShowProtectedItems(false)} />
      )}

    </div>
  );
}