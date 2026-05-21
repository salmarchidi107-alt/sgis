import React, { useEffect, useState } from 'react';
import { stagiaireAPI } from '../../services/api';
import { Loader } from '../../components/common/Utils';

function StarRating({ note }) {
  const full  = Math.floor(note / 4);  // sur 20 → 5 étoiles
  const stars = Math.round((note / 20) * 5);
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
      {[1,2,3,4,5].map(i => (
        <span key={i} style={{ fontSize: 18, color: i <= stars ? '#D97706' : '#DDE5F0' }}></span>
      ))}
      <span style={{ marginLeft: 6, fontWeight: 600, fontSize: 15, color: '#0B1F3A' }}>{note}/20</span>
    </div>
  );
}

function NoteCircle({ note }) {
  const pct = (note / 20) * 100;
  const color = note >= 14 ? '#0D9E75' : note >= 10 ? '#D97706' : '#DC2626';
  const r = 28, circ = 2 * Math.PI * r;
  return (
    <svg width="72" height="72" viewBox="0 0 72 72">
      <circle cx="36" cy="36" r={r} fill="none" stroke="#DDE5F0" strokeWidth="6" />
      <circle cx="36" cy="36" r={r} fill="none" stroke={color} strokeWidth="6"
        strokeDasharray={`${(pct / 100) * circ} ${circ}`}
        strokeLinecap="round" transform="rotate(-90 36 36)" />
      <text x="36" y="40" textAnchor="middle" fontSize="14" fontWeight="700" fill={color}>{note}</text>
    </svg>
  );
}

export default function Evaluations() {
  const [evs, setEvs]       = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    stagiaireAPI.evaluations()
      .then(r => { setEvs(r.data.evaluations); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  if (loading) return <Loader />;

  const moyenne = evs.length ? (evs.reduce((a, e) => a + e.note, 0) / evs.length).toFixed(1) : null;

  return (
    <div>
      <div className="page-header">
        <div className="page-title">Mes évaluations</div>
        <div className="page-sub">Suivi de progression par mon encadrant</div>
      </div>

      {evs.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 56 }}>
          <div style={{ fontSize: 40, marginBottom: 14 }}></div>
          <div style={{ fontWeight: 600, fontSize: 15, marginBottom: 8 }}>Aucune évaluation pour l'instant</div>
          <div style={{ color: '#64748B', fontSize: 13.5 }}>
            Votre encadrant ajoutera des évaluations au cours du stage
          </div>
        </div>
      ) : (
        <>
          {/* Résumé */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 20 }}>
            <div className="stat-card">
              <div className="stat-label">Moyenne générale</div>
              <div className="stat-value" style={{ color: moyenne >= 14 ? '#0D9E75' : moyenne >= 10 ? '#D97706' : '#DC2626' }}>
                {moyenne}/20
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Nb évaluations</div>
              <div className="stat-value">{evs.length}</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Rapport final</div>
              <div className="stat-value" style={{ fontSize: 18 }}>
                {evs.some(e => e.rapport_valide)
                  ? <span style={{ color: '#0D9E75' }}> Validé</span>
                  : <span style={{ color: '#94A3B8' }}>En cours</span>}
              </div>
            </div>
          </div>

          {/* Liste évaluations */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {evs.map((ev, idx) => (
              <div key={ev.id} className="card">
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 16 }}>
                  <NoteCircle note={ev.note} />
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                      <div>
                        <span className="badge badge-blue" style={{ marginRight: 8 }}>Semaine {ev.semaine}</span>
                        {ev.rapport_valide && <span className="badge badge-teal">Rapport validé ✓</span>}
                      </div>
                      <div style={{ fontSize: 12, color: '#94A3B8' }}>
                        {new Date(ev.created_at).toLocaleDateString('fr-MA', { day: '2-digit', month: 'long', year: 'numeric' })}
                      </div>
                    </div>
                    <StarRating note={ev.note} />
                    <div style={{ marginTop: 8, fontSize: 13.5, color: '#1E3A5F', lineHeight: 1.7, fontStyle: 'italic' }}>
                      "{ev.commentaire || 'Aucun commentaire'}"
                    </div>
                    <div style={{ marginTop: 8, fontSize: 12, color: '#64748B' }}>
                      Par : <strong>{ev.encadrant_nom}</strong>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
