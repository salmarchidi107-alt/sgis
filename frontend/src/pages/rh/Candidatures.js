import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { candidatureAPI } from '../../services/api';
import { StatusBadge, ScoreBar, formatDate, initials, Loader } from '../../components/common/Utils';

const STATUTS = ['','soumise','en_attente','en_analyse','acceptee','refusee','refusee_auto'];

export default function Candidatures() {
  const [cands, setCands]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [filtre, setFiltre]   = useState('');
  const [search, setSearch]   = useState('');

  const load = (statut) => {
    setLoading(true);
    candidatureAPI.liste(statut ? { statut } : {})
      .then(r => { setCands(r.data.candidatures); setLoading(false); })
      .catch(() => setLoading(false));
  };

  useEffect(() => { load(filtre); }, [filtre]);

  const filtered = cands.filter(c => {
    if (!search) return true;
    const s = search.toLowerCase();
    return (c.stagiaire?.nom || '').toLowerCase().includes(s)
        || (c.stagiaire?.etablissement || '').toLowerCase().includes(s)
        || (c.stagiaire?.email || '').toLowerCase().includes(s);
  });

  return (
    <div>
      <div className="page-header">
        <div className="page-title">Candidatures ({cands.length})</div>
        <div className="page-sub">Gestion et traitement des dossiers de stage</div>
      </div>

      {/* Filtres */}
      <div className="card" style={{ marginBottom:20 }}>
        <div style={{ display:'flex', gap:12, alignItems:'center', flexWrap:'wrap' }}>
          <input className="form-input" style={{ maxWidth:280 }} placeholder="Rechercher nom, école, email…"
            value={search} onChange={e => setSearch(e.target.value)} />
          <select className="form-select" style={{ maxWidth:200 }} value={filtre} onChange={e => setFiltre(e.target.value)}>
            <option value="">Tous les statuts</option>
            {STATUTS.filter(Boolean).map(s => <option key={s} value={s}>{s.replace('_',' ')}</option>)}
          </select>
          <span className="badge badge-gray">{filtered.length} résultat(s)</span>
        </div>
      </div>

      {/* Table */}
      <div className="card">
        {loading ? <Loader /> : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Stagiaire</th>
                  <th>École</th>
                  <th>Type</th>
                  <th>Compétences IA</th>
                  <th>Score</th>
                  <th>Durée</th>
                  <th>Convention</th>
                  <th>Statut</th>
                  <th>Date</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan={10} style={{ textAlign:'center', padding:40, color:'#94A3B8' }}>Aucune candidature trouvée</td></tr>
                ) : filtered.map(c => (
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
                    <td className="text-sm">{c.stagiaire?.etablissement}</td>
                    <td><span className="badge badge-blue">{c.stagiaire?.type_stage}</span></td>
                    <td>
                      <div style={{ display:'flex', gap:4, flexWrap:'wrap', maxWidth:180 }}>
                        {(c.competences_extraites || '').split(',').slice(0,3).map((comp,i) => (
                          <span key={i} className="badge badge-gray" style={{ fontSize:10.5 }}>{comp.trim()}</span>
                        ))}
                      </div>
                    </td>
                    <td>
                      <div style={{ display:'flex', alignItems:'center', gap:6 }}>
                        <ScoreBar score={c.score_ia} />
                        <span className="text-sm fw-500">{c.score_ia}</span>
                      </div>
                    </td>
                    <td className="text-sm">{c.duree_mois ? `${c.duree_mois} mois` : '—'}</td>
                    <td>
                      {c.duree_mois > 3
                        ? <span className="badge badge-red">Invalide {c.duree_mois}m</span>
                        : c.duree_mois > 0
                          ? <span className="badge badge-teal">Valide {c.duree_mois}m</span>
                          : <span className="badge badge-gray">—</span>}
                    </td>
                    <td><StatusBadge statut={c.statut} /></td>
                    <td className="text-sm text-muted">{formatDate(c.created_at)}</td>
                    <td>
                      <Link to={`/rh/candidatures/${c.id}`} className="btn btn-outline btn-sm">Dossier</Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
