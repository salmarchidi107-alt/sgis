import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { candidatureAPI, rhAPI, encadrantAPI } from '../../services/api';
import { StatusBadge, WorkflowSteps, ScoreBar, formatDate, initials, Loader, Modal } from '../../components/common/Utils';
import toast from 'react-hot-toast';

export default function DetailDossier() {
  const { id }                  = useParams();
  const [cand, setCand]         = useState(null);
  const [encadrants, setEncs]   = useState([]);
  const [loading, setLoading]   = useState(true);
  const [modal, setModal]       = useState('');   // 'accept'|'refuse'|'affecter'
  const [commentaire, setComm]  = useState('');
  const [encId, setEncId]       = useState('');
  const [saving, setSaving]     = useState(false);

  useEffect(() => {
    Promise.all([
      candidatureAPI.detail(id),
      encadrantAPI.liste(),
    ]).then(([r1, r2]) => {
      setCand(r1.data);
      setEncs(r2.data.encadrants);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [id]);

  const decide = async (action) => {
    setSaving(true);
    try {
      const r = await rhAPI.decision(id, { action, commentaire });
      setCand(r.data.candidature);
      toast.success(action === 'accepter' ? 'Candidature acceptée !' : 'Candidature refusée');
      setModal('');
    } catch { toast.error('Erreur'); }
    setSaving(false);
  };

  const affecter = async () => {
    if (!encId) return toast.error('Choisir un encadrant');
    setSaving(true);
    try {
      const r = await rhAPI.affecter(id, parseInt(encId));
      setCand(r.data.candidature);
      toast.success('Encadrant affecté !');
      setModal('');
    } catch { toast.error('Erreur'); }
    setSaving(false);
  };

  const genBadge = async () => {
    try {
      const r = await rhAPI.badge(id);
      toast.success(`Badge généré : ${r.data.badge.numero}`);
    } catch (e) { toast.error(e.response?.data?.error || 'Erreur badge'); }
  };

  if (loading) return <Loader />;
  if (!cand)   return <div className="alert alert-error">Dossier introuvable</div>;

  const s = cand.stagiaire || {};

  return (
    <div>
      <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:24 }}>
        <Link to="/rh/candidatures" className="btn btn-outline btn-sm">← Retour</Link>
        <div>
          <div className="page-title" style={{ marginBottom:0 }}>Dossier #{cand.id} — {s.nom}</div>
          <div className="page-sub">{s.etablissement} · {s.filiere}</div>
        </div>
        <div className="ml-auto" style={{ display:'flex', gap:8 }}>
          <StatusBadge statut={cand.statut} />
          {cand.statut === 'acceptee' && (
            <button onClick={genBadge} className="btn btn-outline btn-sm"> Générer badge</button>
          )}
        </div>
      </div>

      {/* Workflow */}
      <div className="card" style={{ marginBottom:20 }}>
        <WorkflowSteps statut={cand.statut} />
      </div>

      <div className="two-col">
        {/* Gauche */}
        <div style={{ display:'flex', flexDirection:'column', gap:16 }}>

          {/* Infos stagiaire */}
          <div className="card">
            <div className="card-title" style={{ marginBottom:14 }}>Informations stagiaire</div>
            <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:16 }}>
              <div className="avatar avatar-lg" style={{ background:'#EFF6FF', color:'#1D4ED8' }}>
                {initials(s.nom)}
              </div>
              <div>
                <div className="fw-500" style={{ fontSize:15 }}>{s.nom}</div>
                <div className="text-sm text-muted">{s.email}</div>
              </div>
            </div>
            <table style={{ width:'100%', fontSize:13.5 }}>
              {[
                ['Téléphone', s.telephone],
                ['Établissement', s.etablissement],
                ['Filière', s.filiere],
                ['Niveau', s.niveau],
                ['Type de stage', s.type_stage],
                ['Date début', formatDate(cand.date_debut)],
                ['Date fin', formatDate(cand.date_fin)],
                ['Durée', cand.duree_mois ? `${cand.duree_mois} mois` : '—'],
              ].map(([label, val]) => (
                <tr key={label}>
                  <td style={{ color:'#64748B', padding:'5px 0', width:'40%' }}>{label}</td>
                  <td style={{ fontWeight:500, padding:'5px 0' }}>{val || '—'}</td>
                </tr>
              ))}
            </table>
          </div>

          {/* Encadrant */}
          <div className="card">
            <div className="card-header" style={{ marginBottom:12 }}>
              <div className="card-title">Encadrant</div>
              <button onClick={() => setModal('affecter')} className="btn btn-outline btn-sm">
                {cand.encadrant ? 'Modifier' : '+ Affecter'}
              </button>
            </div>
            {cand.encadrant ? (
              <div>
                <div className="fw-500">{cand.encadrant.nom}</div>
                <div className="text-sm text-muted">{cand.encadrant.division}</div>
                <div className="text-sm text-muted mt-4">{cand.encadrant.email}</div>
              </div>
            ) : (
              <div className="text-sm text-muted">Aucun encadrant affecté</div>
            )}
          </div>

          {/* Documents */}
          <div className="card">
            <div className="card-title" style={{ marginBottom:12 }}>Documents déposés</div>
            {cand.documents.length === 0 ? (
              <div className="text-sm text-muted">Aucun document</div>
            ) : cand.documents.map(d => (
              <div key={d.id} style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'8px 0', borderBottom:'1px solid #F1F5F9' }}>
                <div>
                  <div className="fw-500 text-sm">{d.type_doc.toUpperCase()}</div>
                  <div style={{ fontSize:11.5, color:'#94A3B8' }}>{d.nom_fichier}</div>
                </div>
                <span className="badge badge-teal">OCR ✓</span>
              </div>
            ))}
          </div>
        </div>

        {/* Droite */}
        <div style={{ display:'flex', flexDirection:'column', gap:16 }}>

          {/* Analyse IA */}
          <div className="ai-panel">
            <div className="ai-header">
              <div className="ai-dot"></div>
              <div className="ai-title">Analyse IA — OpenRouter</div>
            </div>
            <div className="ai-grid" style={{ gridTemplateColumns:'1fr 1fr', marginBottom:12 }}>
              <div className="ai-item">
                <div className="ai-item-label">Score IA</div>
                <div className="ai-item-value">{cand.score_ia}/100</div>
              </div>
              <div className="ai-item">
                <div className="ai-item-label">Durée convention</div>
                <div className="ai-item-value" style={{ color: cand.duree_mois > 3 ? '#DC2626' : '#0D9E75' }}>
                  {cand.duree_mois} mois
                </div>
              </div>
            </div>
            {cand.theme_suggere && (
              <div className="ai-item" style={{ marginBottom:10, background:'white', borderRadius:8, padding:'10px 12px', border:'1px solid #DDE5F0' }}>
                <div className="ai-item-label">Thème suggéré</div>
                <div className="ai-item-value" style={{ fontSize:12.5 }}>{cand.theme_suggere}</div>
              </div>
            )}
            <div style={{ fontSize:12.5, color:'#1E3A5F', lineHeight:1.6 }}>
              <strong>Avis IA :</strong> {cand.commentaire_ia}
            </div>
          </div>

          {/* Compétences */}
          <div className="card">
            <div className="card-title" style={{ marginBottom:12 }}>Compétences extraites (OCR + IA)</div>
            <div style={{ display:'flex', flexWrap:'wrap', gap:6 }}>
              {(cand.competences_extraites || '').split(',').filter(Boolean).map((c, i) => (
                <span key={i} className="badge badge-blue">{c.trim()}</span>
              ))}
            </div>
          </div>

          {/* OCR brut */}
          <div className="card">
            <div className="card-title" style={{ marginBottom:10 }}>Texte OCR extrait</div>
            <div className="ocr-box">{cand.ocr_raw || 'Aucun texte OCR disponible'}</div>
          </div>

          {/* Actions RH */}
          {!['acceptee','refusee','refusee_auto'].includes(cand.statut) && (
            <div className="card">
              <div className="card-title" style={{ marginBottom:14 }}>Décision RH</div>
              <div style={{ display:'flex', gap:10 }}>
                <button onClick={() => setModal('accept')} className="btn btn-success" style={{ flex:1, justifyContent:'center' }}>
                  ✓ Accepter
                </button>
                <button onClick={() => setModal('refuse')} className="btn btn-danger" style={{ flex:1, justifyContent:'center' }}>
                  ✗ Refuser
                </button>
              </div>
            </div>
          )}

          {/* Commentaire RH existant */}
          {cand.commentaire_rh && (
            <div className="card">
              <div className="card-title" style={{ marginBottom:8 }}>Commentaire RH</div>
              <div className="text-sm text-muted">{cand.commentaire_rh}</div>
            </div>
          )}
        </div>
      </div>

      {/* Modal Accepter */}
      <Modal open={modal === 'accept'} onClose={() => setModal('')} title="Confirmer l'acceptation"
        footer={<>
          <button onClick={() => setModal('')} className="btn btn-outline">Annuler</button>
          <button onClick={() => decide('accepter')} className="btn btn-success" disabled={saving}>
            {saving ? '…' : 'Confirmer acceptation'}
          </button>
        </>}>
        <div className="alert alert-success" style={{ marginBottom:12 }}>
          Le stagiaire sera notifié par email et WhatsApp.
        </div>
        <div className="form-group">
          <label className="form-label">Commentaire (optionnel)</label>
          <textarea className="form-textarea" value={commentaire} onChange={e => setComm(e.target.value)}
            placeholder="Ex: Bienvenue à la DSI, vous serez contacté pour les modalités…" />
        </div>
      </Modal>

      {/* Modal Refuser */}
      <Modal open={modal === 'refuse'} onClose={() => setModal('')} title="Confirmer le refus"
        footer={<>
          <button onClick={() => setModal('')} className="btn btn-outline">Annuler</button>
          <button onClick={() => decide('refuser')} className="btn btn-danger" disabled={saving}>
            {saving ? '…' : 'Confirmer refus'}
          </button>
        </>}>
        <div className="form-group">
          <label className="form-label">Motif du refus *</label>
          <textarea className="form-textarea" value={commentaire} onChange={e => setComm(e.target.value)}
            placeholder="Merci pour votre candidature. Malheureusement…" />
        </div>
      </Modal>

      {/* Modal Affecter */}
      <Modal open={modal === 'affecter'} onClose={() => setModal('')} title="Affecter un encadrant"
        footer={<>
          <button onClick={() => setModal('')} className="btn btn-outline">Annuler</button>
          <button onClick={affecter} className="btn btn-primary" disabled={saving}>
            {saving ? '…' : 'Confirmer affectation'}
          </button>
        </>}>
        <div className="form-group">
          <label className="form-label">Choisir l'encadrant</label>
          <select className="form-select" value={encId} onChange={e => setEncId(e.target.value)}>
            <option value="">— Sélectionner —</option>
            {encadrants.map(e => (
              <option key={e.id} value={e.id} disabled={!e.disponible}>
                {e.nom} — {e.division} ({e.nb_stagiaires}/{e.capacite}){!e.disponible ? ' COMPLET' : ''}
              </option>
            ))}
          </select>
        </div>
      </Modal>
    </div>
  );
}
