import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { candidatureAPI, stagiaireAPI } from '../../services/api';
import { StatusBadge, WorkflowSteps, Loader } from '../../components/common/Utils';
import { useAuth } from '../../context/AuthContext';

export default function StagDashboard() {
  const { user } = useAuth();
  const [cand, setCand]     = useState(null);
  const [notifs, setNotifs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      candidatureAPI.monDossier(),
      stagiaireAPI.notifications(),
    ]).then(([r1, r2]) => {
      setCand(r1.data.candidature);
      setNotifs(r2.data.notifications?.slice(0,5) || []);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  if (loading) return <Loader />;

  return (
    <div>
      <div className="page-header">
        <div className="page-title">Bienvenue, {user?.nom} </div>
        <div className="page-sub">Suivez l'avancement de votre candidature de stage</div>
      </div>

      {!cand ? (
        <div className="card" style={{ textAlign:'center', padding:56 }}>
          <div style={{ fontSize:44, marginBottom:14 }}></div>
          <div style={{ fontWeight:600, fontSize:16, marginBottom:8 }}>Aucune candidature déposée</div>
          <div style={{ color:'#64748B', marginBottom:24, fontSize:13.5, maxWidth:380, margin:'0 auto 24px' }}>
            Déposez vos documents (CV, CIN, lettre de motivation, convention) pour démarrer l'analyse automatique.
          </div>
          <Link to="/stagiaire/dossier" className="btn btn-primary btn-lg">Déposer ma candidature →</Link>
        </div>
      ) : (
        <div className="two-col">
          <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
            <div className="card">
              <div className="card-header">
                <div className="card-title">Statut de ma candidature</div>
                <StatusBadge statut={cand.statut} />
              </div>
              <WorkflowSteps statut={cand.statut} />
            </div>

            <div className="ai-panel">
              <div className="ai-header">
                <div className="ai-dot"></div>
                <div className="ai-title">Résultats de l'analyse IA</div>
              </div>
              <div className="ai-grid">
                <div className="ai-item">
                  <div className="ai-item-label">Score IA</div>
                  <div className="ai-item-value" style={{ color: cand.score_ia >= 70 ? '#0D9E75' : cand.score_ia >= 45 ? '#D97706' : '#DC2626' }}>
                    {cand.score_ia}/100
                  </div>
                </div>
                <div className="ai-item">
                  <div className="ai-item-label">Durée stage</div>
                  <div className="ai-item-value" style={{ color: cand.duree_mois > 3 ? '#DC2626' : 'inherit' }}>
                    {cand.duree_mois} mois
                  </div>
                </div>
                <div className="ai-item">
                  <div className="ai-item-label">Documents</div>
                  <div className="ai-item-value">{cand.documents?.length || 0} fichier(s)</div>
                </div>
              </div>

              {cand.theme_suggere && (
                <div style={{ marginTop:12, padding:'10px 12px', background:'white', borderRadius:8, border:'1px solid #DDE5F0' }}>
                  <div style={{ fontSize:11, color:'#64748B', marginBottom:3 }}>Thème de stage suggéré</div>
                  <div style={{ fontSize:13, fontWeight:500, color:'#0B1F3A' }}>{cand.theme_suggere}</div>
                </div>
              )}

              {cand.commentaire_ia && (
                <div style={{ marginTop:10, fontSize:12.5, color:'#1E3A5F', lineHeight:1.7, fontStyle:'italic' }}>
                  "{cand.commentaire_ia}"
                </div>
              )}
            </div>

            {cand.competences_extraites && (
              <div className="card">
                <div className="card-title" style={{ marginBottom:10 }}>Compétences détectées (OCR)</div>
                <div style={{ display:'flex', flexWrap:'wrap', gap:6 }}>
                  {cand.competences_extraites.split(',').filter(Boolean).map((c,i) => (
                    <span key={i} className="badge badge-blue">{c.trim()}</span>
                  ))}
                </div>
              </div>
            )}

            {cand.encadrant && (
              <div className="card">
                <div className="card-title" style={{ marginBottom:12 }}>Mon encadrant assigné</div>
                <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                  <div className="avatar" style={{ background:'#EFF6FF', color:'#1D4ED8' }}>
                    {cand.encadrant.nom.split(' ').map(w=>w[0]).join('').slice(0,2)}
                  </div>
                  <div>
                    <div className="fw-500">{cand.encadrant.nom}</div>
                    <div className="text-sm text-muted">{cand.encadrant.division}</div>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
            <div className="card" style={{ padding:0 }}>
              <div style={{ padding:'16px 20px', borderBottom:'1px solid #DDE5F0' }}>
                <div className="card-title">Notifications</div>
              </div>
              {notifs.length === 0 ? (
                <div style={{ padding:24, textAlign:'center', color:'#94A3B8', fontSize:13 }}>Aucune notification</div>
              ) : notifs.map(n => (
                <div key={n.id} className={`notif-item ${!n.lu ? 'unread' : ''}`}>
                  <div style={{ display:'flex', alignItems:'flex-start', gap:8 }}>
                    {!n.lu && <div style={{ width:7, height:7, borderRadius:'50%', background:'#1E6FD9', marginTop:4, flexShrink:0 }} />}
                    <div>
                      <div className="notif-title-sm">{n.titre}</div>
                      <div className="notif-body-sm">{(n.message||'').slice(0,90)}</div>
                      <div className="notif-time">{new Date(n.created_at).toLocaleString('fr-MA')}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {cand.statut === 'refusee_auto' && (
              <div className="alert alert-error">
                <strong>Refus automatique IA :</strong> La durée de votre stage ({cand.duree_mois} mois) dépasse le maximum autorisé de 3 mois. Veuillez soumettre une convention corrigée.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
