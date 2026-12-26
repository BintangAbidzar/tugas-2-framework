import { ExternalLink, Menu, X, UserRound, Phone, Mail, MapPin } from "lucide-react";
import { useState, type ReactNode, useEffect, useRef } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { useSchool } from "../context/useSchool";
import { getAccessToken } from "../lib/api";

const NAV_ITEMS = [
  { to: "/", label: "Beranda" },
  { to: "/profil", label: "Profil" },
  { to: "/layanan", label: "Layanan" },
  { to: "/berita", label: "Berita" },
  { to: "/agenda", label: "Agenda" },
  { to: "/kontak", label: "Kontak" },
];

export function Layout({ children }: { children: ReactNode }) {
  const { profil, tautan, loading, linksFailed, reload } = useSchool();
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const loggedIn = Boolean(getAccessToken());
  const { pathname } = useLocation();
  const name = profil?.nama || "SD Muhammadiyah 19 Kemlayan";
  const phone = profil?.telepon || "0271638969";
  const email = profil?.email || "sdmuhammadiyah19kemlayan@yahoo.co.id";
  const address = profil?.alamat || "Jalan Bedoyo Nomor 12, Kel. Kemlayan, Kec. Serengan, Kota Surakarta, Jawa Tengah";

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);

  const contacts = (
    <>
      <a href={`tel:${phone}`}><Phone size={15} aria-hidden />{phone === "0271638969" ? "(0271) 638969" : phone}</a>
      <a href={`mailto:${email}`}><Mail size={16} aria-hidden /><span>{email}</span></a>
    </>
  );

  return (
    <div className="flex min-h-dvh flex-col">
      <a className="skip-link" href="#main-content">Lewati ke konten utama</a>
      <div className="utility">
        <div className="wrap">
          {contacts}
          <span className="ml-auto">NPSN {profil?.nilai_angka_2 || "20328179"}</span>
        </div>
      </div>
      <header className="masthead"
        onKeyDown={(event) => {
          if (open && event.key === "Escape") {
            setOpen(false);
            toggle.current?.focus();
          }
        }}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
        }}>
        <div className="wrap">
          <Link to="/" className="brand" onClick={() => setOpen(false)}>
            <img src="/logo-muhammadiyah.svg" alt="" width="56" height="56" />
            <span>{name}</span>
          </Link>
          <button type="button" ref={toggle} className="menu-toggle" aria-controls="main-nav"
            aria-label={open ? "Tutup menu" : "Buka menu"} aria-expanded={open}
            onClick={() => setOpen(!open)}>
            {open ? <X aria-hidden /> : <Menu aria-hidden />}
          </button>
          <nav id="main-nav" aria-label="Navigasi utama" data-open={open}>
            {NAV_ITEMS.map(({ to, label }) => (
              <NavLink key={to} to={to} end={to === "/"} onClick={() => setOpen(false)}>{label}</NavLink>
            ))}
            <Link className="staff" to={loggedIn ? "/kelola" : "/masuk"} onClick={() => setOpen(false)}>
              <UserRound size={18} aria-hidden />{loggedIn ? "Kelola" : "Masuk Staf"}
            </Link>
          </nav>
        </div>
      </header>
      <main id="main-content" tabIndex={-1} className="flex-1">{children}</main>
      <footer className="colophon">
        <div className="wrap">
          <div className="footer-info">
            <section>
              <h2>{name}</h2>
              <address>
                <p className="flex items-start gap-2"><MapPin size={17} aria-hidden />{address}</p>
                {contacts}
              </address>
            </section>
            <nav aria-label="Navigasi bawah">
              <h2>Menu sekolah</h2>
              {NAV_ITEMS.map(({ to, label }) => <Link key={to} to={to}>{label}</Link>)}
            </nav>
            <section>
              <h2>Tautan terkait</h2>
              {loading ? <p>Memuat tautan...</p> : tautan.length ? tautan.map((item) => (
                <a key={item.id} href={item.url} target="_blank" rel="noopener noreferrer">
                  {item.nama}<ExternalLink size={14} aria-hidden />
                </a>
              )) : linksFailed ? <button type="button" onClick={reload}>Muat ulang tautan</button> : <p>Belum ada tautan.</p>}
            </section>
          </div>
          <div className="credits">
            <p>Website ini dibuat untuk tugas kuliah Pemrograman Web berbasis Framework, bukan website resmi SD Muhammadiyah 19 Kemlayan.</p>
            <p>Logo Muhammadiyah: K. H. Siradj Dahlan, vektor oleh Hibensis, via Wikimedia Commons, lisensi CC BY-SA 4.0</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
