import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  BookMarked,
  BookOpen,
  Calendar,
  Clock,
  GraduationCap,
  Landmark,
  MapPin,
  Newspaper,
  Ruler,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { apiClient } from '../services/api';
import type { Agenda, Berita, Layanan, Profil } from '../types';
import {
  Badge,
  ButtonLink,
  Card,
  Container,
  EmptyState,
  ErrorState,
  LoadingState,
  PageMeta,
  SectionHeader,
} from '../components/ui';

export const Home: React.FC = () => {
  const [profil, setProfil] = useState<Profil | null>(null);
  const [layananList, setLayananList] = useState<Layanan[]>([]);
  const [beritaList, setBeritaList] = useState<Berita[]>([]);
  const [agendaList, setAgendaList] = useState<Agenda[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const [profilRes, layananRes, beritaRes, agendaRes] = await Promise.all([
        apiClient.get('/profil/'),
        apiClient.get('/layanan/'),
        apiClient.get('/berita/'),
        apiClient.get('/agenda/?waktu=akan-datang'),
      ]);
      setProfil(profilRes.data);
      setLayananList(layananRes.data.results || layananRes.data);
      setBeritaList(beritaRes.data.results || beritaRes.data);
      setAgendaList(agendaRes.data.results || agendaRes.data);
    } catch (err) {
      console.error('Error fetching home data:', err);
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
          title="Beranda — SD Muhammadiyah 19 Kemlayan Surakarta"
          description="Website resmi profil SD Muhammadiyah 19 Kemlayan Surakarta: pendidikan dasar unggul berlandaskan nilai keislaman."
        />
        <LoadingState label="Memuat informasi sekolah..." />
      </>
    );
  }

  if (error) {
    return (
      <>
        <PageMeta
          title="Beranda — SD Muhammadiyah 19 Kemlayan Surakarta"
          description="Website resmi profil SD Muhammadiyah 19 Kemlayan Surakarta."
        />
        <Container className="ds-section">
          <ErrorState
            description="Tidak dapat memuat data beranda dari server saat ini."
            onRetry={fetchData}
          />
        </Container>
      </>
    );
  }

  const metrics = [
    {
      label: profil?.metrik_1_label || 'NPSN Sekolah',
      value: profil?.metrik_1_nilai || '20328179',
      icon: <BookOpen size={22} aria-hidden="true" />,
    },
    {
      label: profil?.metrik_2_label || 'Status Akreditasi',
      value: profil?.metrik_2_nilai || 'A',
      icon: <Award size={22} aria-hidden="true" />,
    },
    {
      label: profil?.metrik_3_label || 'Luas Area Sekolah',
      value: profil?.metrik_3_nilai || 'Informasi belum tersedia',
      icon: <Ruler size={22} aria-hidden="true" />,
    },
  ];

  return (
    <div>
      <PageMeta
        title={`Beranda — ${profil?.nama || 'SD Muhammadiyah 19 Kemlayan'} Surakarta`}
        description={
          profil?.tentang ||
          'Amal Usaha Muhammadiyah pendidikan dasar resmi di Kemlayan, Kecamatan Serengan, Kota Surakarta.'
        }
      />

      {/* 1. Official Hero Section */}
      <section className="hero">
        <Container>
          <div className="hero__grid">
            <div className="hero__content">
              <span className="ds-eyebrow">
                <Sparkles size={14} aria-hidden="true" />
                <span>Sekolah Dasar Islam Berkemajuan</span>
              </span>

              <h1 className="hero__title">
                {profil?.nama || 'SD Muhammadiyah 19'}{' '}
                <span className="hero__title-accent">Surakarta</span>
              </h1>

              <p className="hero__tagline">
                {profil?.tagline ||
                  'Membentuk Generasi Berkarakter, Berprestasi, dan Berlandaskan Profil Pelajar Muhammadiyah'}
              </p>

              <div className="hero__actions">
                <ButtonLink to="/profil" variant="primary" size="lg">
                  <span>Profil &amp; Visi Misi</span>
                  <ArrowRight size={18} aria-hidden="true" />
                </ButtonLink>
                <ButtonLink to="/layanan" variant="secondary" size="lg">
                  <span>Program Unggulan</span>
                </ButtonLink>
              </div>

              <p className="hero__meta-note">
                <MapPin size={16} aria-hidden="true" />
                <span>
                  {profil?.alamat ||
                    'Jalan Bedoyo Nomor 12, Kemlayan, Kecamatan Serengan, Kota Surakarta'}
                </span>
              </p>
            </div>

            <div className="hero__visual-card">
              {profil?.gambar_utama ? (
                <img
                  src={profil.gambar_utama}
                  alt={profil.nama}
                  className="hero__visual-photo"
                />
              ) : (
                <div className="hero__illustration">
                  <svg
                    className="hero__illustration-pattern"
                    viewBox="0 0 160 160"
                    fill="none"
                    aria-hidden="true"
                  >
                    <circle cx="80" cy="80" r="68" stroke="white" strokeWidth="2" />
                    <circle cx="80" cy="80" r="46" stroke="white" strokeWidth="1.5" />
                    <path
                      d="M80 12 L94 66 L148 80 L94 94 L80 148 L66 94 L12 80 L66 66 Z"
                      stroke="white"
                      strokeWidth="1.5"
                    />
                  </svg>

                  <div className="hero__illustration-head">
                    <span className="hero__illustration-label">Identitas Resmi Institusi</span>
                    <Badge variant="green">Terakreditasi A</Badge>
                  </div>

                  <h2 className="hero__illustration-title">
                    {profil?.nama || 'SD Muhammadiyah 19 Kemlayan'}
                  </h2>

                  <div className="hero__illustration-facts">
                    <div className="hero__fact-box">
                      <span className="hero__fact-label">NPSN Resmi</span>
                      <span className="hero__fact-value">{metrics[0].value}</span>
                    </div>
                    <div className="hero__fact-box">
                      <span className="hero__fact-label">Akreditasi</span>
                      <span className="hero__fact-value">{metrics[1].value}</span>
                    </div>
                  </div>

                  <div className="hero__illustration-footer">
                    <Landmark size={16} aria-hidden="true" />
                    <span>
                      {profil?.organisasi_induk ||
                        'Pimpinan Daerah Muhammadiyah Kota Surakarta'}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </Container>
      </section>

      {/* 2. Official Metrics Strip */}
      <section className="metrics-strip" aria-label="Ringkasan Data Resmi Sekolah">
        <Container>
          <div className="ds-grid ds-grid--3">
            {metrics.map((m) => {
              const isPlaceholder = m.value.toLowerCase().includes('belum tersedia');
              return (
                <div key={m.label} className="metric-card">
                  <div className="metric-card__icon">{m.icon}</div>
                  <div>
                    <span className="metric-card__label">{m.label}</span>
                    <span
                      className={`metric-card__value ${isPlaceholder ? 'metric-card__value--muted' : ''}`}
                    >
                      {m.value}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </Container>
      </section>

      {/* 3. Sambutan Kepala Sekolah / Pimpinan */}
      <section className="ds-section">
        <Container>
          <div className="pillars-grid">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div>
                <span className="ds-eyebrow">Sambutan Pimpinan</span>
                <h2 className="ds-section-header__title">
                  Selamat Datang di Website Resmi SD Muhammadiyah 19 Kemlayan
                </h2>
              </div>
              <p className="ds-lead">
                Puji syukur senantiasa kita panjatkan ke hadirat Allah SWT. Website ini hadir sebagai media informasi resmi bagi orang tua murid, masyarakat, dan stakeholder pendidikan untuk mengenal lebih dekat lingkungan belajar, program kurikulum, serta kegiatan kesiswaan kami di Surakarta.
              </p>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
                Kami berkomitmen menanamkan fondasi keimanan, ketakwaan, serta prestasi akademik yang optimal melalui pembiasaan Islami dan pembelajaran aktif yang menyenangkan.
              </p>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginTop: '0.5rem' }}>
                <div
                  style={{
                    width: '48px',
                    height: '48px',
                    borderRadius: '50%',
                    backgroundColor: 'var(--green-soft)',
                    color: 'var(--green-deep)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 700,
                  }}
                >
                  <GraduationCap size={24} aria-hidden="true" />
                </div>
                <div>
                  <strong style={{ display: 'block', fontSize: '0.975rem' }}>
                    Pihak Pengelola &amp; Dewan Guru
                  </strong>
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                    SD Muhammadiyah 19 Kemlayan Surakarta
                  </span>
                </div>
              </div>
            </div>

            <div className="pillar-list">
              <Card className="pillar-item">
                <div className="pillar-item__icon" aria-hidden="true">
                  <ShieldCheck size={20} />
                </div>
                <div>
                  <h3 style={{ fontSize: '1.05rem', marginBottom: '0.25rem' }}>
                    Pendidikan Berkarakter Islami
                  </h3>
                  <p style={{ fontSize: '0.925rem', color: 'var(--text-secondary)' }}>
                    Pembiasaan shalat berjamaah, tadarus Al-Qur’an, dan budi pekerti luhur setiap hari.
                  </p>
                </div>
              </Card>

              <Card className="pillar-item">
                <div className="pillar-item__icon" aria-hidden="true">
                  <Award size={20} />
                </div>
                <div>
                  <h3 style={{ fontSize: '1.05rem', marginBottom: '0.25rem' }}>
                    Prestasi &amp; Pengembangan Bakat
                  </h3>
                  <p style={{ fontSize: '0.925rem', color: 'var(--text-secondary)' }}>
                    Mendukung potensi siswa dalam bidang akademik, seni, tahfidz, maupun olahraga.
                  </p>
                </div>
              </Card>

              <Card className="pillar-item">
                <div className="pillar-item__icon" aria-hidden="true">
                  <MapPin size={20} />
                </div>
                <div>
                  <h3 style={{ fontSize: '1.05rem', marginBottom: '0.25rem' }}>
                    Lingkungan Belajar Strategis
                  </h3>
                  <p style={{ fontSize: '0.925rem', color: 'var(--text-secondary)' }}>
                    Terletak di jantung Kota Surakarta dengan akses mudah dan suasana yang kondusif.
                  </p>
                </div>
              </Card>
            </div>
          </div>
        </Container>
      </section>

      {/* 4. Program Unggulan Sekolah */}
      <section className="ds-section ds-section--tinted">
        <Container>
          <SectionHeader
            eyebrow="Kurikulum &amp; Pembinaan"
            title="Program Unggulan Sekolah"
            subtitle="Program pendidikan dan pembinaan keislaman terpadu bagi peserta didik."
            actionLabel="Lihat Semua Program"
            actionTo="/layanan"
          />

          {layananList.length > 0 ? (
            <div className="ds-grid ds-grid--3">
              {layananList.slice(0, 3).map((layanan) => (
                <Card key={layanan.id} interactive className="program-card">
                  {layanan.gambar ? (
                    <img
                      src={layanan.gambar}
                      alt={layanan.nama}
                      className="card-media"
                      loading="lazy"
                    />
                  ) : (
                    <div className="card-media--placeholder">
                      <BookMarked size={32} aria-hidden="true" />
                      <span style={{ fontWeight: 700, fontSize: '0.85rem' }}>
                        Program Resmi Sekolah
                      </span>
                    </div>
                  )}
                  <div className="program-card__body">
                    <h3 className="program-card__title">{layanan.nama}</h3>
                    <p className="program-card__desc line-clamp-3">{layanan.ringkasan}</p>
                    <Link to={`/layanan/${layanan.slug}`} className="card-link">
                      <span>Pelajari Detail</span>
                      <ArrowRight size={15} aria-hidden="true" />
                    </Link>
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={<BookMarked size={24} />}
              title="Informasi Program Belum Tersedia"
              description="Daftar program dan layanan sekolah akan ditampilkan setelah dikonfirmasi oleh pihak sekolah."
              action={
                <ButtonLink to="/kontak" variant="secondary" size="sm">
                  Hubungi Sekolah untuk Informasi
                </ButtonLink>
              }
            />
          )}
        </Container>
      </section>

      {/* 5. Berita & Informasi Terbaru */}
      <section className="ds-section">
        <Container>
          <SectionHeader
            eyebrow="Kabar &amp; Pengumuman"
            title="Berita &amp; Kegiatan Terbaru"
            subtitle="Informasi resmi seputar kegiatan belajar mengajar, pengumuman, dan agenda sekolah."
            actionLabel="Semua Berita"
            actionTo="/berita"
          />

          {beritaList.length > 0 ? (
            <div className="ds-grid ds-grid--3">
              {beritaList.slice(0, 3).map((berita) => (
                <Card key={berita.id} interactive className="news-card">
                  {berita.gambar_sampul ? (
                    <img
                      src={berita.gambar_sampul}
                      alt={berita.judul}
                      className="card-media"
                      loading="lazy"
                    />
                  ) : (
                    <div className="card-media--placeholder">
                      <Newspaper size={30} aria-hidden="true" />
                      <span style={{ fontWeight: 700, fontSize: '0.85rem' }}>
                        SD Muh 19 Kemlayan
                      </span>
                    </div>
                  )}
                  <div className="news-card__body">
                    <span className="news-card__date">
                      <Calendar size={14} aria-hidden="true" />
                      <time dateTime={berita.tanggal_terbit}>
                        {new Date(berita.tanggal_terbit).toLocaleDateString('id-ID', {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric',
                        })}
                      </time>
                    </span>
                    <h3 className="news-card__title line-clamp-2">{berita.judul}</h3>
                    <p className="news-card__excerpt line-clamp-3">{berita.ringkasan}</p>
                    <Link to={`/berita/${berita.slug}`} className="card-link">
                      <span>Baca Selengkapnya</span>
                      <ArrowRight size={15} aria-hidden="true" />
                    </Link>
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={<Newspaper size={24} />}
              title="Belum Ada Berita Diterbitkan"
              description="Berita dan pengumuman sekolah yang diterbitkan melalui dashboard pengurus akan muncul di sini."
            />
          )}
        </Container>
      </section>

      {/* 6. Agenda Kegiatan Mendatang */}
      <section className="ds-section ds-section--mint">
        <Container>
          <SectionHeader
            eyebrow="Kalender Akademik"
            title="Agenda Sekolah Mendatang"
            subtitle="Jadwal kegiatan, pertemuan wali murid, dan agenda penting sekolah."
            actionLabel="Lihat Semua Agenda"
            actionTo="/agenda"
          />

          {agendaList.length > 0 ? (
            <div className="ds-grid ds-grid--3">
              {agendaList.slice(0, 3).map((agenda) => {
                const dt = new Date(agenda.waktu_mulai);
                return (
                  <Card key={agenda.id} interactive className="agenda-item">
                    <div className="agenda-date-box">
                      <span className="agenda-date-box__month">
                        {dt.toLocaleString('id-ID', { month: 'short' })}
                      </span>
                      <span className="agenda-date-box__day">{dt.getDate()}</span>
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <h3 style={{ fontSize: '1.0625rem' }}>{agenda.nama_kegiatan}</h3>
                      <div className="agenda-meta">
                        <span className="agenda-meta__item">
                          <Clock size={14} aria-hidden="true" />
                          <span>
                            {dt.toLocaleTimeString('id-ID', {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}{' '}
                            WIB
                          </span>
                        </span>
                        <span className="agenda-meta__item">
                          <MapPin size={14} aria-hidden="true" />
                          <span>{agenda.tempat}</span>
                        </span>
                      </div>
                      {agenda.keterangan && (
                        <p
                          style={{
                            marginTop: '0.5rem',
                            fontSize: '0.875rem',
                            color: 'var(--text-secondary)',
                          }}
                        >
                          {agenda.keterangan}
                        </p>
                      )}
                    </div>
                  </Card>
                );
              })}
            </div>
          ) : (
            <EmptyState
              icon={<Calendar size={24} />}
              title="Belum Ada Agenda Mendatang"
              description="Saat ini belum ada jadwal kegiatan mendatang yang tercatat di sistem."
              action={
                <ButtonLink to="/agenda?waktu=selesai" variant="secondary" size="sm">
                  Lihat Agenda Terlaksana
                </ButtonLink>
              }
            />
          )}
        </Container>
      </section>

      {/* 7. Call To Action Banner */}
      <section className="ds-section">
        <Container>
          <div className="cta-banner">
            <div>
              <h2 className="cta-banner__title">Punya Pertanyaan Seputar Pendaftaran atau Sekolah?</h2>
              <p className="cta-banner__desc">
                Hubungi layanan informasi resmi kami atau sampaikan pesan melalui formulir kontak sekolah.
              </p>
            </div>
            <div className="cta-banner__actions">
              <ButtonLink to="/kontak" variant="white" size="lg">
                <span>Hubungi Kami</span>
                <ArrowRight size={18} aria-hidden="true" />
              </ButtonLink>
              <ButtonLink to="/profil" variant="outline-light" size="lg">
                <span>Profil Lengkap</span>
              </ButtonLink>
            </div>
          </div>
        </Container>
      </section>
    </div>
  );
};
