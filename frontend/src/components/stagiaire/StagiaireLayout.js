import React from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const NAV = [
  { to:'/stagiaire/dashboard',   label:'Mon espace' },
  { to:'/stagiaire/dossier',     label:'Ma candidature' },
  { to:'/stagiaire/evaluations', label:'Évaluations' },
];

export default function StagiaireLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <div className="logo-mark" style={{ background:'#0D9E75' }}>
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <circle cx="10" cy="7" r="4" fill="white"/>
              <path d="M3 18c0-3.9 3.1-7 7-7s7 3.1 7 7" fill="white" opacity=".5"/>
            </svg>
          </div>
          <div className="logo-title">SGIS</div>
          <div className="logo-sub">Espace Stagiaire</div>
        </div>
        <div className="nav-section">Navigation</div>
        {NAV.map(n => (
          <NavLink key={n.to} to={n.to} className={({isActive})=>`nav-link${isActive?' active':''}`}>
            <span style={{ fontSize:16 }}>{n.icon}</span>{n.label}
          </NavLink>
        ))}
        <div className="sidebar-footer">
          <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:12 }}>
            <div className="avatar" style={{ background:'#0D9E75', color:'white' }}>
              {user?.nom?.slice(0,2).toUpperCase()}
            </div>
            <div>
              <div style={{ fontSize:12.5, fontWeight:500, color:'white' }}>{user?.nom}</div>
              <div style={{ fontSize:11, color:'rgba(255,255,255,0.4)' }}>Stagiaire</div>
            </div>
          </div>
          <button onClick={()=>{ logout(); navigate('/login'); toast.success('Déconnecté'); }}
            className="btn btn-outline btn-sm w-full"
            style={{ color:'rgba(255,255,255,0.5)', borderColor:'rgba(255,255,255,0.15)' }}>
            Déconnexion
          </button>
        </div>
      </aside>
      <div className="main-content">
        <header className="topbar">
          <div style={{ fontSize:15, fontWeight:600, color:'#0B1F3A' }}>Mon espace stagiaire — Marsa Maroc</div>
          <span className="badge badge-teal">IA Active</span>
        </header>
        <div className="page-content"><Outlet /></div>
      </div>
    </div>
  );
}
