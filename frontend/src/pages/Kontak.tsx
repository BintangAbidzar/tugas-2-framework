import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  ExternalLink,
  Mail,
  MapPin,
  Phone,
  Send,
} from 'lucide-react';
import { apiClient } from '../services/api';
import type { Profil } from '../types';
import {
  Button,
  Card,
  Container,
  InputField,
  PageHeader,
  PageMeta,
  TextareaField,
} from '../components/ui';

interface FormErrors {
  nama?: string[];
  email?: string[];
  subjek?: string[];
  pesan?: string[];
  non_field_errors?: string[];
  detail?: string;
}

export const Kontak: React.FC = () => {
  const [profil, setProfil] = useState<Profil | null>(null);
  const [formData, setFormData] = useState({
    nama: '',
    email: '',
    subjek: '',
    pesan: '',
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errors, setErrors] = useState<FormErrors | null>(null);

  useEffect(() => {
    apiClient
      .get('/profil/')
      .then((res) => setProfil(res.data))
      .catch((err) => console.error('Error fetching profil for kontak:', err));
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors) {
      const updated = { ...errors };
      delete updated[name as keyof FormErrors];
      setErrors(Object.keys(updated).length > 0 ? updated : null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrors(null);
    setSuccess(false);

    try {
      await apiClient.post('/pesan/', formData);
      setSuccess(true);
      setFormData({ nama: '', email: '', subjek: '', pesan: '' });
    } catch (err: unknown) {
      console.error('Error sending message:', err);
      const axiosErr = err as { response?: { data?: FormErrors } };
      if (axiosErr.response?.data) {
        setErrors(axiosErr.response.data);
      } else {
        setErrors({ detail: 'Terjadi kesalahan koneksi. Silakan coba lagi nanti.' });
      }
    } finally {
      setLoading(false);
    }
  };

  const alamat =
    profil?.alamat ||
    'Jalan Bedoyo Nomor 12, Kemlayan, Kecamatan Serengan, Kota Surakarta, Jawa Tengah 57151';
  const telepon = profil?.telepon || '(0271) 638969';
  const email = profil?.email || 'sdmuhammadiyah19kemlayan@yahoo.co.id';
  const jamLayanan = profil?.jam_layanan || 'Informasi belum tersedia';
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    'SD Muhammadiyah 19 Kemlayan Jalan Bedoyo 12 Surakarta'
  )}`;

  const generalError = errors?.detail || errors?.non_field_errors?.[0];

  return (
    <div>
      <PageMeta
        title="Hubungi Kami — SD Muhammadiyah 19 Kemlayan"
        description="Alamat, nomor telepon, email, dan formulir pesan resmi untuk SD Muhammadiyah 19 Kemlayan Surakarta."
      />

      <PageHeader
        breadcrumbLabel="Kontak"
        title="Hubungi Kami"
        subtitle="Sampaikan pertanyaan atau keperluan Anda kepada pihak sekolah melalui formulir di bawah ini."
      />

      <section className="ds-section">
        <Container>
          <div className="kontak-grid">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <div className="kontak-panel">
                <div>
                  <h2 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>
                    Informasi Kontak
                  </h2>
                  <p style={{ color: 'var(--text-on-dark-muted)', fontSize: '0.95rem' }}>
                    Saluran komunikasi terverifikasi SD Muhammadiyah 19 Kemlayan Surakarta.
                  </p>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                  <div className="kontak-info-item">
                    <MapPin size={20} aria-hidden="true" />
                    <div>
                      <strong style={{ display: 'block', marginBottom: '0.2rem' }}>
                        Alamat Sekolah
                      </strong>
                      <p style={{ fontSize: '0.92rem', color: 'var(--text-on-dark-muted)' }}>
                        {alamat}
                      </p>
                    </div>
                  </div>

                  <div className="kontak-info-item">
                    <Phone size={20} aria-hidden="true" />
                    <div>
                      <strong style={{ display: 'block', marginBottom: '0.2rem' }}>
                        Telepon
                      </strong>
                      <a
                        href={`tel:${telepon.replace(/[^0-9+]/g, '')}`}
                        className="footer-link"
                      >
                        {telepon}
                      </a>
                    </div>
                  </div>

                  <div className="kontak-info-item">
                    <Mail size={20} aria-hidden="true" />
                    <div>
                      <strong style={{ display: 'block', marginBottom: '0.2rem' }}>
                        Email
                      </strong>
                      <a
                        href={`mailto:${email}`}
                        className="footer-link"
                        style={{ wordBreak: 'break-word' }}
                      >
                        {email}
                      </a>
                    </div>
                  </div>

                  <div className="kontak-info-item">
                    <Clock size={20} aria-hidden="true" />
                    <div>
                      <strong style={{ display: 'block', marginBottom: '0.2rem' }}>
                        Jam Layanan
                      </strong>
                      <p style={{ fontSize: '0.92rem', color: 'var(--text-on-dark-muted)' }}>
                        {jamLayanan}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="map-card">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--green-primary)', fontWeight: 700 }}>
                  <MapPin size={18} aria-hidden="true" />
                  <span>Lokasi Sekolah di Peta</span>
                </div>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                  {alamat}
                </p>
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ds-btn ds-btn--secondary ds-btn--sm"
                  style={{ alignSelf: 'flex-start' }}
                >
                  <span>Buka di Google Maps</span>
                  <ExternalLink size={15} aria-hidden="true" />
                </a>
              </div>
            </div>

            <Card className="ds-card__body">
              {success ? (
                <div
                  style={{
                    textAlign: 'center',
                    padding: '2.5rem 1rem',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '1.25rem',
                  }}
                >
                  <div className="ds-state__icon" style={{ width: '68px', height: '68px' }}>
                    <CheckCircle2 size={36} aria-hidden="true" />
                  </div>
                  <div>
                    <h2 style={{ fontSize: '1.5rem', marginBottom: '0.4rem' }}>
                      Pesan Berhasil Terkirim
                    </h2>
                    <p style={{ color: 'var(--text-secondary)', maxWidth: '28rem' }}>
                      Terima kasih telah menghubungi SD Muhammadiyah 19 Kemlayan. Pesan Anda telah
                      tersimpan untuk ditinjau pengurus sekolah.
                    </p>
                  </div>
                  <Button type="button" onClick={() => setSuccess(false)}>
                    Kirim Pesan Lainnya
                  </Button>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmit}
                  style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}
                  noValidate
                >
                  <div>
                    <h2 style={{ fontSize: '1.45rem', marginBottom: '0.35rem' }}>
                      Kirim Pesan ke Sekolah
                    </h2>
                    <p style={{ fontSize: '0.925rem', color: 'var(--text-secondary)' }}>
                      Lengkapi formulir di bawah ini. Seluruh bidang wajib diisi.
                    </p>
                  </div>

                  {generalError && (
                    <div className="ds-alert ds-alert--danger" role="alert">
                      <AlertCircle size={18} style={{ flexShrink: 0, marginTop: '0.1rem' }} aria-hidden="true" />
                      <span>{generalError}</span>
                    </div>
                  )}

                  <div className="ds-grid ds-grid--2">
                    <InputField
                      label="Nama Lengkap"
                      id="nama"
                      name="nama"
                      type="text"
                      value={formData.nama}
                      onChange={handleChange}
                      required
                      placeholder="Masukkan nama Anda"
                      error={errors?.nama?.[0]}
                    />

                    <InputField
                      label="Alamat Email"
                      id="email"
                      name="email"
                      type="email"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      placeholder="email@contoh.com"
                      error={errors?.email?.[0]}
                    />
                  </div>

                  <InputField
                    label="Subjek Pesan"
                    id="subjek"
                    name="subjek"
                    type="text"
                    value={formData.subjek}
                    onChange={handleChange}
                    required
                    placeholder="Contoh: Pertanyaan informasi pendaftaran"
                    error={errors?.subjek?.[0]}
                  />

                  <TextareaField
                    label="Isi Pesan"
                    id="pesan"
                    name="pesan"
                    value={formData.pesan}
                    onChange={handleChange}
                    required
                    rows={5}
                    placeholder="Tuliskan pesan Anda secara jelas..."
                    error={errors?.pesan?.[0]}
                  />

                  <Button type="submit" size="lg" fullWidth loading={loading}>
                    {!loading && <Send size={17} aria-hidden="true" />}
                    <span>{loading ? 'Mengirim Pesan...' : 'Kirim Pesan Sekarang'}</span>
                  </Button>
                </form>
              )}
            </Card>
          </div>
        </Container>
      </section>
    </div>
  );
};
