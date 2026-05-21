import React from 'react';

export function initials(name = '') {
  return name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
}

export function formatDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('fr-MA', { day:'2-digit', month:'short', year:'numeric' });
}

export function StatusBadge({ statut }) {
  const MAP = {
    soumise:      { cls: 'badge-gray',   label: 'Soumise' },
    en_ocr:       { cls: 'badge-blue',   label: 'OCR en cours' },
    en_analyse:   { cls: 'badge-purple', label: 'Analyse IA' },
    en_attente:   { cls: 'badge-amber',  label: 'En attente' },
    acceptee:     { cls: 'badge-teal',   label: 'Acceptée ✓' },
    refusee:      { cls: 'badge-red',    label: 'Refusée' },
    refusee_auto: { cls: 'badge-red',    label: 'Refus auto IA' },
  };
  const { cls, label } = MAP[statut] || { cls:'badge-gray', label: statut };
  return <span className={`badge ${cls}`}>{label}</span>;
}

export function ScoreBar({ score }) {
  const cls = score >= 70 ? 'high' : score >= 45 ? 'medium' : 'low';
  return (
    <div className="score-bar">
      <div className={`score-fill ${cls}`} style={{ width: `${score}%` }} />
    </div>
  );
}

export function WorkflowSteps({ statut }) {
  const steps = ['Soumise', 'OCR', 'Analyse IA', 'RH', 'Décision'];
  const statusIdx = {
    soumise: 1, en_ocr: 2, en_analyse: 3,
    en_attente: 3, acceptee: 5, refusee: 5, refusee_auto: 2,
  };
  const current = statusIdx[statut] || 0;

  return (
    <div className="workflow">
      {steps.map((s, i) => {
        const done   = i + 1 < current;
        const active = i + 1 === current;
        return (
          <div key={i} className={`wf-step${done ? ' done' : ''}`}>
            <div className={`wf-circle ${done ? 'done' : active ? 'active' : 'pending'}`}>
              {done ? '✓' : i + 1}
            </div>
            <div className={`wf-label ${done ? 'done' : active ? 'active' : ''}`}>{s}</div>
          </div>
        );
      })}
    </div>
  );
}

export function Loader() {
  return (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'center', padding:60 }}>
      <div style={{ width:32, height:32, border:'3px solid #DDE5F0', borderTopColor:'#1E6FD9', borderRadius:'50%', animation:'spin 0.8s linear infinite' }} />
      <style>{`@keyframes spin{to{transform:rotate(360deg);}}`}</style>
    </div>
  );
}

export function EmptyState({ icon, title, sub, action }) {
  return (
    <div style={{ textAlign:'center', padding:'48px 20px' }}>
      <div style={{ fontSize:40, marginBottom:12 }}>{icon}</div>
      <div style={{ fontSize:15, fontWeight:600, color:'#0B1F3A', marginBottom:6 }}>{title}</div>
      <div style={{ fontSize:13.5, color:'#64748B', marginBottom:20 }}>{sub}</div>
      {action}
    </div>
  );
}

export function Modal({ open, onClose, title, children, footer }) {
  if (!open) return null;
  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-box">
        <div className="modal-header">
          <div className="modal-title">{title}</div>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-footer">{footer}</div>}
      </div>
    </div>
  );
}

export function AvatarColor(name = '') {
  const colors = [
    { bg:'#EFF6FF', color:'#1D4ED8' },
    { bg:'#ECFDF5', color:'#065F46' },
    { bg:'#FEF3C7', color:'#92400E' },
    { bg:'#F5F3FF', color:'#5B21B6' },
    { bg:'#FFF1F2', color:'#9F1239' },
  ];
  const idx = name.charCodeAt(0) % colors.length;
  return colors[idx];
}
