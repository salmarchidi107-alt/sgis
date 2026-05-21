import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function LoginPage() {
  const [form, setForm]   = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');
  const { login } = useAuth();
  const navigate  = useNavigate();

  const DEMO = [
    { label: 'Admin RH',    email: 'rh@marsaMaroc.ma',       pw: 'admin123',      role: 'rh' },
    { label: 'Stagiaire',   email: 'k.alaoui@gmail.com',     pw: 'stagiaire123',  role: 'stagiaire' },
    { label: 'Encadrant',   email: 'm.karimi@marsaMaroc.ma', pw: 'encadrant123',  role: 'encadrant' },
  ];

  const handleSubmit = async e => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      const user = await login(form.email, form.password);
      toast.success(`Bienvenue, ${user.nom} !`);
      if (user.role === 'rh')        navigate('/rh/dashboard');
      else if (user.role === 'encadrant') navigate('/encadrant/dashboard');
      else navigate('/stagiaire/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Identifiants incorrects');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      {/* Left panel */}
      <div className="auth-left">
        <div style={{ maxWidth: 400, color: 'white' }}>
          <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:32 }}>
            <div style={{ width:48, height:48, background:'#1E6FD9', borderRadius:12, display:'flex', alignItems:'center', justifyContent:'center' }}>
              <svg width="26" height="26" viewBox="0 0 26 26" fill="none">
                <rect x="2" y="2" width="10" height="10" rx="2" fill="white"/>
                <rect x="14" y="2" width="10" height="10" rx="2" fill="white" opacity=".5"/>
                <rect x="2" y="14" width="10" height="10" rx="2" fill="white" opacity=".5"/>
                <rect x="14" y="14" width="10" height="10" rx="2" fill="white"/>
              </svg>
            </div>
            <div>
              <div style={{ fontWeight:700, fontSize:18, letterSpacing:'-0.3px' }}>SGIS</div>
              <div style={{ fontSize:12, opacity:.5 }}>Marsa Maroc</div>
            </div>
          </div>
          <h1 style={{ fontSize:32, fontWeight:700, lineHeight:1.2, marginBottom:16 }}>
            Système de Gestion Intelligente des Stagiaires
          </h1>
          <p style={{ opacity:.55, fontSize:15, lineHeight:1.7 }}>
            Plateforme IA pour automatiser la gestion des candidatures de stage, l'analyse OCR des documents et le suivi en temps réel.
          </p>
          <div style={{ marginTop:36, display:'flex', flexDirection:'column', gap:12 }}>
            {[
              { icon:'', text:'Analyse IA automatique des CV' },
              { icon:'', text:'OCR Google Vision pour extraction' },
            ].map((f,i) => (
              <div key={i} style={{ display:'flex', alignItems:'center', gap:12, opacity:.75 }}>
                <span style={{ fontSize:18 }}>{f.icon}</span>
                <span style={{ fontSize:13.5 }}>{f.text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right panel */}
      <div className="auth-right" style={{ flexDirection:'column' }}>
        <div style={{ width:'100%' }}>
          <div className="auth-form-title">Connexion</div>
          <div className="auth-form-sub">Accédez à votre espace SGIS</div>

          {/* Comptes démo */}
          <div style={{ marginBottom:20 }}>
            <div style={{ fontSize:11.5, color:'#94A3B8', marginBottom:8, fontWeight:500 }}>COMPTES DEMO</div>
            <div style={{ display:'flex', gap:6, flexWrap:'wrap' }}>
              {DEMO.map(d => (
                <button key={d.role} onClick={() => setForm({ email:d.email, password:d.pw })}
                  className="btn btn-outline btn-sm">
                  {d.label}
                </button>
              ))}
            </div>
          </div>

          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Email</label>
              <input className="form-input" type="email" required
                value={form.email} onChange={e => setForm({...form, email:e.target.value})}
                placeholder="votre@email.com" />
            </div>
            <div className="form-group">
              <label className="form-label">Mot de passe</label>
              <input className="form-input" type="password" required
                value={form.password} onChange={e => setForm({...form, password:e.target.value})}
                placeholder="••••••••" />
            </div>
            <button type="submit" className="btn btn-primary btn-lg w-full" style={{ marginTop:8 }} disabled={loading}>
              {loading ? 'Connexion…' : 'Se connecter'}
            </button>
          </form>

          <div style={{ textAlign:'center', marginTop:20, fontSize:13, color:'#94A3B8' }}>
            Pas de compte ?{' '}
            <Link to="/register" style={{ color:'#1E6FD9', fontWeight:500, textDecoration:'none' }}>
              Créer un compte stagiaire
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
