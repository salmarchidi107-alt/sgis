import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function RegisterPage() {
  const [form, setForm]   = useState({ nom:'', email:'', password:'', telephone:'', etablissement:'', niveau:'Bac+3', filiere:'', type_stage:'Passage' });
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');
  const { register } = useAuth();
  const navigate     = useNavigate();

  const handleSubmit = async e => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      await register(form);
      toast.success('Compte créé avec succès !');
      navigate('/stagiaire/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Erreur lors de la création du compte');
    } finally {
      setLoading(false);
    }
  };

  const f = (field, val) => setForm(p => ({...p, [field]: val}));

  return (
    <div className="auth-page">
      <div className="auth-left">
        <div style={{ maxWidth:400, color:'white' }}>
          <div style={{ fontWeight:700, fontSize:26, marginBottom:16 }}>SGIS — Marsa Maroc</div>
          <p style={{ opacity:.55, fontSize:15, lineHeight:1.7 }}>
            Créez votre compte stagiaire pour déposer votre candidature et suivre son traitement en temps réel.
          </p>
          <div style={{ marginTop:32, padding:'20px', background:'rgba(255,255,255,0.07)', borderRadius:12 }}>
            <div style={{ fontSize:13, opacity:.6, marginBottom:12, fontWeight:600 }}>PROCESSUS AUTOMATISÉ</div>
            {['Dépôt de documents','Analyse OCR automatique','Score IA calculé','Notification WhatsApp'].map((s,i) => (
              <div key={i} style={{ display:'flex', alignItems:'center', gap:10, padding:'6px 0', borderBottom:i<3?'1px solid rgba(255,255,255,0.08)':'none' }}>
                <div style={{ width:22, height:22, borderRadius:'50%', background:'#1E6FD9', display:'flex', alignItems:'center', justifyContent:'center', fontSize:11, fontWeight:600, flexShrink:0 }}>{i+1}</div>
                <span style={{ fontSize:13.5, opacity:.8 }}>{s}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="auth-right" style={{ overflowY:'auto', alignItems:'flex-start', paddingTop:40 }}>
        <div style={{ width:'100%' }}>
          <div className="auth-form-title">Créer un compte</div>
          <div className="auth-form-sub">Espace stagiaire — Marsa Maroc</div>
          {error && <div className="alert alert-error">{error}</div>}
          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Nom complet *</label>
                <input className="form-input" required value={form.nom} onChange={e=>f('nom',e.target.value)} placeholder="Karim Alaoui" />
              </div>
              <div className="form-group">
                <label className="form-label">Téléphone</label>
                <input className="form-input" value={form.telephone} onChange={e=>f('telephone',e.target.value)} placeholder="06XXXXXXXX" />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Email *</label>
              <input className="form-input" type="email" required value={form.email} onChange={e=>f('email',e.target.value)} placeholder="karim@email.com" />
            </div>
            <div className="form-group">
              <label className="form-label">Mot de passe *</label>
              <input className="form-input" type="password" required value={form.password} onChange={e=>f('password',e.target.value)} placeholder="••••••••" />
            </div>
            <div className="form-group">
              <label className="form-label">Établissement</label>
              <input className="form-input" value={form.etablissement} onChange={e=>f('etablissement',e.target.value)} placeholder="ENSAM Rabat" />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Niveau</label>
                <select className="form-select" value={form.niveau} onChange={e=>f('niveau',e.target.value)}>
                  {['Bac+2','Bac+3','Bac+4','Bac+5'].map(n=><option key={n}>{n}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Type de stage</label>
                <select className="form-select" value={form.type_stage} onChange={e=>f('type_stage',e.target.value)}>
                  {["Passage","Alterné","Fin d'étude"].map(t=><option key={t}>{t}</option>)}
                </select>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Filière</label>
              <input className="form-input" value={form.filiere} onChange={e=>f('filiere',e.target.value)} placeholder="Génie Informatique" />
            </div>
            <button type="submit" className="btn btn-primary btn-lg w-full" disabled={loading}>
              {loading ? 'Création…' : 'Créer mon compte'}
            </button>
          </form>
          <div style={{ textAlign:'center', marginTop:16, fontSize:13, color:'#94A3B8' }}>
            Déjà un compte ?{' '}
            <Link to="/login" style={{ color:'#1E6FD9', fontWeight:500, textDecoration:'none' }}>Se connecter</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
