import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, Check, Newspaper, Share2, User } from 'lucide-react';
import { apiClient } from '../services/api';
import type { Berita } from '../types';
import { Button, ButtonLink, Card, Container, LoadingState, PageMeta } from '../components/ui';

export const BeritaDetail: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const [berita, setBerita] = useState<Berita | null>(null);
  const [rekomendasi, setRekomendasi] = useState<Berita[]>([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const fetchDetail = async () => {
      setLoading(true);
      try {
        const res = await apiClient.get(`/berita/${slug}/`);
        setBerita(res.data);

        const recRes = await apiClient.get('/berita/');
        const otherNews = (recRes.data.results || recRes.data)
          .filter((item: Berita) => item.slug !== slug)
          .slice(0, 3);
        setRekomendasi(otherNews);
      } catch (err) {
        console.error('Error fetching berita detail:', err);
        navigate('/404', { replace: true });
      } finally {
        setLoading(false);
      }
    };
    if (slug) fetchDetail();
  }, [slug, navigate]);

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  if (loading) {
    return (
      <>
        <PageMeta
          title="Membaca Berita — SD Muhammadiyah 19 Kemlayan"
          description="Detail berita dan pengumuman SD Muhammadiyah 19 Kemlayan Surakarta."
        />
        <LoadingState label="Memuat artikel..." />
      </>
    );
  }

  if (!berita) return null;

  return (
    <div className="ds-section">
      <PageMeta
        title={`${berita.judul} — SD Muhammadiyah 19 Kemlayan`}
        description={berita.ringkasan}
      />

      <Container>
        <div className="detail-layout">
          <article style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', minWidth: 0 }}>
            <Link to="/berita" className="card-link" style={{ marginTop: 0 }}>
              <ArrowLeft size={16} aria-hidden="true" />
              <span>Kembali ke Daftar Berita</span>
            </Link>

            <h1 style={{ fontSize: 'clamp(1.75rem, 3.6vw, 2.5rem)', lineHeight: 1.2 }}>
              {berita.judul}
            </h1>

            <div className="meta-bar">
              <span className="meta-bar__item">
                <Calendar size={16} color="var(--green-primary)" aria-hidden="true" />
                <time dateTime={berita.tanggal_terbit}>
                  {new Date(berita.tanggal_terbit).toLocaleDateString('id-ID', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                  })}
                </time>
              </span>
              <span className="meta-bar__item">
                <User size={16} color="var(--green-primary)" aria-hidden="true" />
                <span>Pengurus Sekolah</span>
              </span>
              <div style={{ marginLeft: 'auto' }}>
                <Button variant="secondary" size="sm" onClick={handleShare}>
                  {copied ? <Check size={15} aria-hidden="true" /> : <Share2 size={15} aria-hidden="true" />}
                  <span>{copied ? 'Tautan Disalin' : 'Bagikan'}</span>
                </Button>
              </div>
            </div>

            {berita.gambar_sampul ? (
              <img src={berita.gambar_sampul} alt={berita.judul} className="article-cover" />
            ) : (
              <div className="card-media--placeholder" style={{ height: '240px', borderRadius: 'var(--radius-lg)' }}>
                <Newspaper size={40} aria-hidden="true" />
                <span style={{ fontWeight: 700 }}>SD Muhammadiyah 19 Kemlayan</span>
              </div>
            )}

            {berita.ringkasan && <div className="article-callout">{berita.ringkasan}</div>}

            <div className="article-prose">{berita.isi}</div>
          </article>

          <aside>
            <Card className="ds-card__body" >
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <h2 style={{ fontSize: '1.15rem', paddingBottom: '0.75rem', borderBottom: '1px solid var(--border)' }}>
                  Berita Terbaru Lainnya
                </h2>
                {rekomendasi.length > 0 ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {rekomendasi.map((item) => (
                      <Link
                        key={item.id}
                        to={`/berita/${item.slug}`}
                        style={{
                          display: 'block',
                          paddingBottom: '0.9rem',
                          borderBottom: '1px solid var(--border)',
                        }}
                      >
                        <span
                          style={{
                            display: 'block',
                            fontSize: '0.75rem',
                            fontWeight: 700,
                            color: 'var(--green-primary)',
                            textTransform: 'uppercase',
                            marginBottom: '0.25rem',
                          }}
                        >
                          {new Date(item.tanggal_terbit).toLocaleDateString('id-ID', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </span>
                        <span style={{ fontWeight: 700, color: 'var(--text-primary)', lineHeight: 1.4 }}>
                          {item.judul}
                        </span>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                    Belum ada berita lainnya.
                  </p>
                )}

                <ButtonLink to="/berita" variant="primary" size="sm" fullWidth>
                  Lihat Semua Berita
                </ButtonLink>
              </div>
            </Card>
          </aside>
        </div>
      </Container>
    </div>
  );
};
