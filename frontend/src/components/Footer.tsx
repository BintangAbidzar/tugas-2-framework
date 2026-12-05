import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, Mail, MapPin, Phone } from 'lucide-react';
import { apiClient } from '../services/api';
import type { TautanTerkait } from '../types';
import { Container } from './ui';

export const Footer: React.FC = () => {
  const [tautanList, setTautanList] = useState<TautanTerkait[]>([]);

  useEffect(() => {
    apiClient
      .get('/tautan/')
      .then((res) => setTautanList(res.data.results || res.data))
      .catch((err) => console.error('Error fetching tautan:', err));
  }, []);

  return (
    <footer className="site-footer">
      <Container>
        <div className="footer-grid">
          <div>
            <h2 className="footer-brand-title">SD Muhammadiyah 19 Kemlayan</h2>
            <p className="footer-text">
              Amal Usaha Muhammadiyah (AUM) di bidang pendidikan dasar di bawah naungan Pimpinan
              Daerah Muhammadiyah Kota Surakarta.
            </p>
            <p className="footer-text" style={{ marginTop: '0.75rem', fontWeight: 600 }}>
              NPSN: 20328179 • Akreditasi A
            </p>
          </div>

          <div>
            <h3 className="footer-col__title">Kontak &amp; Alamat</h3>
            <ul className="footer-list">
              <li className="footer-contact-item">
                <MapPin size={17} aria-hidden="true" />
                <span>
                  Jalan Bedoyo Nomor 12, Kemlayan, Kecamatan Serengan, Kota Surakarta, Jawa Tengah
                  57151
                </span>
              </li>
              <li className="footer-contact-item">
                <Phone size={17} aria-hidden="true" />
                <a href="tel:0271638969" className="footer-link">
                  (0271) 638969
                </a>
              </li>
              <li className="footer-contact-item">
                <Mail size={17} aria-hidden="true" />
                <a
                  href="mailto:sdmuhammadiyah19kemlayan@yahoo.co.id"
                  className="footer-link"
                >
                  sdmuhammadiyah19kemlayan@yahoo.co.id
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="footer-col__title">Navigasi Cepat</h3>
            <ul className="footer-list">
              <li>
                <Link to="/" className="footer-link">
                  Beranda
                </Link>
              </li>
              <li>
                <Link to="/profil" className="footer-link">
                  Profil Sekolah
                </Link>
              </li>
              <li>
                <Link to="/layanan" className="footer-link">
                  Layanan &amp; Program
                </Link>
              </li>
              <li>
                <Link to="/berita" className="footer-link">
                  Berita Terbaru
                </Link>
              </li>
              <li>
                <Link to="/agenda" className="footer-link">
                  Agenda Kegiatan
                </Link>
              </li>
              <li>
                <Link to="/kontak" className="footer-link">
                  Hubungi Kami
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="footer-col__title">Tautan Terkait</h3>
            {tautanList.length > 0 ? (
              <ul className="footer-list">
                {tautanList.map((tautan) => (
                  <li key={tautan.id}>
                    <a
                      href={tautan.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="footer-link footer-link--external"
                    >
                      {tautan.nama}
                      <ExternalLink size={14} className="footer-link__icon" aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="footer-text">Tautan referensi belum tersedia.</p>
            )}
          </div>
        </div>

        <div className="footer-bottom">
          <p>
            Logo Muhammadiyah: K. H. Siradj Dahlan, vektor oleh Hibensis, via Wikimedia Commons,
            lisensi CC BY-SA 4.0.
          </p>
          <p className="footer-bottom__disclaimer">
            Website ini dibuat untuk tugas kuliah Pemrograman Web berbasis Framework, bukan website
            resmi SD Muhammadiyah 19 Kemlayan.
          </p>
          <p>
            © {new Date().getFullYear()} SD Muhammadiyah 19 Kemlayan Surakarta. Hak cipta
            dilindungi.
          </p>
        </div>
      </Container>
    </footer>
  );
};
