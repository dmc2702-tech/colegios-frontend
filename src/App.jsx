import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { CampanaProvider } from './context/CampanaContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import ClienteDetallePage from './pages/ClienteDetallePage';
import ReclamacionesPage from './pages/ReclamacionesPage';
import AdministracionPage from './pages/AdministracionPage';
import LoteDetallePage from './pages/LoteDetallePage';
import ExpedicionDetallePage from './pages/ExpedicionDetallePage';

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<LoginPage />} />

            <Route
              element={
                <ProtectedRoute>
                  <CampanaProvider>
                    <Layout />
                  </CampanaProvider>
                </ProtectedRoute>
              }
            >
              <Route path="/" element={<DashboardPage />} />
              <Route path="/clientes/:id" element={<ClienteDetallePage />} />
              <Route path="/lotes/:id" element={<LoteDetallePage />} />
              <Route path="/expediciones/:id" element={<ExpedicionDetallePage />} />
              <Route path="/reclamaciones" element={<ReclamacionesPage />} />
              <Route path="/administracion" element={<AdministracionPage />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
