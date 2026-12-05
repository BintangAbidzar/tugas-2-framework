import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, BookMarked, Check, Share2 } from 'lucide-react';
import { apiClient } from '../services/api';
import type { Layanan } from '../types';
import { Button, Card, Container, LoadingState, PageMeta } from '../components/ui';

export const LayananDetail: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const [layanan, setLayanan] = useState<Layanan | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const fetchDetail = async () => {
      setLoading(true);
      try {
        const res = await apiClient.get(`/layanan/${slug}/`);
        setLayanan(res.data);
      } catch (err) {
        console.error('Error fetching layanan detail:', err);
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
          title="Detail Program — SD Muhammadiyah 19 Kemlayan"
          description="Detail program dan layanan pendidikan SD Muhammadiyah 19 Kemlayan Surakarta."
        />
        <LoadingState label="Memuat detail program..." />
      </>
    );
  }

  if (!layanan) return null;

  return (
    <div className="ds-section">
      <PageMeta
        title={`${layanan.nama} — SD Muhammadiyah 19 Kemlayan`}
        description={layanan.ringkasan}
      />

      <Container>
        <div style={{ maxWidth: '52rem', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <Link to="/layanan" className="card-link" style={{ marginTop: 0 }}>
            <ArrowLeft size={16} aria-hidden="true" />
            <span>Kembali ke Daftar Layanan</span>
          </Link>

          <Card>
            {layanan.gambar ? (
              <img src={layanan.gambar} alt={layanan.nama} className="article-cover" />
            ) : (
              <div className="card-media--placeholder" style={{ height: '220px' }}>
                <BookMarked size={44} aria-hidden="true" />
              </div>
            )}

            <div className="ds-card__body" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-start', justifyContent: 'space-between', gap: '1rem' }}>
                <h1 style={{ fontSize: 'clamp(1.6rem, 3vw, 2.25rem)' }}>{layanan.nama}</h1>
                <Button variant="secondary" size="sm" onClick={handleShare}>
                  {copied ? <Check size={15} aria-hidden="true" /> : <Share2 size={15} aria-hidden="true" />}
                  <span>{copied ? 'Tautan Disalin' : 'Bagikan'}</span>
                </Button>
              </div>

              <div className="article-callout">{layanan.ringkasan}</div>

              <div className="article-prose">{layanan.deskripsi}</div>
            </div>
          </Card>
        </div>
      </Container>
    </div>
  );
};
