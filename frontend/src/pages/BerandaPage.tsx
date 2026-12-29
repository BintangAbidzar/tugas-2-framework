import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  MapPin,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useSchool } from "../context/useSchool";
import { useDocumentMeta } from "../hooks/useDocumentMeta";
import { useResource } from "../hooks/useResource";
import { AdmissionLink } from "../components/Layout";
import { Activities, Avatar, Gallery } from "../components/SchoolSections";
import {
  Artwork,
  NewsCard,
  ProgramCard,
  SectionHead,
  SourceLink,
  Stats,
  TextLink,
} from "../components/PublicUI";
import {
  EmptyState,
  ErrorState,
  LoadingState,
  ResultBlock,
} from "../components/StateBlocks";
import type {
  Agenda,
  Berita,
  Galeri,
  Layanan,
  PaginatedResponse,
  Pengurus,
} from "../types/api";
import { formatTanggal } from "../lib/format";

export function BerandaPage() {
  const { profil, error, loading, reload } = useSchool();
  const programs = useResource<Layanan[]>("/api/layanan/");
  const news = useResource<PaginatedResponse<Berita>>("/api/berita/");
  const agendas = useResource<Agenda[]>("/api/agenda/?waktu=akan-datang");
  const leaders = useResource<Pengurus[]>("/api/pengurus/");
  const gallery = useResource<Galeri[]>("/api/galeri/");
  useDocumentMeta(
    profil?.nama || "Beranda sekolah",
    profil?.tentang || "Informasi pendidikan, program, dan kegiatan sekolah.",
  );
  const headline = (profil?.tagline || profil?.nama || "Portal sekolah").split(
    " ",
  );
  const accent = headline.length > 3 ? headline.splice(-1)[0] : "";
  return (
    <>
      <section className="pub-hero" aria-labelledby="hero-title">
        <div className="hero-decoration" aria-hidden />
        <div className="wrap hero-layout">
          <div className="hero-copy">
            <div className="pub-overline hero-overline">
              <span />
              {profil?.jenis || "Pendidikan"}
              <i /> {profil?.nama_singkat || "Sekolah"}
            </div>
            <h1 id="hero-title">
              {headline.join(" ")} <em>{accent}</em>
            </h1>
            <p>{profil?.tentang.match(/^[^.!?]+[.!?]?/)?.[0]}</p>
            <div className="hero-actions">
              <Link className="pub-btn gold" to="/profil">
                Jelajahi sekolah
                <ArrowRight size={17} />
              </Link>
              <Link className="pub-btn ghost" to="/layanan">
                <BookOpen size={17} /> Lihat program
              </Link>
            </div>
            <a className="scroll-cue" href="#angka">
              <ArrowDown size={14} /> Gulir untuk menjelajah
            </a>
          </div>
          <figure className="hero-figure">
            <div className="arch-lines" aria-hidden />
            <div className="arch-art">
              <Artwork
                src={profil?.gambar_utama}
                alt={
                  profil?.kredit_gambar ||
                  "Ilustrasi arsitektur pendidikan Islam"
                }
                fallback="campus"
                priority
              />
            </div>
            <figcaption>
              <span />
              {profil?.kredit_gambar || "Ilustrasi arsitektur pendidikan Islam"}
            </figcaption>
          </figure>
        </div>
      </section>
      <section id="angka" className="stats-band" aria-label="Statistik sekolah">
        <div className="wrap">
          {loading ? (
            <LoadingState label="Memuat statistik sekolah…" />
          ) : error || !profil ? (
            <ErrorState
              message="Statistik sekolah belum dapat dimuat."
              onRetry={reload}
            />
          ) : (
            <Stats profile={profil} />
          )}
        </div>
      </section>
      {profil && (
        <section className="wrap section-space intro-layout" id="tentang">
          <figure className="intro-art">
            <Artwork
              src="/art/library.svg"
              alt="Ilustrasi ruang baca"
              fallback="library"
            />
            <figcaption>Ilustrasi ruang belajar</figcaption>
          </figure>
          <div>
            <span className="pub-overline accent">Tentang sekolah</span>
            <h2 className="display-title">{profil.nama}</h2>
            <p className="intro-text">{profil.tentang}</p>
            <div className="intro-facts">
              {profil.npsn && (
                <span>
                  NPSN <strong>{profil.npsn}</strong>
                </span>
              )}
              {profil.akreditasi && (
                <span>
                  Akreditasi <strong>{profil.akreditasi}</strong>
                </span>
              )}
            </div>
            <TextLink to="/profil">Baca profil sekolah</TextLink>
          </div>
        </section>
      )}
      <section className="program-band">
        <div className="wrap section-space">
          <SectionHead
            title="Program unggulan"
            link="/layanan"
            action="Semua program"
          />
          <ResultBlock result={programs}>
            {(items) => (
              <div className="program-grid">
                {items
                  .filter((item) => item.kategori !== "Ekstrakurikuler")
                  .slice(0, 3)
                  .map((item, i) => (
                    <ProgramCard
                      program={item}
                      key={item.id}
                      position={i + 1}
                    />
                  ))}
                {!items.some((item) => item.kategori !== "Ekstrakurikuler") && (
                  <EmptyState title="Program unggulan belum dipublikasikan." />
                )}
              </div>
            )}
          </ResultBlock>
        </div>
      </section>
      <div className="wrap section-space school-life">
        <section>
          <SectionHead title="Ekstrakurikuler" />
          <ResultBlock result={programs}>
            {(items) => (
              <Activities
                items={items.filter(
                  (item) => item.kategori === "Ekstrakurikuler",
                )}
              />
            )}
          </ResultBlock>
        </section>
        <aside className="principal-panel">
          <ResultBlock result={leaders}>
            {(items) => {
              const principal = items.find((person) =>
                /^kepala sekolah/i.test(person.jabatan),
              );
              return principal ? (
                <>
                  <Avatar person={principal} />
                  <span className="pub-overline">Kepala sekolah</span>
                  <h2>{principal.nama}</h2>
                  <p>Tahun pelajaran {principal.periode}</p>
                  {profil?.sambutan && (
                    <>
                      <blockquote>“{profil.sambutan}”</blockquote>
                      <SourceLink url={profil.sumber_sambutan}>
                        Baca sambutan
                      </SourceLink>
                    </>
                  )}
                  <TextLink to="/struktur">Susunan pengurus</TextLink>
                </>
              ) : (
                <EmptyState title="Profil pimpinan belum tersedia." />
              );
            }}
          </ResultBlock>
        </aside>
      </div>
      <section className="news-band">
        <div className="wrap section-space">
          <SectionHead
            title="Kabar sekolah"
            link="/berita"
            action="Semua berita"
          />
          <ResultBlock result={news}>
            {(data) =>
              data.results.length ? (
                <div className="home-news">
                  <NewsCard item={data.results[0]} />
                  <div>
                    {data.results.slice(1, 3).map((item) => (
                      <NewsCard key={item.id} item={item} compact />
                    ))}
                  </div>
                </div>
              ) : (
                <EmptyState title="Belum ada berita yang dipublikasikan." />
              )
            }
          </ResultBlock>
          <div className="home-agenda">
            <div>
              <h2>Agenda mendatang</h2>
              <TextLink to="/agenda?waktu=selesai">Lihat arsip agenda</TextLink>
            </div>
            <ResultBlock result={agendas}>
              {(items) =>
                items.length ? (
                  <div>
                    {items.slice(0, 3).map((item) => (
                      <Link className="mini-event" key={item.id} to="/agenda">
                        <time>{formatTanggal(item.waktu_mulai)}</time>
                        <strong>{item.nama_kegiatan}</strong>
                        <small>
                          <MapPin size={14} />
                          {item.tempat}
                        </small>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <EmptyState title="Belum ada agenda mendatang yang dipublikasikan." />
                )
              }
            </ResultBlock>
          </div>
        </div>
      </section>
      <section className="wrap section-space">
        <SectionHead
          title="Galeri sekolah"
          link="/galeri"
          action="Lihat galeri"
        />
        <ResultBlock result={gallery}>
          {(items) => <Gallery items={items.slice(0, 3)} />}
        </ResultBlock>
      </section>
      <section className="admission-strip">
        <div className="wrap">
          <div>
            <span className="pub-overline">Penerimaan murid</span>
            <h2>
              Mulai perjalanan pendidikan
              <br />
              bersama {profil?.nama_singkat || "sekolah"}.
            </h2>
          </div>
          <div>
            <AdmissionLink />
            <Link to="/kontak" className="admission-contact">
              Hubungi sekolah <ArrowUpRight size={16} />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
