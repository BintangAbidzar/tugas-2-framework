import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Layout } from './components/Layout';

import { Home } from './pages/Home';
import { ProfilPage } from './pages/Profil';
import { LayananPage } from './pages/Layanan';
import { LayananDetail } from './pages/LayananDetail';
import { BeritaPage } from './pages/Berita';
import { BeritaDetail } from './pages/BeritaDetail';
import { AgendaPage } from './pages/Agenda';
import { Kontak } from './pages/Kontak';
import { NotFound } from './pages/NotFound';
import { Login } from './pages/Login';
import { Dashboard } from './pages/Dashboard';

const App: React.FC = () => {
  return (
    <Router>
      <Routes>
        <Route path="/kelola" element={<Dashboard />} />
        <Route
          path="*"
          element={
            <Layout>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/profil" element={<ProfilPage />} />
                <Route path="/layanan" element={<LayananPage />} />
                <Route path="/layanan/:slug" element={<LayananDetail />} />
                <Route path="/berita" element={<BeritaPage />} />
                <Route path="/berita/:slug" element={<BeritaDetail />} />
                <Route path="/agenda" element={<AgendaPage />} />
                <Route path="/kontak" element={<Kontak />} />
                <Route path="/masuk" element={<Login />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Layout>
          }
        />
      </Routes>
    </Router>
  );
};

export default App;
