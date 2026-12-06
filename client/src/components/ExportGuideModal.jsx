import React from 'react';
import { ShieldCheck, X } from 'lucide-react';

export function ExportGuideModal({ open, onClose }) {
  if (!open) return null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 16,
          }}
        >
          <h3>How to Export Your Official Instagram JSON</h3>
          <button type="button" className="btn btn-ghost btn-sm" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div className="alert alert-success" style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <ShieldCheck size={18} />
          <span>
            100% safe: You never enter your Instagram password. Everything comes from Meta&apos;s official export.
          </span>
        </div>

        <ol style={{ paddingLeft: 20, color: 'var(--text-muted)', display: 'grid', gap: 10 }}>
          <li>
            Open Instagram &rarr; <strong>Settings and activity</strong> &rarr;{' '}
            <strong>Accounts Center</strong>.
          </li>
          <li>
            Tap <strong>Your information and permissions</strong> &rarr;{' '}
            <strong>Export your information</strong> (or <em>Download your information</em>).
          </li>
          <li>
            Choose <strong>Some of your information</strong> &rarr; select{' '}
            <strong>Followers and following</strong> under Connections.
          </li>
          <li>
            Pick <strong>Download to device</strong>, set Date range to <strong>All time</strong>, and
            critically set Format to <strong>JSON</strong> (not HTML!).
          </li>
          <li>
            Unzip the downloaded folder, open <code>connections/followers_and_following/</code>, and
            upload <code>followers_1.json</code> + <code>following.json</code> here.
          </li>
        </ol>

        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 18 }}>
          <button type="button" className="btn btn-primary" onClick={onClose}>
            Got it
          </button>
        </div>
      </div>
    </div>
  );
}
