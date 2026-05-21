import React, { useEffect, useState } from 'react';
import { rhAPI } from '../../services/api';
import { Loader } from '../../components/common/Utils';
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const COLORS = ['#1E6FD9','#0D9E75','#D97706','#DC2626','#7C3AED','#0891B2'];

export default function Statistiques() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    rhAPI.stats().then(r => { setStats(r.data); setLoading(false); }).catch(()=>setLoading(false));
  }, []);

  if (loading) return <Loader />;

  const statutLabels = { soumise:'Soumise', en_ocr:'OCR', en_analyse:'Analyse', en_attente:'En attente', acceptee:'Acceptée', refusee:'Refusée', refusee_auto:'Refus auto' };

  return (
    <div>
      <div className="page-header">
        <div className="page-title">Statistiques</div>
        <div className="page-sub">Analyse des candidatures et performance IA</div>
      </div>
      <div className="two-col">
        <div className="card">
          <div className="card-title" style={{ marginBottom:20 }}>Répartition par statut</div>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie data={stats.par_statut.map(d=>({...d, name: statutLabels[d.statut]||d.statut}))}
                dataKey="count" nameKey="name" cx="50%" cy="50%" outerRadius={90} label={({name,percent})=>`${name} ${Math.round(percent*100)}%`} labelLine={false}>
                {stats.par_statut.map((_,i)=><Cell key={i} fill={COLORS[i%COLORS.length]} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="card">
          <div className="card-title" style={{ marginBottom:20 }}>Répartition par type de stage</div>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={stats.par_type.map(d=>({name:d.type||'Inconnu', count:d.count}))}>
              <XAxis dataKey="name" tick={{ fontSize:12 }} />
              <YAxis tick={{ fontSize:12 }} />
              <Tooltip />
              <Bar dataKey="count" fill="#1E6FD9" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
