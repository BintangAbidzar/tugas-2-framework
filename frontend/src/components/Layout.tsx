import {
  ArrowUp,
  ArrowUpRight,
  ChevronDown,
  Globe,
  Mail,
  MapPin,
  Menu,
  Phone,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { useSchool } from "../context/useSchool";
import { getAccessToken } from "../lib/api";

const year = new Date().getFullYear();
const groups = [
  {
    name: "Profil",
    paths: ["/profil", "/struktur"],
    links: [
      ["Tentang sekolah", "/profil"],
      ["Sejarah", "/profil#sejarah"],
      ["Visi dan misi", "/profil#visi-misi"],
      ["Struktur organisasi", "/struktur"],
      ["Fasilitas", "/profil#fasilitas"],
    ],
  },
  {
    name: "Program",
    paths: ["/layanan"],
    links: [
      ["Program unggulan", "/layanan"],
      ["Ekstrakurikuler", "/layanan?kategori=Ekstrakurikuler"],
    ],
  },
  {
    name: "Informasi",
    paths: ["/berita", "/agenda", "/galeri"],
    links: [
      ["Berita", "/berita"],
      ["Agenda", "/agenda"],
      ["Galeri", "/galeri"],
    ],
  },
];

export function AdmissionLink({
  className = "pub-btn gold",
  label = "Informasi SPMB",
}: {
  className?: string;
  label?: string;
}) {
  const { profil, tautan } = useSchool();
  const url =
    profil?.spmb_url || tautan.find((link) => link.jenis === "spmb")?.url;
  return url ? (
    <a className={className} href={url} target="_blank" rel="noreferrer">
      {label}
      <ArrowUpRight size={17} />
    </a>
  ) : (
    <Link className={className} to="/kontak">
      {label}
      <ArrowUpRight size={17} />
    </Link>
  );
}

function Brand() {
  const { profil } = useSchool();
  return (
    <Link
      to="/"
      className="school-brand"
      aria-label={(profil?.nama_singkat || "Sekolah") + ", beranda"}
    >
      <img
        src="/logo-muhammadiyah.svg"
        alt="Logo Muhammadiyah"
        width="44"
        height="44"
      />
      <span>
        <strong>{profil?.nama_singkat || "Portal sekolah"}</strong>
        <small>{profil?.nama}</small>
      </span>
    </Link>
  );
}

export function Layout() {
  const { profil, tautan, linksFailed, reload } = useSchool();
  const { pathname, hash, search } = useLocation();
  const [open, setOpen] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const drawer = useRef<HTMLDialogElement>(null);
  const desktopNav = useRef<HTMLElement>(null);
  const social = tautan.filter((item) => item.jenis === "sosial");
  const socialName = (name: string) =>
    name.split(/\s+[–|—-]\s+|\s+resmi|\s+sekolah|\s+SMAM/i)[0];
  useEffect(() => {
    const scroll = () => setScrolled(window.scrollY > 500);
    scroll();
    window.addEventListener("scroll", scroll, { passive: true });
    const outside = (event: PointerEvent) => {
      if (!desktopNav.current?.contains(event.target as Node)) setOpen("");
    };
    document.addEventListener("pointerdown", outside);
    return () => {
      window.removeEventListener("scroll", scroll);
      document.removeEventListener("pointerdown", outside);
    };
  }, []);
  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, behavior: "instant" });
      return;
    }
    const target = () => document.getElementById(hash.slice(1));
    if (target()) {
      target()?.scrollIntoView();
      return;
    }
    const observer = new MutationObserver(() => {
      if (target()) {
        target()?.scrollIntoView();
        observer.disconnect();
      }
    });
    observer.observe(document.body, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [pathname, hash, search]);
  useEffect(() => {
    if (!drawerOpen) return;
    drawer.current?.showModal();
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [drawerOpen]);
  const closeDrawer = () => {
    drawer.current?.close();
    setDrawerOpen(false);
  };
  const onNav = () => {
    setOpen("");
    closeDrawer();
  };
  const linkClasses = ({ isActive }: { isActive: boolean }) =>
    isActive ? "active" : "";
  return (
    <div className="public-site">
      <a href="#main-content" className="skip-link">
        Langsung ke konten
      </a>
      <div className="utility-bar">
        <div className="wrap">
          <div className="utility-contact">
            {profil?.alamat && (
              <Link to="/kontak" title={profil.alamat}>
                <MapPin size={13} />
                <span>{profil.alamat.split(",").slice(0, 2).join(",")}</span>
              </Link>
            )}
            {profil?.email && (
              <a href={"mailto:" + profil.email}>
                <Mail size={13} />
                {profil.email}
              </a>
            )}
            {profil?.telepon && (
              <a href={"tel:" + profil.telepon}>
                <Phone size={13} />
                {profil.telepon}
              </a>
            )}
          </div>
          <div className="utility-social">
            {profil?.spmb_url && (
              <a href={profil.spmb_url} target="_blank" rel="noreferrer">
                SPMB
                <ArrowUpRight size={11} />
              </a>
            )}
            {social.slice(0, 2).map((item) => (
              <a key={item.id} href={item.url} target="_blank" rel="noreferrer">
                {socialName(item.nama)}
                <ArrowUpRight size={11} />
              </a>
            ))}
          </div>
        </div>
      </div>
      <header className="masthead">
        <div className="wrap">
          <Brand />
          <nav
            className="desktop-nav"
            ref={desktopNav}
            aria-label="Navigasi utama"
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget)) setOpen("");
            }}
            onKeyDown={(e) => {
              if (e.key === "Escape" && open) {
                desktopNav.current
                  ?.querySelector<HTMLButtonElement>('[aria-expanded="true"]')
                  ?.focus();
                setOpen("");
              }
            }}
          >
            <NavLink end to="/" className={linkClasses} onClick={onNav}>
              Beranda
            </NavLink>
            {groups.map((group) => (
              <div className="drop-wrap" key={group.name}>
                <button
                  type="button"
                  className={
                    group.paths.some((path) => pathname.startsWith(path))
                      ? "active"
                      : ""
                  }
                  aria-expanded={open === group.name}
                  aria-controls={"nav-" + group.name}
                  onClick={() => setOpen(open === group.name ? "" : group.name)}
                >
                  {group.name}
                  <ChevronDown size={15} />
                </button>
                {open === group.name && (
                  <div id={"nav-" + group.name} className="drop-list">
                    {group.links.map(([label, path]) => (
                      <Link key={path} to={path} onClick={onNav}>
                        {label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
            <NavLink to="/kontak" className={linkClasses} onClick={onNav}>
              Kontak
            </NavLink>
          </nav>
          <div className="nav-actions">
            <AdmissionLink className="pub-btn primary nav-spmb" />
            <button
              className="mobile-toggle"
              type="button"
              aria-label="Buka menu"
              aria-expanded={drawerOpen}
              onClick={() => setDrawerOpen(true)}
            >
              <Menu />
            </button>
          </div>
        </div>
      </header>
      <dialog
        ref={drawer}
        className="mobile-drawer"
        onCancel={closeDrawer}
        onClose={() => setDrawerOpen(false)}
        onClick={(e) => {
          if (e.target === e.currentTarget) closeDrawer();
        }}
      >
        <div>
          <div className="drawer-head">
            <strong>Menu sekolah</strong>
            <button autoFocus aria-label="Tutup menu" onClick={closeDrawer}>
              <X />
            </button>
          </div>
          <nav aria-label="Navigasi ponsel">
            <Link to="/" onClick={onNav}>
              Beranda
            </Link>
            {groups.map((group) => (
              <details key={group.name}>
                <summary>
                  {group.name}
                  <ChevronDown size={16} />
                </summary>
                {group.links.map(([label, path]) => (
                  <Link to={path} key={path} onClick={onNav}>
                    {label}
                  </Link>
                ))}
              </details>
            ))}
            <Link to="/kontak" onClick={onNav}>
              Kontak
            </Link>
          </nav>
          <AdmissionLink className="pub-btn primary" />
        </div>
      </dialog>
      <main id="main-content" tabIndex={-1} key={pathname}>
        <Outlet />
      </main>
      <footer className="school-footer">
        <div className="wrap">
          <div className="footer-grid">
            <div>
              <Brand />
              {profil?.tentang && (
                <p className="footer-about">
                  {profil.tentang.split(/(?<=\.)\s/)[0]}
                </p>
              )}
            </div>
            <div>
              <h2>Jelajahi</h2>
              <Link to="/profil">Profil sekolah</Link>
              <Link to="/layanan">Program</Link>
              <Link to="/berita">Berita</Link>
              <Link to="/agenda">Agenda</Link>
              <Link to="/galeri">Galeri</Link>
              <Link to={getAccessToken() ? "/kelola" : "/masuk"}>
                Ruang pengurus
              </Link>
            </div>
            <div>
              <h2>Hubungi sekolah</h2>
              {profil?.alamat && <p>{profil.alamat}</p>}
              {profil?.email && (
                <a href={"mailto:" + profil.email}>{profil.email}</a>
              )}
              {profil?.telepon && (
                <a href={"tel:" + profil.telepon}>{profil.telepon}</a>
              )}
              <Link to="/kontak">Formulir kontak</Link>
            </div>
            <div>
              <h2>Tautan terkait</h2>
              {tautan.map((item) => (
                <a
                  key={item.id}
                  href={item.url}
                  target="_blank"
                  rel="noreferrer"
                >
                  {item.nama}
                  <ArrowUpRight size={13} />
                </a>
              ))}
              {linksFailed && (
                <button onClick={reload}>
                  <Globe size={14} /> Muat ulang tautan
                </button>
              )}
            </div>
          </div>
          <div className="footer-note">
            <p>
              Website ini dibuat untuk tugas kuliah Pemrograman Web berbasis
              Framework dan bukan merupakan website resmi{" "}
              {profil?.nama || "sekolah ini"}.
            </p>
            <p>
              Logo Muhammadiyah: K. H. Siradj Dahlan, vektor oleh Hibensis, via{" "}
              <a href="https://commons.wikimedia.org/wiki/File:Muhammadiyah.svg">
                Wikimedia Commons
              </a>
              , lisensi{" "}
              <a href="https://creativecommons.org/licenses/by-sa/4.0/">
                CC BY-SA 4.0
              </a>
              . Ilustrasi editorial dibuat untuk proyek ini.
            </p>
          </div>
          <div className="footer-end">
            <span>
              © {year} · {profil?.nama_singkat || "Portal sekolah"}
            </span>
            <button
              onClick={() =>
                window.scrollTo({
                  top: 0,
                  behavior: window.matchMedia(
                    "(prefers-reduced-motion: reduce)",
                  ).matches
                    ? "instant"
                    : "smooth",
                })
              }
            >
              Kembali ke atas <ArrowUp size={15} />
            </button>
          </div>
        </div>
      </footer>
      {scrolled && (
        <button
          className="back-top"
          aria-label="Kembali ke atas halaman"
          onClick={() => window.scrollTo(0, 0)}
        >
          <ArrowUp size={17} />
        </button>
      )}
    </div>
  );
}
