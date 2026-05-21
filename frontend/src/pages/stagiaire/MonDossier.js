import React, { useEffect, useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { candidatureAPI } from '../../services/api';
import { StatusBadge, WorkflowSteps, Loader } from '../../components/common/Utils';
import toast from 'react-hot-toast';

const DOC_TYPES = [
  { key: 'cv',         label: 'CV',                     desc: 'Curriculum Vitae', accept: '.pdf,.jpg,.jpeg,.png', required: true  },
  { key: 'cin',        label: 'CIN',                    desc: 'Carte Identité Nationale', accept: '.pdf,.jpg,.jpeg,.png', required: true  },
  { key: 'lettre',     label: 'Lettre de motivation',   desc: 'Lettre manuscrite ou tapée', accept: '.pdf,.jpg,.jpeg,.png', required: false },
  { key: 'convention', label: 'Convention de stage',    desc: 'Signée par l\'établissement', accept: '.pdf,.jpg,.jpeg,.png', required: true  },
];

function DropZone({ docType, file, onFile }) {
  const onDrop = useCallback(accepted => { if (accepted[0]) onFile(docType.key, accepted[0]); }, [docType.key, onFile]);
  const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop, accept: { 'image/*': ['.jpg','.jpeg','.png'], 'application/pdf': ['.pdf'] }, maxFiles: 1 });

  return (
    <div {...getRootProps()} className={`upload-zone ${isDragActive ? 'active' : ''} ${file ? 'uploaded' : ''}`}>
      <input {...getInputProps()} />
      <div className="upload-icon">{file ? '' : docType.required ? '' : '📎'}</div>
      {file ? (
        <div>
          <div style={{ fontWeight: 500, fontSize: 13, color: '#065F46', marginBottom: 3 }}>{file.name}</div>
          <div style={{ fontSize: 12, color: '#64748B' }}>
            {(file.size / 1024).toFixed(0)} Ko — Cliquer pour remplacer
          </div>
        </div>
      ) : (
        <div>
          <div style={{ fontWeight: 500, fontSize: 13, marginBottom: 3 }}>
            {docType.label} {docType.required && <span style={{ color: '#DC2626' }}>*</span>}
          </div>
          <div className="upload-text">{docType.desc}</div>
          <div style={{ fontSize: 11.5, color: '#94A3B8', marginTop: 5 }}>PDF, JPG, PNG — max 5 Mo</div>
        </div>
      )}
    </div>
  );
}

export default function MonDossier() {
  const [cand, setCand]       = useState(null);
  const [loading, setLoading] = useState(true);
  const [files, setFiles]     = useState({});
  const [dates, setDates]     = useState({ date_debut: '', date_fin: '' });
  const [submitting, setSubmit] = useState(false);

  useEffect(() => {
    candidatureAPI.monDossier()
      .then(r => { setCand(r.data.candidature); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const onFile = useCallback((key, f) => setFiles(p => ({ ...p, [key]: f })), []);

  const handleSubmit = async e => {
    e.preventDefault();
    if (!files.cv || !files.cin || !files.convention) {
      return toast.error('CV, CIN et Convention sont obligatoires');
    }
    if (!dates.date_debut || !dates.date_fin) {
      return toast.error('Les dates de stage sont obligatoires');
    }
    if (new Date(dates.date_fin) <= new Date(dates.date_debut)) {
      return toast.error('La date de fin doit être après la date de début');
    }

    const fd = new FormData();
    fd.append('date_debut', dates.date_debut);
    fd.append('date_fin',   dates.date_fin);
    Object.entries(files).forEach(([k, v]) => fd.append(k, v));

    setSubmit(true);
    try {
      const r = await candidatureAPI.soumettre(fd);
      setCand(r.data.candidature);
      toast.success(' Dossier soumis ! Analyse IA en cours…');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Erreur lors de la soumission');
    } finally {
      setSubmit(false);
    }
  };

  if (loading) return <Loader />;

  return (
    <div>
      <div className="page-header">
        <div className="page-title">Ma candidature</div>
        <div className="page-sub">Déposez vos documents — Analyse OCR & IA automatique</div>
      </div>

      {/* Pipeline visuel */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div style={{ fontSize: 12.5, fontWeight: 600, color: '#64748B', marginBottom: 12, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
          Pipeline de traitement
        </div>
        <div className="workflow">
          {['Upload docs', 'OCR Vision', 'Analyse IA', 'Décision RH', 'Notification'].map((s, i) => (
            <div key={i} className={`wf-step ${cand && i < 3 ? 'done' : ''}`}>
              <div className={`wf-circle ${cand && i < 3 ? 'done' : !cand && i === 0 ? 'active' : 'pending'}`}>
                {cand && i < 3 ? '✓' : i + 1}
              </div>
              <div className={`wf-label ${cand && i < 3 ? 'done' : !cand && i === 0 ? 'active' : ''}`}>{s}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Candidature déjà soumise */}
      {cand ? (
        <div>
          <div className="card" style={{ marginBottom: 16 }}>
            <div className="card-header">
              <div className="card-title">Dossier soumis — Traitement en cours</div>
              <StatusBadge statut={cand.statut} />
            </div>
            <WorkflowSteps statut={cand.statut} />

            <hr className="divider" />

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, marginBottom: 16 }}>
              <div className="ai-item" style={{ background: '#F8FAFC', border: '1px solid #DDE5F0', borderRadius: 8, padding: '10px 12px' }}>
                <div style={{ fontSize: 11, color: '#64748B', marginBottom: 3 }}>Score IA</div>
                <div style={{ fontWeight: 600, fontSize: 20, color: cand.score_ia >= 70 ? '#0D9E75' : cand.score_ia >= 45 ? '#D97706' : '#DC2626' }}>
                  {cand.score_ia}/100
                </div>
              </div>
              <div className="ai-item" style={{ background: '#F8FAFC', border: '1px solid #DDE5F0', borderRadius: 8, padding: '10px 12px' }}>
                <div style={{ fontSize: 11, color: '#64748B', marginBottom: 3 }}>Durée</div>
                <div style={{ fontWeight: 600, fontSize: 20, color: cand.duree_mois > 3 ? '#DC2626' : '#0D9E75' }}>
                  {cand.duree_mois} mois
                </div>
              </div>
              <div className="ai-item" style={{ background: '#F8FAFC', border: '1px solid #DDE5F0', borderRadius: 8, padding: '10px 12px' }}>
                <div style={{ fontSize: 11, color: '#64748B', marginBottom: 3 }}>Documents</div>
                <div style={{ fontWeight: 600, fontSize: 20 }}>{cand.documents?.length || 0} / 4</div>
              </div>
            </div>

            {cand.theme_suggere && (
              <div className="alert alert-info">
                <strong> Thème suggéré par l'IA :</strong> {cand.theme_suggere}
              </div>
            )}

            {cand.commentaire_ia && (
              <div style={{ background: '#F8FAFC', borderRadius: 8, padding: '12px 14px', border: '1px solid #DDE5F0' }}>
                <div style={{ fontSize: 11.5, fontWeight: 600, color: '#64748B', marginBottom: 5 }}>AVIS IA</div>
                <div style={{ fontSize: 13, color: '#1E3A5F', lineHeight: 1.7, fontStyle: 'italic' }}>
                  "{cand.commentaire_ia}"
                </div>
              </div>
            )}

            {cand.competences_extraites && (
              <div style={{ marginTop: 14 }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: '#64748B', marginBottom: 8 }}>COMPÉTENCES DÉTECTÉES</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {cand.competences_extraites.split(',').filter(Boolean).map((c, i) => (
                    <span key={i} className="badge badge-blue">{c.trim()}</span>
                  ))}
                </div>
              </div>
            )}

            {cand.statut === 'refusee_auto' && (
              <div className="alert alert-error" style={{ marginTop: 14 }}>
                <strong> Refus automatique :</strong> Durée du stage ({cand.duree_mois} mois) dépasse le maximum de 3 mois autorisé par Marsa Maroc.
                Veuillez contacter votre établissement pour corriger la convention.
              </div>
            )}

            {cand.encadrant && (
              <div style={{ marginTop: 14, padding: '12px 14px', background: '#ECFDF5', borderRadius: 8, border: '1px solid #A7F3D0' }}>
                <div style={{ fontSize: 11.5, fontWeight: 600, color: '#065F46', marginBottom: 5 }}>ENCADRANT ASSIGNÉ</div>
                <div style={{ fontWeight: 500 }}>{cand.encadrant.nom}</div>
                <div style={{ fontSize: 13, color: '#64748B' }}>{cand.encadrant.division}</div>
              </div>
            )}
          </div>

          {/* Documents soumis */}
          <div className="card">
            <div className="card-title" style={{ marginBottom: 14 }}>Documents soumis</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              {cand.documents?.map(d => (
                <div key={d.id} style={{ padding: '12px', background: '#F8FAFC', borderRadius: 8, border: '1px solid #DDE5F0', display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ fontSize: 22 }}></span>
                  <div>
                    <div style={{ fontWeight: 500, fontSize: 13 }}>{d.type_doc?.toUpperCase()}</div>
                    <div style={{ fontSize: 11.5, color: '#94A3B8' }}>{d.nom_fichier}</div>
                  </div>
                  <span className="badge badge-teal" style={{ marginLeft: 'auto' }}>OCR ✓</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        /* Formulaire de dépôt */
        <form onSubmit={handleSubmit}>
          <div className="card" style={{ marginBottom: 16 }}>
            <div className="card-title" style={{ marginBottom: 4 }}>Dates du stage</div>
            <div style={{ fontSize: 12.5, color: '#DC2626', marginBottom: 14, fontWeight: 500 }}>
              ⚠️ Durée maximum autorisée : 3 mois
            </div>
            <div className="form-row">
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Date de début *</label>
                <input type="date" className="form-input" required
                  value={dates.date_debut}
                  onChange={e => setDates(p => ({ ...p, date_debut: e.target.value }))} />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Date de fin *</label>
                <input type="date" className="form-input" required
                  value={dates.date_fin}
                  onChange={e => setDates(p => ({ ...p, date_fin: e.target.value }))} />
              </div>
            </div>
            {dates.date_debut && dates.date_fin && (() => {
              const dur = (new Date(dates.date_fin) - new Date(dates.date_debut)) / (1000 * 60 * 60 * 24 * 30.44);
              return (
                <div className={`alert ${dur > 3 ? 'alert-error' : 'alert-success'}`} style={{ marginTop: 12, marginBottom: 0 }}>
                  Durée calculée : <strong>{dur.toFixed(1)} mois</strong>
                  {dur > 3 ? ' —  Refus automatique garanti' : ' — ✓ Durée conforme'}
                </div>
              );
            })()}
          </div>

          <div className="card" style={{ marginBottom: 16 }}>
            <div className="card-title" style={{ marginBottom: 4 }}>Documents à déposer</div>
            <div style={{ fontSize: 12.5, color: '#64748B', marginBottom: 16 }}>
              L'OCR Google Vision extraira automatiquement vos informations (nom, email, compétences, dates…)
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              {DOC_TYPES.map(dt => (
                <DropZone key={dt.key} docType={dt} file={files[dt.key] || null} onFile={onFile} />
              ))}
            </div>
          </div>

          <div className="card" style={{ background: 'linear-gradient(135deg, #EFF6FF, #F0FDF4)', border: '1px solid #BFDBFE' }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
              <div style={{ fontSize: 24 }}></div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: 13.5, color: '#1E3A5F', marginBottom: 4 }}>
                  Traitement automatique après soumission
                </div>
                <div style={{ fontSize: 12.5, color: '#64748B', lineHeight: 1.7 }}>
                  1. OCR Google Vision extrait les données de vos documents<br />
                  2. L'IA analyse votre profil et calcule un score<br />
                  3. La durée est vérifiée (refus auto si &gt; 3 mois)<br />
                  4. Le RH est notifié pour traiter votre dossier<br />
                  
                </div>
              </div>
              <button type="submit" className="btn btn-primary btn-lg" disabled={submitting}
                style={{ flexShrink: 0, minWidth: 160, justifyContent: 'center' }}>
                {submitting ? (
                  <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ width: 14, height: 14, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white', borderRadius: '50%', animation: 'spin 0.7s linear infinite', display: 'inline-block' }} />
                    Analyse…
                  </span>
                ) : ' Soumettre le dossier'}
              </button>
            </div>
          </div>
          <style>{`@keyframes spin{to{transform:rotate(360deg);}}`}</style>
        </form>
      )}
    </div>
  );
}
