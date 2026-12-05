import React, { useCallback, useEffect, useState } from 'react';
import { Award, BookOpen, Landmark, Mail, MapPin, Phone, Ruler, Target, Users } from 'lucide-react';
import { apiClient } from '../services/api';
import type { Pengurus, Profil } from '../types';
import {
  Badge,
  Card,
  Container,
  EmptyState,
  ErrorState,
  LoadingState,
  PageHeader,
  PageMeta,
  SectionHeader,
} from '../components/ui';

export const ProfilPage: React.FC = () => {
  const [profil, setProfil] = useState<Profil | null>(null);
  const [pengurusList, setPengurusList] = useState<Pengurus[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const [profilRes, pengurusRes] = await Promise.all([
        apiClient.get('/profil/'),
        apiClient.get('/pengurus/'),
      ]);
      setProfil(profilRes.data);
      setPengurusList(pengurusRes.data.results || pengurusRes.data);
    } catch (err) {
      console.error('Error fetching profil:', err);
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  if (loading) {
    return (
      <>
        <PageMeta
          title="Profil Sekolah — SD Muhammadiyah 19 Kemlayan"
          description="Identitas, visi, misi, sejarah, dan susunan pengurus SD Muhammadiyah 19 Kemlayan Surakarta."
        />
        <LoadingState label="Memuat profil sekolah..." />
      </>
    );
  }

  if (error) {
    return (
      <>
        <PageMeta
          title="Profil Sekolah — SD Muhammadiyah 19 Kemlayan"
          description="Profil SD Muhammadiyah 19 Kemlayan Surakarta."
        />
        <Container className="ds-section">
          <ErrorState description="Gagal memuat data profil sekolah." onRetry={fetchData} />
        </Container>
      </>
    );
  }

  return (
    <div>
      <PageMeta
        title={`Profil Sekolah — ${profil?.nama || 'SD Muhammadiyah 19 Kemlayan'}`}
        description={
          profil?.tentang ||
          'Identitas, visi, misi, sejarah, dan susunan pimpinan SD Muhammadiyah 19 Kemlayan Surakarta.'
        }
      />

      <PageHeader
        breadcrumbLabel="Profil"
        title="Profil Sekolah"
        subtitle="Mengenal lebih dekat identitas, sejarah, visi, misi, dan susunan pengurus SD Muhammadiyah 19 Kemlayan Surakarta."
      />

      {/* Identitas Utama */}
      <section className="ds-section">
        <Container>
          <Card className="ds-card__body">
            <div className="pillars-grid">
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <div>
                  <Badge variant="green">
                    <Landmark size={13} aria-hidden="true" />
                    <span>Amal Usaha Muhammadiyah Pendidikan</span>
                  </Badge>
                  <h2 className="ds-section-header__title">{profil?.nama}</h2>
                </div>
                <p className="ds-lead">
                  {profil?.tentang || 'Informasi belum tersedia'}
                </p>

                <div className="ds-grid ds-grid--2">
                  <div className="metric-card">
                    <div className="metric-card__icon" aria-hidden="true">
                      <BookOpen size={18} />
                    </div>
                    <div>
                      <span className="metric-card__label">
                        {profil?.metrik_1_label || 'NPSN'}
                      </span>
                      <span className="metric-card__value">{profil?.metrik_1_nilai}</span>
                    </div>
                  </div>
                  <div className="metric-card">
                    <div className="metric-card__icon" aria-hidden="true">
                      <Award size={18} />
                    </div>
                    <div>
                      <span className="metric-card__label">
                        {profil?.metrik_2_label || 'Akreditasi'}
                      </span>
                      <span className="metric-card__value">{profil?.metrik_2_nilai}</span>
                    </div>
                  </div>
                  <div className="metric-card" style={{ gridColumn: '1 / -1' }}>
                    <div className="metric-card__icon" aria-hidden="true">
                      <Ruler size={18} />
                    </div>
                    <div>
                      <span className="metric-card__label">
                        {profil?.metrik_3_label || 'Luas Lahan'}
                      </span>
                      <span
                        className={`metric-card__value ${
                          profil?.metrik_3_nilai?.toLowerCase().includes('belum tersedia')
                            ? 'metric-card__value--muted'
                            : ''
                        }`}
                      >
                        {profil?.metrik_3_nilai || 'Informasi belum tersedia'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="identity-panel">
                {profil?.gambar_utama && (
                  <img
                    src={profil.gambar_utama}
                    alt={profil.nama}
                    style={{
                      width: '100%',
                      height: '200px',
                      objectFit: 'cover',
                      borderRadius: 'var(--radius-md)',
                    }}
                  />
                )}
                <h3 style={{ fontSize: '1.15rem' }}>Identitas &amp; Alamat Resmi</h3>
                <div className="identity-row">
                  <span className="identity-row__label">Organisasi Naungan</span>
                  <span className="identity-row__value">{profil?.organisasi_induk}</span>
                </div>
                <div className="identity-row">
                  <span className="identity-row__label">Alamat</span>
                  <span className="identity-row__value" style={{ display: 'flex', gap: '0.4rem' }}>
                    <MapPin size={16} style={{ flexShrink: 0, marginTop: '0.2rem', color: 'var(--green-primary)' }} aria-hidden="true" />
                    <span>{profil?.alamat}</span>
                  </span>
                </div>
                <div className="identity-row">
                  <span className="identity-row__label">Telepon</span>
                  <span className="identity-row__value" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <Phone size={15} style={{ color: 'var(--green-primary)' }} aria-hidden="true" />
                    <span>{profil?.telepon}</span>
                  </span>
                </div>
                <div className="identity-row">
                  <span className="identity-row__label">Email</span>
                  <span className="identity-row__value" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', wordBreak: 'break-word' }}>
                    <Mail size={15} style={{ color: 'var(--green-primary)', flexShrink: 0 }} aria-hidden="true" />
                    <span>{profil?.email}</span>
                  </span>
                </div>
              </div>
            </div>
          </Card>
        </Container>
      </section>

      {/* Visi & Misi */}
      <section className="ds-section ds-section--mint">
        <Container>
          <SectionHeader
            eyebrow="Arah Pendidikan"
            title="Visi &amp; Misi Sekolah"
          />

          <div className="ds-grid ds-grid--2">
            <Card className="ds-card__body">
              <div className="pillar-item__icon" style={{ marginBottom: '1rem' }} aria-hidden="true">
                <Target size={22} />
              </div>
              <h3 style={{ fontSize: '1.35rem', marginBottom: '1rem' }}>Visi Sekolah</h3>
              <blockquote className="article-callout">
                {profil?.visi || 'Informasi belum tersedia'}
              </blockquote>
            </Card>

            <Card className="ds-card__body">
              <div className="pillar-item__icon" style={{ marginBottom: '1rem' }} aria-hidden="true">
                <BookOpen size={22} />
              </div>
              <h3 style={{ fontSize: '1.35rem', marginBottom: '1rem' }}>Misi Sekolah</h3>
              <div
                style={{
                  whiteSpace: 'pre-line',
                  color: 'var(--text-secondary)',
                  lineHeight: 1.75,
                }}
              >
                {profil?.misi || 'Informasi belum tersedia'}
              </div>
            </Card>
          </div>
        </Container>
      </section>

      {/* Sejarah */}
      <section className="ds-section">
        <Container>
          <Card className="ds-card__body">
            <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem', paddingBottom: '0.75rem', borderBottom: '1px solid var(--border)' }}>
              Sejarah Singkat
            </h2>
            <p className="article-prose">
              {profil?.sejarah ||
                'Informasi sejarah resmi akan ditambahkan setelah verifikasi pihak sekolah.'}
            </p>
          </Card>
        </Container>
      </section>

      {/* Pengurus */}
      <section className="ds-section ds-section--tinted">
        <Container>
          <SectionHeader
            eyebrow="Struktur Pengelola"
            title="Susunan Pengurus &amp; Pimpinan"
            subtitle="Pimpinan dan pengurus sekolah yang tercatat."
          />

          {pengurusList.length > 0 ? (
            <div className="ds-grid ds-grid--4">
              {pengurusList.map((p) => (
                <Card key={p.id} className="pengurus-card">
                  {p.foto ? (
                    <img src={p.foto} alt={p.nama} className="pengurus-avatar" loading="lazy" />
                  ) : (
                    <div className="pengurus-avatar pengurus-avatar--fallback" aria-hidden="true">
                      {p.nama.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div>
                    <h3 style={{ fontSize: '1.05rem' }}>{p.nama}</h3>
                    <p style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--green-primary)', marginTop: '0.2rem' }}>
                      {p.jabatan}
                    </p>
                    {p.periode && (
                      <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                        Periode: {p.periode}
                      </p>
                    )}
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={<Users size={24} />}
              title="Data Pengurus Belum Tersedia"
              description="Susunan kepala sekolah dan pengurus akan ditampilkan setelah dikonfirmasi oleh pihak sekolah."
            />
          )}
        </Container>
      </section>
    </div>
  );
};
