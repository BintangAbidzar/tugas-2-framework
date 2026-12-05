import React from 'react';
import { AlertTriangle, Home as HomeIcon, Newspaper } from 'lucide-react';
import { ButtonLink, Card, PageMeta } from '../components/ui';

export const NotFound: React.FC = () => {
  return (
    <div className="notfound-wrap">
      <PageMeta
        title="404 Halaman Tidak Ditemukan — SD Muhammadiyah 19 Kemlayan"
        description="Halaman yang Anda cari tidak tersedia di website SD Muhammadiyah 19 Kemlayan Surakarta."
      />

      <Card className="notfound-card">
        <div className="ds-state__icon" style={{ backgroundColor: 'var(--warning-bg)', color: 'var(--warning)' }}>
          <AlertTriangle size={28} aria-hidden="true" />
        </div>
        <span className="notfound-code">404</span>
        <h1 style={{ fontSize: '1.6rem' }}>Halaman Tidak Ditemukan</h1>
        <p style={{ color: 'var(--text-secondary)', maxWidth: '26rem' }}>
          Maaf, halaman atau konten yang Anda tuju tidak tersedia, telah dihapus, atau alamat URL
          tidak valid.
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0.75rem', marginTop: '0.5rem' }}>
          <ButtonLink to="/" variant="primary">
            <HomeIcon size={17} aria-hidden="true" />
            <span>Kembali ke Beranda</span>
          </ButtonLink>
          <ButtonLink to="/berita" variant="secondary">
            <Newspaper size={17} aria-hidden="true" />
            <span>Lihat Berita</span>
          </ButtonLink>
        </div>
      </Card>
    </div>
  );
};
