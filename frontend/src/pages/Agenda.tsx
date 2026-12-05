import React, { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Calendar, Clock, MapPin } from 'lucide-react';
import { apiClient } from '../services/api';
import type { Agenda } from '../types';
import {
  Badge,
  Card,
  Container,
  EmptyState,
  ErrorState,
  LoadingState,
  PageHeader,
  PageMeta,
} from '../components/ui';

export const AgendaPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const waktuFilter = searchParams.get('waktu') === 'selesai' ? 'selesai' : 'akan-datang';

  const [agendaList, setAgendaList] = useState<Agenda[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const fetchAgenda = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const res = await apiClient.get('/agenda/', {
        params: { waktu: waktuFilter },
      });
      setAgendaList(res.data.results || res.data);
    } catch (err) {
      console.error('Error fetching agenda:', err);
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [waktuFilter]);

  useEffect(() => {
    fetchAgenda();
  }, [fetchAgenda]);

  const handleTabChange = (waktu: 'akan-datang' | 'selesai') => {
    setSearchParams({ waktu });
  };

  return (
    <div>
      <PageMeta
        title="Agenda Kegiatan — SD Muhammadiyah 19 Kemlayan"
        description="Jadwal kegiatan mendatang dan agenda yang telah terlaksana di SD Muhammadiyah 19 Kemlayan Surakarta."
      />

      <PageHeader
        breadcrumbLabel="Agenda"
        title="Agenda Kegiatan Sekolah"
        subtitle="Jadwal acara, rapat, dan kegiatan terkonfirmasi di SD Muhammadiyah 19 Kemlayan Surakarta."
      >
        <div style={{ marginTop: '1.25rem' }}>
          <div className="tab-group" role="tablist" aria-label="Filter waktu agenda">
            <button
              type="button"
              role="tab"
              aria-selected={waktuFilter === 'akan-datang'}
              onClick={() => handleTabChange('akan-datang')}
              className={`tab-btn ${waktuFilter === 'akan-datang' ? 'is-active' : ''}`}
            >
              Akan Datang
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={waktuFilter === 'selesai'}
              onClick={() => handleTabChange('selesai')}
              className={`tab-btn ${waktuFilter === 'selesai' ? 'is-active' : ''}`}
            >
              Telah Selesai
            </button>
          </div>
        </div>
      </PageHeader>

      <section className="ds-section">
        <Container>
          {loading ? (
            <LoadingState label="Memuat agenda kegiatan..." />
          ) : error ? (
            <ErrorState description="Gagal memuat daftar agenda." onRetry={fetchAgenda} />
          ) : agendaList.length > 0 ? (
            <div className="ds-grid ds-grid--3">
              {agendaList.map((agenda) => {
                const dt = new Date(agenda.waktu_mulai);
                return (
                  <Card key={agenda.id} className="ds-card__body">
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                          <div className="agenda-date-box">
                            <span className="agenda-date-box__month">
                              {dt.toLocaleString('id-ID', { month: 'short' })}
                            </span>
                            <span className="agenda-date-box__day">{dt.getDate()}</span>
                          </div>
                          <div>
                            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', display: 'block' }}>
                              {dt.toLocaleDateString('id-ID', { weekday: 'long' })}
                            </span>
                            <span style={{ fontWeight: 700, fontSize: '0.95rem' }}>
                              {dt.toLocaleDateString('id-ID', {
                                day: 'numeric',
                                month: 'long',
                                year: 'numeric',
                              })}
                            </span>
                          </div>
                        </div>
                        <Badge variant={waktuFilter === 'akan-datang' ? 'green' : 'neutral'}>
                          {waktuFilter === 'akan-datang' ? 'Mendatang' : 'Selesai'}
                        </Badge>
                      </div>

                      <h2 style={{ fontSize: '1.15rem' }}>{agenda.nama_kegiatan}</h2>

                      <div className="agenda-meta">
                        <span className="agenda-meta__item">
                          <Clock size={15} color="var(--green-primary)" aria-hidden="true" />
                          <span>
                            Pukul{' '}
                            {dt.toLocaleTimeString('id-ID', {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}{' '}
                            WIB
                          </span>
                        </span>
                        <span className="agenda-meta__item">
                          <MapPin size={15} color="var(--green-primary)" aria-hidden="true" />
                          <span>{agenda.tempat}</span>
                        </span>
                      </div>

                      {agenda.keterangan && (
                        <p
                          style={{
                            fontSize: '0.9rem',
                            color: 'var(--text-secondary)',
                            backgroundColor: 'var(--bg-canvas)',
                            padding: '0.85rem',
                            borderRadius: 'var(--radius-md)',
                            border: '1px solid var(--border)',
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
              title={
                waktuFilter === 'akan-datang'
                  ? 'Belum Ada Agenda Mendatang'
                  : 'Belum Ada Riwayat Agenda'
              }
              description={
                waktuFilter === 'akan-datang'
                  ? 'Tidak ada kegiatan mendatang yang tercatat saat ini.'
                  : 'Belum ada agenda kegiatan yang telah selesai tercatat.'
              }
            />
          )}
        </Container>
      </section>
    </div>
  );
};
