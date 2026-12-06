import React from 'react';

export function LegalPage() {
  return (
    <div className="container" style={{ paddingTop: 36, maxWidth: 820 }}>
      <div className="card" style={{ display: 'grid', gap: 18 }}>
        <div>
          <span className="pill pill-emerald" style={{ marginBottom: 10 }}>
            Trust &amp; Transparency
          </span>
          <h1>Privacy, Account Authorization &amp; Terms</h1>
        </div>

        <div>
          <h3>1. Zero Instagram Credentials</h3>
          <p style={{ color: 'var(--text-muted)' }}>
            Insta Snake Finder never asks for, collects, or stores your Instagram password or
            session cookies. Analysis is performed strictly from JSON files you export directly
            from Meta&apos;s official &ldquo;Download Your Information&rdquo; tool.
          </p>
        </div>

        <div>
          <h3>2. Owner &amp; Authorized Account Access</h3>
          <p style={{ color: 'var(--text-muted)' }}>
            When adding an Instagram handle to your dashboard, you confirm that you are the
            account owner or an authorized manager permitted to upload and analyze that
            account&apos;s exported relationship data.
          </p>
        </div>

        <div>
          <h3>3. Manual Snapshots &amp; Data Control</h3>
          <p style={{ color: 'var(--text-muted)' }}>
            Nothing is scraped or polled automatically in the background. Snapshots are created
            only when you manually upload JSON files, and you may delete any snapshot or account
            from your workspace at any time.
          </p>
        </div>

        <div>
          <h3>4. Independence Notice</h3>
          <p style={{ color: 'var(--text-muted)', marginBottom: 0 }}>
            Insta Snake Finder is an independent analytics platform and is not affiliated with,
            sponsored by, or endorsed by Instagram or Meta Platforms, Inc.
          </p>
        </div>
      </div>
    </div>
  );
}
