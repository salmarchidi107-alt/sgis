import React from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const NAV = [
  { to: '/encadrant/dashboard',    label: 'Dashboard' },
  { to: '/encadrant/stagiaires',  label: 'Mes stagiaires' },
];

export default function EncadrantLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <div className="logo-mark" style={{ background: '#D97706' }}>
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <circle cx="7"  cy="7"  r="3.5" fill="white"/>
              <circle cx="13" cy="7"  r="3.5" fill="white" opacity=".5"/>
              <path d="M2 17c0-2.8 2.2-5 5-5s5 2.2 5 5" fill="white" opacity=".7"/>
              <path d="M8 17c0-2.8 2.2-5 5-5s5 2.2 5 5" fill="white" opacity=".4"/>
            </svg>
          </div>
          <div className="logo-title">SGIS</div>
          <div className="logo-sub">Espace Encadrant</div>
        </div>

        <div className="nav-section">Navigation</div>
        {NAV.map(n => (
          <NavLink key={n.to} to={n.to} className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
            <span style={{ fontSize: 16 }}>{n.icon}</span>{n.label}
          </NavLink>
        ))}

        <div className="sidebar-footer">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
            <div className="avatar" style={{ background: '#D97706', color: 'white' }}>
              {user?.nom?.slice(0, 2).toUpperCase()}
            </div>
            <div>
              <div style={{ fontSize: 12.5, fontWeight: 500, color: 'white' }}>{user?.nom}</div>
              <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)' }}>Encadrant</div>
            </div>
          </div>
          <button
            onClick={() => { logout(); navigate('/login'); toast.success('Déconnecté'); }}
            className="btn btn-outline btn-sm w-full"
            style={{ color: 'rgba(255,255,255,0.5)', borderColor: 'rgba(255,255,255,0.15)' }}>
            Déconnexion
          </button>
        </div>
      </aside>

      <div className="main-content">
        <header className="topbar">
          <div style={{ fontSize: 15, fontWeight: 600, color: '#0B1F3A' }}>
            Espace Encadrant — Marsa Maroc
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span className="badge badge-amber">Encadrant</span>
          </div>
        </header>
        <div className="page-content">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
