import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { encadrantAPI } from '../../services/api';
import { Loader, initials } from '../../components/common/Utils';
import { useAuth } from '../../context/AuthContext';

export default function EncDashboard() {
  const { user } = useAuth();
  const [stags, setStags]   = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    encadrantAPI.mesStag()
      .then(r => { setStags(r.data.stagiaires); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  if (loading) return <Loader />;

  return (
    <div>
      <div className="page-header">
        <div className="page-title">Bonjour, {user?.nom} </div>
        <div className="page-sub">Tableau de bord encadrant — Suivi de vos stagiaires</div>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 24 }}>
        <div className="stat-card">
          <div className="stat-label">Stagiaires actifs</div>
          <div className="stat-value">{stags.length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Rapport(s) validé(s)</div>
          <div className="stat-value" style={{ color: '#0D9E75' }}>
            {stags.filter(s => s.statut === 'acceptee').length}
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">À évaluer</div>
          <div className="stat-value" style={{ color: '#D97706' }}>{stags.length}</div>
        </div>
      </div>

      {stags.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 56 }}>
          <div style={{ fontSize: 40, marginBottom: 14 }}>👥</div>
          <div style={{ fontWeight: 600, fontSize: 15, marginBottom: 8 }}>Aucun stagiaire affecté</div>
          <div style={{ color: '#64748B', fontSize: 13.5 }}>
            Le RH vous affectera des stagiaires après validation de leurs dossiers.
          </div>
        </div>
      ) : (
        <div className="card">
          <div className="card-header">
            <div className="card-title">Mes stagiaires ({stags.length})</div>
            <Link to="/encadrant/stagiaires" className="btn btn-outline btn-sm">Gérer →</Link>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {stags.map(c => (
              <div key={c.id} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '12px', background: '#FAFCFF', borderRadius: 10, border: '1px solid #DDE5F0' }}>
                <div className="avatar avatar-lg" style={{ background: '#FEF3C7', color: '#92400E' }}>
                  {initials(c.stagiaire?.nom)}
                </div>
                <div style={{ flex: 1 }}>
                  <div className="fw-500">{c.stagiaire?.nom}</div>
                  <div className="text-sm text-muted">{c.stagiaire?.etablissement} · {c.stagiaire?.filiere}</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: 11, color: '#64748B' }}>Score IA</div>
                  <div style={{ fontWeight: 600, color: '#1E6FD9' }}>{c.score_ia}/100</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: 11, color: '#64748B' }}>Durée</div>
                  <div style={{ fontWeight: 600 }}>{c.duree_mois} mois</div>
                </div>
                <Link to="/encadrant/stagiaires" className="btn btn-outline btn-sm">Évaluer</Link>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
