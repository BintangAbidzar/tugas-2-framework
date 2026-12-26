import { ArrowRight, Award, BookOpen, GraduationCap, Phone, UsersRound } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ErrorState, LoadingState } from "../components/StateBlocks";
import { useSchool } from "../context/useSchool";
import { useDocumentMeta } from "../hooks/useDocumentMeta";
import { apiFetch } from "../lib/api";
import { formatTanggal, formatTanggalWaktu } from "../lib/format";
import type { Agenda, Berita, Layanan, PaginatedResponse, Profil } from "../types/api";

const schoolName = "SD Muhammadiyah 19 Kemlayan";

function Total({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame: number;
    const start = performance.now();
    function update(t: number) {
      const progress = Math.min(1, Math.max(0, (t - start) / 550));
      if (el) el.textContent = String(Math.round(value * (1 - (1 - progress) ** 3)));
      if (progress < 1) frame = requestAnimationFrame(update);
    }
    frame = requestAnimationFrame(update);
    return () => cancelAnimationFrame(frame);
  }, [value]);

  return <><span aria-hidden ref={ref}>{value}</span><span className="sr-only">{value}</span></>;
}

function SchoolFacts({ profil }: { profil: Profil | null }) {
  const stats = [
    { icon: Award, label: profil?.label_angka_1 || "Akreditasi", value: profil?.nilai_angka_1 || "A" },
    { icon: BookOpen, label: profil?.label_angka_3 || "Tahun Berdiri", value: profil?.nilai_angka_3 || "1970" },
    { icon: GraduationCap, label: "Siswa", value: profil?.jumlah_siswa },
    { icon: UsersRound, label: "Guru", value: profil?.jumlah_guru },
  ];

  return (
    <dl className="wrap facts">
      {stats.map(({ icon: Icon, label, value }) => (
        <div key={label}>
          <dt><Icon aria-hidden strokeWidth={1.55} />{label}</dt>
          <dd>{value == null ? <small>Belum tersedia</small> :
            typeof value === "number" ? <Total value={value} /> : value}</dd>
        </div>
      ))}
    </dl>
  );
}

interface Feed {
  layanan: Layanan[];
  berita: Berita[];
  agenda: Agenda[];
}

function Bulletin() {
  const [tick, setTick] = useState(0);
  const [feed, setFeed] = useState<Feed | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let active = true;
    Promise.all([
      apiFetch<Layanan[]>("/api/layanan/"),
      apiFetch<PaginatedResponse<Berita>>("/api/berita/"),
      apiFetch<Agenda[]>("/api/agenda/?waktu=akan-datang"),
    ]).then(([layanan, berita, agenda]) => {
      if (active) setFeed({
        layanan: layanan.slice(0, 3),
        berita: berita.results.slice(0, 3),
        agenda: agenda.slice(0, 4),
      });
    }).catch(() => {
      if (active) setFailed(true);
    });
    return () => { active = false; };
  }, [tick]);

  if (failed) return <ErrorState message="Kabar dan agenda sekolah belum dapat dimuat."
    onRetry={() => { setFailed(false); setTick(tick + 1); }} />;
  if (!feed) return <LoadingState label="Memuat informasi sekolah..." />;

  return (
    <section className="bulletin">
      <h2>Informasi Sekolah</h2>
      <div className="bulletin-row">
        <h3><Link to="/berita">Berita <ArrowRight aria-hidden /></Link></h3>
        <div>
          {feed.berita.length === 0 && <p>Belum ada berita yang terbit.</p>}
          {feed.berita.map(item => (
            <Link className="entry" key={item.id} to={`/berita/${item.slug}`}>
              {item.gambar_sampul && <img src={item.gambar_sampul} alt="" loading="lazy" width="170" height="110" />}
              <div>
                <time>{formatTanggal(item.tanggal_terbit)}</time>
                <h4>{item.judul}</h4>
                <p>{item.ringkasan}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
      <div className="bulletin-row">
        <h3><Link to="/agenda">Agenda <ArrowRight aria-hidden /></Link></h3>
        <div>
          {feed.agenda.length === 0 && <p>Belum ada jadwal kegiatan mendatang.</p>}
          {feed.agenda.map(item => (
            <div className="entry" key={item.id}>
              <div>
                <time>{formatTanggalWaktu(item.waktu_mulai)}</time>
                <h4>{item.nama_kegiatan}</h4>
                <p>{item.tempat}</p>
                {item.keterangan && <p>{item.keterangan}</p>}
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="bulletin-row">
        <h3><Link to="/layanan">Layanan <ArrowRight aria-hidden /></Link></h3>
        <div>
          {feed.layanan.length === 0 && <p>Informasi layanan belum tersedia.</p>}
          {feed.layanan.map(item => (
            <Link className="entry" key={item.id} to={`/layanan/${item.slug}`}>
              <div><h4>{item.nama}</h4><p>{item.ringkasan}</p></div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

export function BerandaPage() {
  const { profil, loading, error, reload } = useSchool();
  const [brokenImage, setBrokenImage] = useState<string>();
  const name = profil?.nama || schoolName;
  const photo = profil?.gambar_utama && profil.gambar_utama !== brokenImage ? profil.gambar_utama : null;
  useDocumentMeta(`${name} | Beranda`, "Profil, layanan, berita, dan agenda SD Muhammadiyah 19 Kemlayan, Kota Surakarta.");

  return (
    <>
      <section className="intro">
        <div className="wrap">
          <div className="intro-copy">
            <p className="eyeline">Surakarta, Jawa Tengah</p>
            <h1>{name === schoolName ? <>SD Muhammadiyah <em>19 Kemlayan</em></> : name}</h1>
            <p className="intro-note">{profil?.tagline || "Amal Usaha Muhammadiyah Bidang Pendidikan Dasar di Kota Surakarta"}</p>
            <div className="intro-actions">
              <Link to="/profil">Profil Sekolah <ArrowRight aria-hidden size={19} /></Link>
              <Link to="/kontak"><Phone aria-hidden size={17} />Hubungi Kami</Link>
            </div>
          </div>
          <figure className={photo ? "photo" : "painting"}>
            <img src={photo || "/ilustrasi-sekolah.webp"} width="1536" height="1024" fetchPriority="high"
              onError={() => { if (photo) setBrokenImage(photo); }}
              alt={photo ? name : "Tiga murid berjalan menuju gedung sekolah di bawah pohon rindang."} />
            {!photo && <figcaption>Ilustrasi suasana sekolah di Solo</figcaption>}
          </figure>
        </div>
      </section>
      <section className="identity" aria-label="Data sekolah">
        {loading ? <p role="status" className="wrap">Memuat data sekolah...</p> : <SchoolFacts profil={profil} />}
      </section>
      <div className="wrap school-content">
        {error && <ErrorState message="Data sekolah belum dapat diperbarui." onRetry={reload} />}
        {profil && (
          <section className="overview">
            <div>
              <h2>Sekilas Sekolah</h2>
              <p>{profil.tentang || profil.organisasi_induk || "Profil belum tersedia."}</p>
              <Link to="/profil">Sejarah dan legalitas sekolah</Link>
            </div>
            <dl>
              {[
                ["Rombongan belajar", profil.jumlah_rombel],
                ["Ruang kelas", profil.jumlah_ruang_kelas],
                ["Laboratorium", profil.jumlah_laboratorium],
                ["Perpustakaan", profil.jumlah_perpustakaan],
              ].map(([label, value]) => (
                <div key={label}><dt>{label}</dt><dd>{value ?? "Belum tersedia"}</dd></div>
              ))}
            </dl>
          </section>
        )}
        <Bulletin />
      </div>
    </>
  );
}
