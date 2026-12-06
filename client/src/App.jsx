import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import { Navbar } from './components/Navbar.jsx';
import { Footer } from './components/Footer.jsx';
import { LandingPage } from './pages/LandingPage.jsx';
import { ExploreDemoPage } from './pages/ExploreDemoPage.jsx';
import { AuthPage } from './pages/AuthPage.jsx';
import { DashboardPage } from './pages/DashboardPage.jsx';
import { AnalysisPage } from './pages/AnalysisPage.jsx';
import { LegalPage } from './pages/LegalPage.jsx';

function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  if (loading) {
    return (
      <div className="container" style={{ paddingTop: 40 }}>
        <div className="card">Restoring your session...</div>
      </div>
    );
  }
  if (!isAuthenticated) {
    return <Navigate to="/auth?mode=login" replace />;
  }
  return children;
}

function AppRoutes() {
  return (
    <div className="app-shell">
      <Navbar />
      <main className="app-main">
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/explore" element={<ExploreDemoPage />} />
          <Route path="/legal" element={<LegalPage />} />
          <Route path="/auth" element={<AuthPage />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/analysis/snapshot/:snapshotId"
            element={
              <ProtectedRoute>
                <AnalysisPage mode="snapshot" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/analysis/compare/:accountId/:baselineId/:currentId"
            element={
              <ProtectedRoute>
                <AnalysisPage mode="compare" />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
