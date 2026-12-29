import { useEffect, useRef, useState } from "react";
import { Copy } from "lucide-react";
import { useParams } from "react-router-dom";
import {
  PageHeader,
  Artwork,
  NewsCard,
  SectionHead,
  SourceLink,
  TextLink,
} from "../components/PublicUI";
import { ResultBlock } from "../components/StateBlocks";
import { useDocumentMeta } from "../hooks/useDocumentMeta";
import { useResource } from "../hooks/useResource";
import { formatTanggal } from "../lib/format";
import type { Berita, PaginatedResponse } from "../types/api";
import { NotFoundPage } from "./NotFoundPage";

export function BeritaDetailPage() {
  const { slug = "" } = useParams();
  const news = useResource<Berita>(
    "/api/berita/" + encodeURIComponent(slug) + "/",
  );
  const others = useResource<PaginatedResponse<Berita>>("/api/berita/");
  const article = useRef<HTMLElement>(null);
  const [progress, setProgress] = useState(0);
  const [share, setShare] = useState<"copied" | "select" | null>(null);
  useDocumentMeta(
    news.data?.judul || "Detail berita",
    news.data?.ringkasan || "Isi berita sekolah.",
    news.data?.gambar_sampul,
  );
  useEffect(() => {
    const update = () => {
      const el = article.current;
      if (el)
        setProgress(
          Math.max(
            0,
            Math.min(
              1,
              (window.innerHeight - el.getBoundingClientRect().top) /
                Math.max(el.clientHeight, 1),
            ),
          ),
        );
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [news.data]);
  if (news.missing) return <NotFoundPage title="Berita tidak ditemukan" />;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(location.href);
      setShare("copied");
    } catch {
      setShare("select");
    }
  };
  return (
    <ResultBlock result={news}>
      {(item) => (
        <>
          <div
            className="reading-progress"
            aria-hidden
            style={{ transform: "scaleX(" + progress + ")" }}
          />
          <PageHeader
            section="Informasi · Berita"
            title={item.judul}
            description={item.ringkasan}
          />
          <article ref={article} className="wrap section-space article-layout">
            <aside>
              <h2>Publikasi</h2>
              <time dateTime={item.tanggal_terbit}>
                {formatTanggal(item.tanggal_terbit)}
              </time>
              <SourceLink url={item.sumber_url}>
                {item.kredit_sumber || "Sumber berita"}
              </SourceLink>
              <button className="copy-link" onClick={copy}>
                <Copy size={15} /> Salin tautan
              </button>
              {share === "copied" && <span role="status">Tautan disalin.</span>}
              {share === "select" && (
                <input
                  aria-label="Tautan artikel"
                  readOnly
                  value={location.href}
                  onFocus={(e) => e.target.select()}
                  autoFocus
                />
              )}
            </aside>
            <div>
              <figure className="feature-art">
                <Artwork
                  src={item.gambar_sampul}
                  alt={item.kredit_gambar || "Ilustrasi berita"}
                  fallback="news"
                />
                <figcaption>{item.kredit_gambar}</figcaption>
              </figure>
              <div className="article-body">
                {item.isi
                  .split(/\n+/)
                  .filter(Boolean)
                  .map((p, i) => (
                    <p key={i}>{p}</p>
                  ))}
              </div>
              <TextLink to="/berita">Semua berita</TextLink>
            </div>
          </article>
          <section className="wrap section-space related-list">
            <ResultBlock result={others}>
              {(page) => {
                const items = page.results
                  .filter((row) => row.id !== item.id)
                  .slice(0, 3);
                return (
                  items.length > 0 && (
                    <>
                      <SectionHead title="Berita lainnya" />
                      <div className="program-grid">
                        {items.map((row) => (
                          <NewsCard key={row.id} item={row} />
                        ))}
                      </div>
                    </>
                  )
                );
              }}
            </ResultBlock>
          </section>
        </>
      )}
    </ResultBlock>
  );
}
