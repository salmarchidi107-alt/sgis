import React, { useEffect, useState } from 'react';
import { encadrantAPI } from '../../services/api';
import { Loader } from '../../components/common/Utils';

export default function Encadrants() {
  const [encs, setEncs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    encadrantAPI.liste().then(r => { setEncs(r.data.encadrants); setLoading(false); }).catch(()=>setLoading(false));
  }, []);

  if (loading) return <Loader />;

  return (
    <div>
      <div className="page-header">
        <div className="page-title">Encadrants ({encs.length})</div>
        <div className="page-sub">Capacités d'accueil et affectations</div>
      </div>
      <div className="three-col">
        {encs.map(e => (
          <div key={e.id} className="card">
            <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:14 }}>
              <div className="avatar avatar-lg" style={{ background:'#EFF6FF', color:'#1D4ED8', fontSize:15 }}>
                {e.nom.split(' ').map(w=>w[0]).join('').slice(0,2)}
              </div>
              <div>
                <div className="fw-500">{e.nom}</div>
                <div className="text-sm text-muted">{e.division}</div>
              </div>
            </div>
            <div style={{ marginBottom:10 }}>
              <div className="text-sm text-muted" style={{ marginBottom:4 }}>Email</div>
              <div className="text-sm">{e.email}</div>
            </div>
            <div>
              <div style={{ display:'flex', justifyContent:'space-between', marginBottom:5 }}>
                <span className="text-sm text-muted">Capacité</span>
                <span className="text-sm fw-500">{e.nb_stagiaires}/{e.capacite}</span>
              </div>
              <div className="progress-wrap">
                <div className="progress-bar" style={{ width:`${Math.min((e.nb_stagiaires/e.capacite)*100,100)}%`, background: e.disponible ? '#1E6FD9' : '#DC2626' }} />
              </div>
            </div>
            <div style={{ marginTop:12 }}>
              {e.disponible
                ? <span className="badge badge-teal">Disponible</span>
                : <span className="badge badge-red">Complet</span>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
