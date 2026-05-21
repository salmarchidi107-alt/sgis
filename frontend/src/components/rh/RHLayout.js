import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const NAV = [
  { to: '/rh/dashboard',     label: 'Dashboard' },
  { to: '/rh/candidatures',  label: 'Candidatures' },
  { to: '/rh/encadrants',   label: 'Encadrants' },
  { to: '/rh/statistiques', label: 'Statistiques' },
];

export default function RHLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    toast.success('Déconnexion réussie');
    navigate('/login');
  };

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <div className="logo-mark">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <rect x="2" y="2" width="7" height="7" rx="1.5" fill="white"/>
              <rect x="11" y="2" width="7" height="7" rx="1.5" fill="white" opacity=".55"/>
              <rect x="2" y="11" width="7" height="7" rx="1.5" fill="white" opacity=".55"/>
              <rect x="11" y="11" width="7" height="7" rx="1.5" fill="white"/>
            </svg>
          </div>
          <div className="logo-title">SGIS</div>
          <div className="logo-sub">Interface RH — Marsa Maroc</div>
        </div>

        <div className="nav-section">Navigation</div>
        {NAV.map(n => (
          <NavLink key={n.to} to={n.to} className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
            <span style={{ fontSize:16 }}>{n.icon}</span>
            {n.label}
          </NavLink>
        ))}

        <div className="sidebar-footer">
          <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:12 }}>
            <div className="avatar" style={{ background:'#1E6FD9', color:'white' }}>
              {user?.nom?.slice(0,2).toUpperCase()}
            </div>
            <div>
              <div style={{ fontSize:12.5, fontWeight:500, color:'white' }}>{user?.nom}</div>
              <div style={{ fontSize:11, color:'rgba(255,255,255,0.4)' }}>Administrateur RH</div>
            </div>
          </div>
          <button onClick={handleLogout} className="btn btn-outline btn-sm w-full"
            style={{ color:'rgba(255,255,255,0.5)', borderColor:'rgba(255,255,255,0.15)' }}>
            Déconnexion
          </button>
        </div>
      </aside>

      <div className="main-content">
        <header className="topbar">
          <div style={{ fontSize:15, fontWeight:600, color:'#0B1F3A' }}>
            Gestion des Stagiaires — Marsa Maroc
          </div>
          <div style={{ display:'flex', alignItems:'center', gap:10 }}>
            <span className="badge badge-teal">IA Active</span>
            <span className="badge badge-blue">OCR Ready</span>
          </div>
        </header>
        <div className="page-content">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
