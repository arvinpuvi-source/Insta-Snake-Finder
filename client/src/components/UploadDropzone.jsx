import React, { useRef, useState } from 'react';
import { FileJson, HelpCircle, UploadCloud, X } from 'lucide-react';

export function UploadDropzone({ files, onFilesChange, onOpenGuide }) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  const acceptFiles = (incomingList) => {
    const incoming = Array.from(incomingList || []).filter((f) =>
      f.name.toLowerCase().endsWith('.json')
    );
    if (incoming.length === 0) return;

    const merged = new Map();
    [...files, ...incoming].forEach((f) => merged.set(f.name, f));
    onFilesChange(Array.from(merged.values()));
  };

  const removeFile = (name) => {
    onFilesChange(files.filter((f) => f.name !== name));
  };

  return (
    <div>
      <div
        className={`dropzone ${dragging ? 'dragging' : ''}`}
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          acceptFiles(e.dataTransfer.files);
        }}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') inputRef.current?.click();
        }}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".json,application/json"
          multiple
          hidden
          onChange={(e) => {
            acceptFiles(e.target.files);
            e.target.value = '';
          }}
        />

        <UploadCloud size={34} color="var(--emerald)" style={{ marginBottom: 8 }} />
        <div style={{ fontWeight: 700, fontSize: '1.02rem' }}>
          Drop your Instagram JSON files here
        </div>
        <div style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginTop: 4 }}>
          Select <code>followers_1.json</code> (plus <code>followers_2.json</code> if split) and{' '}
          <code>following.json</code>
        </div>
      </div>

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginTop: 10,
          gap: 10,
          flexWrap: 'wrap',
        }}
      >
        <button type="button" className="btn btn-ghost btn-sm" onClick={onOpenGuide}>
          <HelpCircle size={14} /> How do I download my Instagram JSON?
        </button>

        {files.length > 0 && (
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => onFilesChange([])}
          >
            Clear files
          </button>
        )}
      </div>

      {files.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
          {files.map((f) => (
            <span
              key={f.name}
              className="pill pill-emerald"
              style={{ padding: '6px 11px', fontSize: '0.82rem' }}
            >
              <FileJson size={13} />
              {f.name}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  removeFile(f.name);
                }}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'inherit',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  padding: 0,
                }}
                aria-label={`Remove ${f.name}`}
              >
                <X size={13} />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
