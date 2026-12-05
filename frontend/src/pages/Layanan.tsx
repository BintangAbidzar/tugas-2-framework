import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookMarked } from 'lucide-react';
import { apiClient } from '../services/api';
import type { Layanan } from '../types';
import {
  ButtonLink,
  Card,
  Container,
  EmptyState,
  ErrorState,
  LoadingState,
  PageHeader,
  PageMeta,
} from '../components/ui';

export const LayananPage: React.FC = () => {
  const [layananList, setLayananList] = useState<Layanan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const fetchLayanan = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const res = await apiClient.get('/layanan/');
      setLayananList(res.data.results || res.data);
    } catch (err) {
      console.error('Error fetching layanan:', err);
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLayanan();
  }, [fetchLayanan]);

  return (
    <div>
      <PageMeta
        title="Layanan &amp; Program — SD Muhammadiyah 19 Kemlayan"
        description="Daftar program pendidikan dan layanan unggulan di SD Muhammadiyah 19 Kemlayan Surakarta."
      />

      <PageHeader
        breadcrumbLabel="Layanan & Program"
        title="Program &amp; Layanan Sekolah"
        subtitle="Program pendidikan kurikuler, pembinaan karakter, dan layanan penunjang bagi peserta didik."
      />

      <section className="ds-section">
        <Container>
          {loading ? (
            <LoadingState label="Memuat daftar program..." />
          ) : error ? (
            <ErrorState
              description="Gagal memuat daftar program dan layanan."
              onRetry={fetchLayanan}
            />
          ) : layananList.length > 0 ? (
            <div className="ds-grid ds-grid--3">
              {layananList.map((layanan) => (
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
                      <BookMarked size={34} aria-hidden="true" />
                      <span style={{ fontWeight: 700, fontSize: '0.85rem' }}>
                        Program Sekolah
                      </span>
                    </div>
                  )}
                  <div className="program-card__body">
                    <h2 className="program-card__title">{layanan.nama}</h2>
                    <p className="program-card__desc line-clamp-3">{layanan.ringkasan}</p>
                    <Link
                      to={`/layanan/${layanan.slug}`}
                      className="ds-btn ds-btn--primary ds-btn--sm ds-btn--full"
                      style={{ marginTop: '0.5rem' }}
                    >
                      <span>Detail Program</span>
                      <ArrowRight size={15} aria-hidden="true" />
                    </Link>
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={<BookMarked size={24} />}
              title="Belum Ada Layanan atau Program"
              description="Informasi program kurikuler dan layanan sekolah akan ditampilkan setelah dikonfirmasi oleh pihak sekolah."
              action={
                <ButtonLink to="/kontak" variant="secondary" size="sm">
                  Hubungi Sekolah
                </ButtonLink>
              }
            />
          )}
        </Container>
      </section>
    </div>
  );
};
