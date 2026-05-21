import React, { useEffect, useState } from 'react';
import { encadrantAPI } from '../../services/api';
import { Loader, initials, formatDate, Modal } from '../../components/common/Utils';
import toast from 'react-hot-toast';

function EvalForm({ stagiaireId, onDone }) {
  const [form, setForm] = useState({ note: 15, semaine: 1, commentaire: '' });
  const [saving, setSaving] = useState(false);

  const submit = async e => {
    e.preventDefault();
    if (!form.commentaire.trim()) return toast.error('Le commentaire est obligatoire');
    setSaving(true);
    try {
      await encadrantAPI.evaluer(stagiaireId, form);
      toast.success('Évaluation enregistrée !');
      onDone();
    } catch { toast.error('Erreur lors de l\'enregistrement'); }
    setSaving(false);
  };

  return (
    <form onSubmit={submit}>
      <div className="form-row">
        <div className="form-group">
          <label className="form-label">Note /20</label>
          <input type="number" className="form-input" min="0" max="20" step="0.5"
            value={form.note} onChange={e => setForm(p => ({ ...p, note: parseFloat(e.target.value) }))} />
        </div>
        <div className="form-group">
          <label className="form-label">Semaine n°</label>
          <input type="number" className="form-input" min="1" max="16"
            value={form.semaine} onChange={e => setForm(p => ({ ...p, semaine: parseInt(e.target.value) }))} />
        </div>
      </div>
      <div className="form-group">
        <label className="form-label">Commentaire *</label>
        <textarea className="form-textarea" required
          placeholder="Évaluation de la progression, points forts, axes d'amélioration…"
          value={form.commentaire} onChange={e => setForm(p => ({ ...p, commentaire: e.target.value }))} />
      </div>

      {/* Barre de note visuelle */}
      <div style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
          <span className="text-sm text-muted">Appréciation</span>
          <span className="fw-600" style={{ color: form.note >= 14 ? '#0D9E75' : form.note >= 10 ? '#D97706' : '#DC2626' }}>
            {form.note >= 16 ? 'Très bien' : form.note >= 14 ? 'Bien' : form.note >= 12 ? 'Assez bien' : form.note >= 10 ? 'Passable' : 'Insuffisant'}
          </span>
        </div>
        <div className="progress-wrap">
          <div className="progress-bar" style={{
            width: `${(form.note / 20) * 100}%`,
            background: form.note >= 14 ? '#0D9E75' : form.note >= 10 ? '#D97706' : '#DC2626'
          }} />
        </div>
      </div>

      <button type="submit" className="btn btn-primary w-full" disabled={saving} style={{ justifyContent: 'center' }}>
        {saving ? 'Enregistrement…' : 'Enregistrer l\'évaluation'}
      </button>
    </form>
  );
}

export default function MesStag() {
  const [stags, setStags]       = useState([]);
  const [loading, setLoading]   = useState(true);
  const [selected, setSelected] = useState(null);
  const [modal, setModal]       = useState(false);

  const load = () => {
    setLoading(true);
    encadrantAPI.mesStag()
      .then(r => { setStags(r.data.stagiaires); setLoading(false); })
      .catch(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const validerRapport = async stagId => {
    try {
      await encadrantAPI.validerRapport(stagId);
      toast.success('Rapport final validé !');
      load();
    } catch { toast.error('Erreur'); }
  };

  if (loading) return <Loader />;

  return (
    <div>
      <div className="page-header">
        <div className="page-title">Mes stagiaires ({stags.length})</div>
        <div className="page-sub">Suivi, évaluations et validation des rapports</div>
      </div>

      {stags.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 56 }}>
          <div style={{ fontSize: 40, marginBottom: 14 }}>👥</div>
          <div style={{ fontWeight: 600, fontSize: 15, marginBottom: 8 }}>Aucun stagiaire affecté</div>
          <div style={{ color: '#64748B', fontSize: 13.5 }}>Le RH vous affectera des stagiaires après validation.</div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {stags.map(c => {
            const s = c.stagiaire || {};
            return (
              <div key={c.id} className="card">
                {/* Header stagiaire */}
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14, marginBottom: 16 }}>
                  <div className="avatar avatar-lg" style={{ background: '#FEF3C7', color: '#92400E', flexShrink: 0 }}>
                    {initials(s.nom)}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, fontSize: 15 }}>{s.nom}</div>
                    <div className="text-sm text-muted">{s.etablissement} — {s.filiere}</div>
                    <div className="text-sm text-muted mt-4">{s.email} · {s.telephone}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: 11, color: '#64748B', marginBottom: 3 }}>Score IA</div>
                    <div style={{ fontWeight: 700, fontSize: 22, color: '#1E6FD9' }}>{c.score_ia}</div>
                    <div style={{ fontSize: 11, color: '#94A3B8' }}>/100</div>
                  </div>
                </div>

                {/* Informations stage */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10, marginBottom: 16 }}>
                  {[
                    { label: 'Type stage', val: s.type_stage },
                    { label: 'Durée', val: `${c.duree_mois} mois` },
                    { label: 'Début', val: formatDate(c.date_debut) },
                    { label: 'Fin',   val: formatDate(c.date_fin) },
                  ].map(({ label, val }) => (
                    <div key={label} style={{ background: '#F8FAFC', borderRadius: 8, padding: '10px 12px', border: '1px solid #DDE5F0' }}>
                      <div style={{ fontSize: 11, color: '#64748B', marginBottom: 3 }}>{label}</div>
                      <div style={{ fontWeight: 500, fontSize: 13 }}>{val || '—'}</div>
                    </div>
                  ))}
                </div>

                {/* Compétences */}
                {c.competences_extraites && (
                  <div style={{ marginBottom: 14 }}>
                    <div style={{ fontSize: 11.5, fontWeight: 600, color: '#64748B', marginBottom: 6 }}>COMPÉTENCES</div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                      {c.competences_extraites.split(',').filter(Boolean).map((comp, i) => (
                        <span key={i} className="badge badge-blue" style={{ fontSize: 11 }}>{comp.trim()}</span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Thème */}
                {c.theme_suggere && (
                  <div style={{ background: '#EFF6FF', border: '1px solid #BFDBFE', borderRadius: 8, padding: '10px 12px', marginBottom: 14 }}>
                    <div style={{ fontSize: 11, fontWeight: 600, color: '#1E3A5F', marginBottom: 2 }}>THÈME DE STAGE IA</div>
                    <div style={{ fontSize: 13, color: '#1E3A5F' }}>{c.theme_suggere}</div>
                  </div>
                )}

                {/* Actions */}
                <div style={{ display: 'flex', gap: 10 }}>
                  <button
                    onClick={() => { setSelected(c.stagiaire_id || s.id); setModal(true); }}
                    className="btn btn-primary">
                    ✏️ Ajouter une évaluation
                  </button>
                  <button
                    onClick={() => validerRapport(c.stagiaire_id || s.id)}
                    className="btn btn-success">
                     Valider rapport final
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal évaluation */}
      <Modal open={modal} onClose={() => setModal(false)} title="Nouvelle évaluation">
        {selected && (
          <EvalForm
            stagiaireId={selected}
            onDone={() => { setModal(false); load(); }}
          />
        )}
      </Modal>
    </div>
  );
}
