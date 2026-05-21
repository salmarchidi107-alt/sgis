import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { rhAPI } from '../../services/api';
import { StatusBadge, ScoreBar, formatDate, initials } from '../../components/common/Utils';

export default function RHDashboard() {
  const [data, setData]     = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    rhAPI.dashboard().then(r => { setData(r.data); setLoading(false); })
          .catch(() => setLoading(false));
  }, []);

  if (loading) return <div style={{ padding:40, color:'#64748B' }}>Chargement…</div>;
  if (!data)   return <div style={{ padding:40, color:'#DC2626' }}>Erreur de chargement</div>;

  const { stats, recentes } = data;

  return (
    <div>
      <div className="page-header">
        <div className="page-title">Dashboard RH</div>
        <div className="page-sub">Vue d'ensemble — Candidatures stagiaires Marsa Maroc</div>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Total candidatures</div>
          <div className="stat-value">{stats.total}</div>
          <div className="stat-sub">Tous statuts</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">En attente</div>
          <div className="stat-value" style={{ color:'#D97706' }}>{stats.en_attente}</div>
          <div className="stat-sub">Analyse en cours</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Acceptées</div>
          <div className="stat-value" style={{ color:'#0D9E75' }}>{stats.acceptees}</div>
          <div className="stat-sub">{stats.total > 0 ? Math.round(stats.acceptees/stats.total*100) : 0}% taux</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Refusées</div>
          <div className="stat-value" style={{ color:'#DC2626' }}>{stats.refusees}</div>
          <div className="stat-sub">Dont refus auto IA</div>
        </div>
      </div>

      <div className="two-col" style={{ marginBottom:20 }}>
        {/* Panneau IA */}
        <div className="ai-panel">
          <div className="ai-header">
            <div className="ai-dot"></div>
            <div className="ai-title">Système IA — OpenRouter actif</div>
          </div>
          <div className="ai-grid">
            <div className="ai-item">
              <div className="ai-item-label">Score moyen</div>
              <div className="ai-item-value">{stats.score_moyen}/100</div>
            </div>
            <div className="ai-item">
              <div className="ai-item-label">Dossiers traités</div>
              <div className="ai-item-value">{stats.total}</div>
            </div>
            <div className="ai-item">
              <div className="ai-item-label">Refus auto (durée)</div>
              <div className="ai-item-value" style={{ color:'#DC2626' }}>{stats.refusees}</div>
            </div>
          </div>
        </div>

        {/* Workflow */}
        <div className="card">
          <div className="card-title" style={{ marginBottom:16 }}>Pipeline de traitement</div>
          <div className="workflow">
            {['Upload','OCR Vision','Analyse IA','Décision RH','Notification'].map((s,i) => (
              <div key={i} className={`wf-step ${i < 3 ? 'done' : i === 3 ? '' : ''}`}>
                <div className={`wf-circle ${i < 3 ? 'done' : i === 3 ? 'active' : 'pending'}`}>{i+1}</div>
                <div className={`wf-label ${i < 3 ? 'done' : i === 3 ? 'active' : ''}`}>{s}</div>
              </div>
            ))}
          </div>
          <div style={{ marginTop:16, fontSize:12.5, color:'#64748B', borderTop:'1px solid #DDE5F0', paddingTop:12 }}>
            {stats.en_attente} dossier(s) en attente de décision RH
          </div>
        </div>
      </div>

      {/* Candidatures récentes */}
      <div className="card">
        <div className="card-header">
          <div className="card-title">Candidatures récentes</div>
          <Link to="/rh/candidatures" className="btn btn-outline btn-sm">Voir tout →</Link>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Stagiaire</th>
                <th>Établissement</th>
                <th>Type</th>
                <th>Score IA</th>
                <th>Durée</th>
                <th>Statut</th>
                <th>Date</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {recentes.map(c => (
                <tr key={c.id}>
                  <td>
                    <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                      <div className="avatar" style={{ background:'#EFF6FF', color:'#1D4ED8' }}>
                        {initials(c.stagiaire?.nom)}
                      </div>
                      <div>
                        <div className="fw-500">{c.stagiaire?.nom}</div>
                        <div className="text-sm text-muted">{c.stagiaire?.email}</div>
                      </div>
                    </div>
                  </td>
                  <td>{c.stagiaire?.etablissement}</td>
                  <td><span className="badge badge-blue">{c.stagiaire?.type_stage}</span></td>
                  <td>
                    <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                      <ScoreBar score={c.score_ia} />
                      <span className="text-sm fw-500">{c.score_ia}</span>
                    </div>
                  </td>
                  <td>{c.duree_mois ? `${c.duree_mois} mois` : '—'}</td>
                  <td><StatusBadge statut={c.statut} /></td>
                  <td className="text-sm text-muted">{formatDate(c.created_at)}</td>
                  <td>
                    <Link to={`/rh/candidatures/${c.id}`} className="btn btn-outline btn-sm">Voir</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
