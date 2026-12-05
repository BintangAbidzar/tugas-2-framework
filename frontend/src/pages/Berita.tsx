import React, { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Calendar, ChevronLeft, ChevronRight, Newspaper, Search, X } from 'lucide-react';
import { apiClient } from '../services/api';
import type { Berita } from '../types';
import {
  Button,
  Card,
  Container,
  EmptyState,
  ErrorState,
  LoadingState,
  PageHeader,
  PageMeta,
} from '../components/ui';

export const BeritaPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const pageParam = searchParams.get('page') || '1';
  const queryParam = searchParams.get('q') || '';

  const [beritaList, setBeritaList] = useState<Berita[]>([]);
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [searchTerm, setSearchTerm] = useState(queryParam);

  const pageSize = 6;
  const currentPage = Math.max(1, parseInt(pageParam, 10) || 1);
  const totalPages = Math.ceil(count / pageSize) || 1;

  useEffect(() => {
    setSearchTerm(queryParam);
  }, [queryParam]);

  const fetchBerita = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const params: Record<string, string | number> = { page: currentPage };
      if (queryParam) {
        params.search = queryParam;
      }
      const res = await apiClient.get('/berita/', { params });
      setBeritaList(res.data.results || res.data);
      setCount(res.data.count ?? (res.data.results || res.data).length);
    } catch (err) {
      console.error('Error fetching berita:', err);
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [currentPage, queryParam]);

  useEffect(() => {
    fetchBerita();
  }, [fetchBerita]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params: Record<string, string> = { page: '1' };
    if (searchTerm.trim()) params.q = searchTerm.trim();
    setSearchParams(params);
  };

  const handleClearSearch = () => {
    setSearchTerm('');
    setSearchParams({ page: '1' });
  };

  const handlePageChange = (newPage: number) => {
    const params: Record<string, string> = { page: newPage.toString() };
    if (queryParam) params.q = queryParam;
    setSearchParams(params);
  };

  return (
    <div>
      <PageMeta
        title="Berita &amp; Informasi — SD Muhammadiyah 19 Kemlayan"
        description="Berita terbaru, pengumuman, dan artikel kegiatan SD Muhammadiyah 19 Kemlayan Surakarta."
      />

      <PageHeader
        breadcrumbLabel="Berita"
        title="Berita &amp; Informasi"
        subtitle="Kumpulan berita terbaru, pengumuman resmi, dan dokumentasi kegiatan sekolah."
      >
        <form onSubmit={handleSearchSubmit} className="search-bar" role="search">
          <div className="ds-input-wrap" style={{ flex: '1 1 auto' }}>
            <span className="ds-input-icon" aria-hidden="true">
              <Search size={18} />
            </span>
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Cari berita berdasarkan judul atau isi..."
              aria-label="Cari berita"
              className="ds-input ds-input--with-icon"
            />
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <Button type="submit" variant="primary">
              Cari
            </Button>
            {queryParam && (
              <Button type="button" variant="secondary" onClick={handleClearSearch} aria-label="Reset pencarian">
                <X size={16} aria-hidden="true" />
              </Button>
            )}
          </div>
        </form>
      </PageHeader>

      <section className="ds-section">
        <Container>
          {loading ? (
            <LoadingState label="Memuat daftar berita..." />
          ) : error ? (
            <ErrorState description="Gagal memuat berita dari server." onRetry={fetchBerita} />
          ) : beritaList.length > 0 ? (
            <>
              <div className="ds-grid ds-grid--3">
                {beritaList.map((berita) => (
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
                      <h2 className="news-card__title line-clamp-2">{berita.judul}</h2>
                      <p className="news-card__excerpt line-clamp-3">{berita.ringkasan}</p>
                      <Link to={`/berita/${berita.slug}`} className="card-link">
                        <span>Baca Selengkapnya</span>
                        <ArrowRight size={15} aria-hidden="true" />
                      </Link>
                    </div>
                  </Card>
                ))}
              </div>

              {totalPages > 1 && (
                <nav className="pagination" aria-label="Navigasi Halaman Berita">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage <= 1}
                  >
                    <ChevronLeft size={16} aria-hidden="true" />
                    <span>Sebelumnya</span>
                  </Button>
                  <span className="pagination__info">
                    Halaman {currentPage} dari {totalPages}
                  </span>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage >= totalPages}
                  >
                    <span>Berikutnya</span>
                    <ChevronRight size={16} aria-hidden="true" />
                  </Button>
                </nav>
              )}
            </>
          ) : (
            <EmptyState
              icon={<Newspaper size={24} />}
              title={queryParam ? 'Berita Tidak Ditemukan' : 'Belum Ada Berita Diterbitkan'}
              description={
                queryParam
                  ? `Tidak ada berita yang cocok dengan kata kunci "${queryParam}".`
                  : 'Belum ada berita sekolah yang diterbitkan saat ini.'
              }
              action={
                queryParam ? (
                  <Button variant="secondary" size="sm" onClick={handleClearSearch}>
                    Tampilkan Semua Berita
                  </Button>
                ) : undefined
              }
            />
          )}
        </Container>
      </section>
    </div>
  );
};
