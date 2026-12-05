import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  Edit,
  ExternalLink,
  FileText,
  LogOut,
  MessageSquare,
  Plus,
  School,
  Trash2,
  X,
} from 'lucide-react';
import { apiClient } from '../services/api';
import type { Berita, PesanMasuk } from '../types';
import {
  Badge,
  Button,
  Card,
  Container,
  EmptyState,
  InputField,
  LoadingState,
  PageMeta,
  SelectField,
  TextareaField,
} from '../components/ui';

export const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'berita' | 'pesan'>('berita');
  const [beritaList, setBeritaList] = useState<Berita[]>([]);
  const [pesanList, setPesanList] = useState<PesanMasuk[]>([]);
  const [loading, setLoading] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBerita, setEditingBerita] = useState<Berita | null>(null);
  const [formData, setFormData] = useState({
    judul: '',
    ringkasan: '',
    isi: '',
    status: 'draf' as 'draf' | 'terbit',
  });
  const [gambarFile, setGambarFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [modalError, setModalError] = useState('');

  const fetchDashboardData = useCallback(async () => {
    setLoading(true);
    try {
      const [beritaRes, pesanRes] = await Promise.all([
        apiClient.get('/kelola/berita/'),
        apiClient.get('/kelola/pesan/'),
      ]);
      setBeritaList(beritaRes.data.results || beritaRes.data);
      setPesanList(pesanRes.data.results || pesanRes.data);
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
      navigate('/masuk');
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    const token = sessionStorage.getItem('access_token');
    if (!token) {
      navigate('/masuk');
      return;
    }
    fetchDashboardData();
  }, [navigate, fetchDashboardData]);

  useEffect(() => {
    if (!isModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsModalOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isModalOpen]);

  const handleLogout = () => {
    sessionStorage.removeItem('access_token');
    sessionStorage.removeItem('refresh_token');
    navigate('/masuk');
  };

  const handleOpenCreateModal = () => {
    setEditingBerita(null);
    setFormData({ judul: '', ringkasan: '', isi: '', status: 'draf' });
    setGambarFile(null);
    setModalError('');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (berita: Berita) => {
    setEditingBerita(berita);
    setFormData({
      judul: berita.judul,
      ringkasan: berita.ringkasan,
      isi: berita.isi,
      status: berita.status,
    });
    setGambarFile(null);
    setModalError('');
    setIsModalOpen(true);
  };

  const handleBeritaSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setModalError('');
    const data = new FormData();
    data.append('judul', formData.judul);
    data.append('ringkasan', formData.ringkasan);
    data.append('isi', formData.isi);
    data.append('status', formData.status);
    if (gambarFile) {
      data.append('gambar_sampul', gambarFile);
    }

    try {
      if (editingBerita) {
        await apiClient.put(`/kelola/berita/${editingBerita.slug}/`, data, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      } else {
        await apiClient.post('/kelola/berita/', data, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      }
      setIsModalOpen(false);
      fetchDashboardData();
    } catch (err) {
      console.error('Error saving berita:', err);
      setModalError('Gagal menyimpan berita. Periksa kembali isian formulir Anda.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteBerita = async (slug: string) => {
    if (!window.confirm('Yakin ingin menghapus berita ini?')) return;
    try {
      await apiClient.delete(`/kelola/berita/${slug}/`);
      fetchDashboardData();
    } catch (err) {
      console.error('Error deleting berita:', err);
      alert('Gagal menghapus berita.');
    }
  };

  const handleTandaiDibaca = async (id: number) => {
    try {
      await apiClient.post(`/kelola/pesan/${id}/tandai-dibaca/`);
      fetchDashboardData();
    } catch (err) {
      console.error('Error marking message read:', err);
    }
  };

  const unreadCount = pesanList.filter((p) => !p.sudah_dibaca).length;
  const publishedCount = beritaList.filter((b) => b.status === 'terbit').length;

  return (
    <div className="dash-shell">
      <PageMeta
        title="Dashboard Pengurus — SD Muhammadiyah 19 Kemlayan"
        description="Panel pengelolaan berita dan kotak masuk pesan SD Muhammadiyah 19 Kemlayan Surakarta."
      />

      <header className="dash-topbar">
        <Container className="dash-topbar__inner">
          <div className="site-brand">
            <span className="site-brand__mark" aria-hidden="true">
              <School size={21} />
            </span>
            <div>
              <span className="site-brand__name">Dashboard Pengurus</span>
              <span className="site-brand__sub">SD Muhammadiyah 19 Kemlayan</span>
            </div>
          </div>

          <div className="dash-topbar__actions">
            <Link to="/" className="ds-btn ds-btn--secondary ds-btn--sm">
              <ExternalLink size={15} aria-hidden="true" />
              <span>Lihat Website</span>
            </Link>
            <Button variant="danger" size="sm" onClick={handleLogout}>
              <LogOut size={15} aria-hidden="true" />
              <span>Keluar</span>
            </Button>
          </div>
        </Container>
      </header>

      <main className="dash-main">
        <Container>
          {loading ? (
            <LoadingState label="Memuat data dashboard..." />
          ) : (
            <>
              {/* Stats Summary */}
              <div className="dash-stats">
                <Card className="ds-card__body">
                  <span className="metric-card__label">Total Berita</span>
                  <span className="metric-card__value">{beritaList.length}</span>
                </Card>
                <Card className="ds-card__body">
                  <span className="metric-card__label">Berita Terbit</span>
                  <span className="metric-card__value">{publishedCount}</span>
                </Card>
                <Card className="ds-card__body">
                  <span className="metric-card__label">Pesan Belum Dibaca</span>
                  <span className="metric-card__value">{unreadCount}</span>
                </Card>
              </div>

              {/* Navigation Tabs */}
              <div className="dash-toolbar">
                <div className="tab-group" role="tablist" aria-label="Menu Pengelolaan">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'berita'}
                    onClick={() => setActiveTab('berita')}
                    className={`tab-btn ${activeTab === 'berita' ? 'is-active' : ''}`}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}
                  >
                    <FileText size={16} aria-hidden="true" />
                    <span>Manajemen Berita ({beritaList.length})</span>
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'pesan'}
                    onClick={() => setActiveTab('pesan')}
                    className={`tab-btn ${activeTab === 'pesan' ? 'is-active' : ''}`}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}
                  >
                    <MessageSquare size={16} aria-hidden="true" />
                    <span>Pesan Masuk ({unreadCount} Baru)</span>
                  </button>
                </div>

                {activeTab === 'berita' && (
                  <Button onClick={handleOpenCreateModal} size="sm">
                    <Plus size={16} aria-hidden="true" />
                    <span>Tambah Berita Baru</span>
                  </Button>
                )}
              </div>

              {/* Berita Panel */}
              {activeTab === 'berita' && (
                <Card>
                  {beritaList.length > 0 ? (
                    <div className="dash-table-wrap">
                      <table className="dash-table">
                        <thead>
                          <tr>
                            <th>Judul Berita</th>
                            <th>Tanggal Terbit</th>
                            <th>Status</th>
                            <th style={{ textAlign: 'right' }}>Aksi</th>
                          </tr>
                        </thead>
                        <tbody>
                          {beritaList.map((berita) => (
                            <tr key={berita.id}>
                              <td style={{ fontWeight: 600, maxWidth: '22rem' }}>
                                {berita.judul}
                              </td>
                              <td style={{ color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>
                                {new Date(berita.tanggal_terbit).toLocaleDateString('id-ID', {
                                  day: 'numeric',
                                  month: 'short',
                                  year: 'numeric',
                                })}
                              </td>
                              <td>
                                <Badge variant={berita.status === 'terbit' ? 'green' : 'warning'}>
                                  {berita.status === 'terbit' ? 'Terbit' : 'Draf'}
                                </Badge>
                              </td>
                              <td style={{ textAlign: 'right' }}>
                                <div className="dash-actions">
                                  <button
                                    type="button"
                                    onClick={() => handleOpenEditModal(berita)}
                                    className="dash-icon-btn"
                                    aria-label={`Edit berita ${berita.judul}`}
                                    title="Edit"
                                  >
                                    <Edit size={16} aria-hidden="true" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteBerita(berita.slug)}
                                    className="dash-icon-btn dash-icon-btn--danger"
                                    aria-label={`Hapus berita ${berita.judul}`}
                                    title="Hapus"
                                  >
                                    <Trash2 size={16} aria-hidden="true" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="ds-card__body">
                      <EmptyState
                        icon={<FileText size={24} />}
                        title="Belum Ada Berita"
                        description="Buat berita atau pengumuman pertama sekolah melalui tombol di bawah ini."
                        action={
                          <Button size="sm" onClick={handleOpenCreateModal}>
                            <Plus size={16} aria-hidden="true" />
                            <span>Tambah Berita Baru</span>
                          </Button>
                        }
                      />
                    </div>
                  )}
                </Card>
              )}

              {/* Pesan Panel */}
              {activeTab === 'pesan' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {pesanList.length > 0 ? (
                    pesanList.map((pesan) => (
                      <Card
                        key={pesan.id}
                        className="ds-card__body"
                      >
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-start', justifyContent: 'space-between', gap: '0.75rem' }}>
                            <div>
                              <h2 style={{ fontSize: '1.1rem' }}>{pesan.subjek}</h2>
                              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>
                                Dari: <strong>{pesan.nama}</strong> ({pesan.email})
                              </p>
                            </div>
                            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.65rem' }}>
                              <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                                {new Date(pesan.waktu_kirim).toLocaleString('id-ID')}
                              </span>
                              {!pesan.sudah_dibaca ? (
                                <Button
                                  size="sm"
                                  onClick={() => handleTandaiDibaca(pesan.id)}
                                >
                                  <CheckCircle2 size={15} aria-hidden="true" />
                                  <span>Tandai Dibaca</span>
                                </Button>
                              ) : (
                                <Badge variant="green">Dibaca</Badge>
                              )}
                            </div>
                          </div>

                          <p
                            style={{
                              fontSize: '0.925rem',
                              backgroundColor: 'var(--bg-canvas)',
                              padding: '0.95rem',
                              borderRadius: 'var(--radius-md)',
                              border: '1px solid var(--border)',
                              whiteSpace: 'pre-line',
                            }}
                          >
                            {pesan.pesan}
                          </p>
                        </div>
                      </Card>
                    ))
                  ) : (
                    <EmptyState
                      icon={<MessageSquare size={24} />}
                      title="Belum Ada Pesan Masuk"
                      description="Pesan yang dikirim melalui halaman Kontak akan muncul di kotak masuk ini."
                    />
                  )}
                </div>
              )}
            </>
          )}
        </Container>
      </main>

      {/* Modal Form Berita */}
      {isModalOpen && (
        <div
          className="dash-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-berita-title"
        >
          <div className="dash-modal">
            <div className="dash-modal__header">
              <h2 id="modal-berita-title" style={{ fontSize: '1.25rem' }}>
                {editingBerita ? 'Edit Berita' : 'Buat Berita Baru'}
              </h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="dash-icon-btn"
                aria-label="Tutup modal"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            {modalError && (
              <div className="ds-alert ds-alert--danger" role="alert">
                <AlertCircle size={18} style={{ flexShrink: 0 }} aria-hidden="true" />
                <span>{modalError}</span>
              </div>
            )}

            <form
              onSubmit={handleBeritaSubmit}
              style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}
            >
              <InputField
                label="Judul Berita"
                id="berita-judul"
                type="text"
                value={formData.judul}
                onChange={(e) => setFormData({ ...formData, judul: e.target.value })}
                required
                placeholder="Judul pengumuman atau berita"
              />

              <TextareaField
                label="Ringkasan"
                id="berita-ringkasan"
                value={formData.ringkasan}
                onChange={(e) => setFormData({ ...formData, ringkasan: e.target.value })}
                required
                rows={2}
                placeholder="Ringkasan singkat artikel"
              />

              <TextareaField
                label="Isi Berita Lengkap"
                id="berita-isi"
                value={formData.isi}
                onChange={(e) => setFormData({ ...formData, isi: e.target.value })}
                required
                rows={5}
                placeholder="Tulis isi berita selengkapnya..."
              />

              <div className="ds-grid ds-grid--2">
                <SelectField
                  label="Status Publikasi"
                  id="berita-status"
                  value={formData.status}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      status: e.target.value as 'draf' | 'terbit',
                    })
                  }
                >
                  <option value="draf">Draf</option>
                  <option value="terbit">Terbit</option>
                </SelectField>

                <div className="ds-field">
                  <label htmlFor="berita-gambar" className="ds-label">
                    Gambar Sampul (Opsional)
                  </label>
                  <input
                    id="berita-gambar"
                    type="file"
                    accept="image/*"
                    onChange={(e) => setGambarFile(e.target.files?.[0] || null)}
                    className="dash-file-input"
                  />
                </div>
              </div>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'flex-end',
                  gap: '0.75rem',
                  paddingTop: '1rem',
                  borderTop: '1px solid var(--border)',
                }}
              >
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setIsModalOpen(false)}
                >
                  Batal
                </Button>
                <Button type="submit" loading={submitting}>
                  {submitting ? 'Menyimpan...' : 'Simpan Berita'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
