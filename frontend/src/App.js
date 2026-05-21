import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';

// Pages
import LoginPage    from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';

// Layouts par rôle
import RHLayout       from './components/rh/RHLayout';
import StagiaireLayout from './components/stagiaire/StagiaireLayout';
import EncadrantLayout from './components/encadrant/EncadrantLayout';

// RH Pages
import RHDashboard    from './pages/rh/RHDashboard';
import Candidatures   from './pages/rh/Candidatures';
import DetailDossier  from './pages/rh/DetailDossier';
import Encadrants     from './pages/rh/Encadrants';
import Statistiques   from './pages/rh/Statistiques';

// Stagiaire Pages
import StagDashboard  from './pages/stagiaire/StagDashboard';
import MonDossier     from './pages/stagiaire/MonDossier';
import Evaluations    from './pages/stagiaire/Evaluations';

// Encadrant Pages
import EncDashboard   from './pages/encadrant/EncDashboard';
import MesStag        from './pages/encadrant/MesStag';

function PrivateRoute({ children, roles }) {
  const { user, loading } = useAuth();
  if (loading) return <div style={{ display:'flex',alignItems:'center',justifyContent:'center',height:'100vh',color:'#64748B' }}>Chargement…</div>;
  if (!user)   return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return children;
}

function HomeRedirect() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === 'rh')        return <Navigate to="/rh/dashboard" replace />;
  if (user.role === 'encadrant') return <Navigate to="/encadrant/dashboard" replace />;
  return <Navigate to="/stagiaire/dashboard" replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <Toaster position="top-right" toastOptions={{ duration: 4000, style: { fontFamily: 'DM Sans, sans-serif', fontSize: '13.5px' } }} />
      <BrowserRouter>
        <Routes>
          {/* Public */}
          <Route path="/login"    element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/"         element={<HomeRedirect />} />

          {/* RH */}
          <Route path="/rh" element={<PrivateRoute roles={['rh']}><RHLayout /></PrivateRoute>}>
            <Route path="dashboard"     element={<RHDashboard />} />
            <Route path="candidatures"  element={<Candidatures />} />
            <Route path="candidatures/:id" element={<DetailDossier />} />
            <Route path="encadrants"    element={<Encadrants />} />
            <Route path="statistiques"  element={<Statistiques />} />
            <Route index element={<Navigate to="dashboard" replace />} />
          </Route>

          {/* Stagiaire */}
          <Route path="/stagiaire" element={<PrivateRoute roles={['stagiaire']}><StagiaireLayout /></PrivateRoute>}>
            <Route path="dashboard" element={<StagDashboard />} />
            <Route path="dossier"   element={<MonDossier />} />
            <Route path="evaluations" element={<Evaluations />} />
            <Route index element={<Navigate to="dashboard" replace />} />
          </Route>

          {/* Encadrant */}
          <Route path="/encadrant" element={<PrivateRoute roles={['encadrant']}><EncadrantLayout /></PrivateRoute>}>
            <Route path="dashboard"   element={<EncDashboard />} />
            <Route path="stagiaires"  element={<MesStag />} />
            <Route index element={<Navigate to="dashboard" replace />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
