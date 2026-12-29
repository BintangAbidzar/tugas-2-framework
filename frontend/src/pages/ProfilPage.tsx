import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import {
  PageHeader,
  Artwork,
  SectionHead,
  SourceLink,
  Stats,
} from "../components/PublicUI";
import { StaffDirectory } from "../components/SchoolSections";
import {
  EmptyState,
  ErrorState,
  LoadingState,
  ResultBlock,
} from "../components/StateBlocks";
import { useSchool } from "../context/useSchool";
import { useDocumentMeta } from "../hooks/useDocumentMeta";
import { useResource } from "../hooks/useResource";
import { formatTanggal } from "../lib/format";
import type { Fasilitas, Pengurus } from "../types/api";

export function StrukturPage() {
  const staff = useResource<Pengurus[]>("/api/pengurus/");
  useDocumentMeta(
    "Struktur organisasi",
    "Pimpinan, wakil kepala sekolah, dan tenaga kependidikan menurut periode sumber.",
  );
  return (
    <>
      <PageHeader
        section="Profil · Struktur organisasi"
        title="Struktur organisasi"
        description="Pimpinan dan tenaga kependidikan sekolah."
      />
      <section className="wrap section-space">
        <ResultBlock result={staff}>
          {(items) => <StaffDirectory staff={items} />}
        </ResultBlock>
      </section>
    </>
  );
}
export function ProfilPage() {
  const { profil, loading, error, reload } = useSchool();
  const staff = useResource<Pengurus[]>("/api/pengurus/");
  const facilities = useResource<Fasilitas[]>("/api/fasilitas/");
  useDocumentMeta(
    "Profil sekolah",
    profil?.tentang ||
      "Identitas, sejarah, visi, misi, fasilitas, dan pengurus sekolah.",
  );
  const facts = profil && [
    ["Jenis", profil.jenis],
    ["NPSN", profil.npsn],
    ["Status", profil.status_sekolah],
    ["Akreditasi", profil.akreditasi],
    ["Organisasi induk", profil.organisasi_induk],
    ["Nomor SK izin operasional", profil.nomor_sk_operasional],
    [
      "Tanggal izin operasional",
      profil.tanggal_izin_operasional &&
        formatTanggal(profil.tanggal_izin_operasional),
    ],
  ];
  return (
    <>
      <PageHeader
        section="Profil"
        title="Profil sekolah"
        description={profil?.nama}
      />
      <nav aria-label="Bagian dalam profil" className="section-index wrap">
        {[
          ["Tentang", "tentang"],
          ["Sejarah", "sejarah"],
          ["Visi dan misi", "visi-misi"],
          ["Fasilitas", "fasilitas"],
          ["Pengurus", "pengurus"],
        ].map(([name, id]) => (
          <Link to={"/profil#" + id} key={id}>
            {name}
          </Link>
        ))}
      </nav>
      <div className="wrap">
        {loading ? (
          <LoadingState />
        ) : error || !profil ? (
          <ErrorState
            message="Profil sekolah belum dapat dimuat."
            onRetry={reload}
          />
        ) : (
          <>
            <section className="section-space profile-intro" id="tentang">
              <div>
                <h2>Tentang {profil.nama_singkat}</h2>
                <p className="intro-text">{profil.tentang}</p>
                <dl className="facts-list">
                  {facts
                    ?.filter(([, val]) => val)
                    .map(([key, val]) => (
                      <div key={key}>
                        <dt>{key}</dt>
                        <dd>{val}</dd>
                      </div>
                    ))}
                </dl>
                <SourceLink url={profil.sumber_url}>
                  Sumber identitas sekolah
                </SourceLink>
              </div>
              <figure className="feature-art">
                <Artwork
                  src={profil.gambar_utama}
                  fallback="campus"
                  alt={profil.nama}
                />
                <figcaption>{profil.kredit_gambar}</figcaption>
              </figure>
            </section>
            <section id="sejarah" className="profile-row">
              <h2>Sejarah sekolah</h2>
              {profil.sejarah ? (
                <ol className="history">
                  {profil.sejarah.split(/\n+|(?<=\.)\s+(?=[A-Z][^.]*\b\d{4}\b)/).filter(Boolean).map((event, i) => (
                    <li key={i}>{event}</li>
                  ))}
                </ol>
              ) : <p>Riwayat sekolah belum dipublikasikan.</p>}
            </section>
            <section id="visi-misi" className="profile-row">
              <div>
                <h2>Visi dan misi</h2>
              </div>
              <div>
                <div className="vision">
                  <span className="pub-overline">Visi sekolah</span>
                  <blockquote>{profil.visi}</blockquote>
                </div>
                <h3 className="mission-title">Misi sekolah</h3>
                <ol className="mission-list">
                  {profil.misi
                    .split(/\r?\n/)
                    .filter(Boolean)
                    .map((line, i) => (
                      <li key={i}>{line.replace(/^\s*\d+[.)]\s*/, "")}</li>
                    ))}
                </ol>
              </div>
            </section>
            <section className="profile-row">
              <h2>Sekolah dalam angka</h2>
              <div>
                <Stats profile={profil} />
                {profil.sumber_statistik && (
                  <p className="source-note">{profil.sumber_statistik}</p>
                )}
              </div>
            </section>
          </>
        )}
      </div>
      <section id="fasilitas" className="program-band">
        <div className="wrap section-space">
          <SectionHead title="Fasilitas sekolah" />
          <ResultBlock result={facilities}>
            {(items) =>
              items.length ? (
                <div className="facility-grid">
                  {items.map((item) => (
                    <article key={item.id}>
                      <div className="facility-art">
                        <Artwork
                          src={item.gambar}
                          fallback="library"
                          alt={item.nama}
                        />
                      </div>
                      <h3>{item.nama}</h3>
                      <p>{item.deskripsi}</p>
                      <SourceLink url={item.sumber_url} />
                    </article>
                  ))}
                </div>
              ) : (
                <EmptyState title="Data fasilitas belum dipublikasikan." />
              )
            }
          </ResultBlock>
        </div>
      </section>
      <section id="pengurus" className="wrap section-space">
        <SectionHead title="Pengurus sekolah" />
        <ResultBlock result={staff}>
          {(items) => <StaffDirectory staff={items} />}
        </ResultBlock>
        <Link className="pub-textlink" to="/struktur">
          Halaman struktur organisasi <ArrowRight size={15} />
        </Link>
      </section>
    </>
  );
}
