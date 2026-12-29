import { useParams } from "react-router-dom";
import {
  Artwork,
  PageHeader,
  ProgramCard,
  SectionHead,
  SourceLink,
  TextLink,
} from "../components/PublicUI";
import { ResultBlock } from "../components/StateBlocks";
import { useResource } from "../hooks/useResource";
import { useDocumentMeta } from "../hooks/useDocumentMeta";
import type { Layanan } from "../types/api";
import { NotFoundPage } from "./NotFoundPage";

export function LayananDetailPage() {
  const { slug = "" } = useParams();
  const program = useResource<Layanan>(
    "/api/layanan/" + encodeURIComponent(slug) + "/",
  );
  const list = useResource<Layanan[]>("/api/layanan/");
  useDocumentMeta(
    program.data?.nama || "Detail program",
    program.data?.ringkasan || "Informasi program sekolah.",
    program.data?.gambar,
  );
  if (program.missing) return <NotFoundPage title="Program tidak ditemukan" />;
  return (
    <ResultBlock result={program}>
      {(item) => (
        <>
          <PageHeader
            section={"Program · " + item.kategori}
            title={item.nama}
            description={item.ringkasan}
          />
          <article className="wrap section-space program-detail">
            <figure className="feature-art">
              <Artwork
                src={item.gambar}
                alt={item.kredit_gambar || item.nama}
              />
              <figcaption>{item.kredit_gambar}</figcaption>
            </figure>
            <div>
              <span className="pub-overline accent">
                {item.bidang || item.kategori}
              </span>
              <h2>Tentang program</h2>
              <div className="flow-text">{item.deskripsi}</div>
              <SourceLink url={item.sumber_url} />
              <div className="detail-back">
                <TextLink to="/layanan">Semua program</TextLink>
              </div>
            </div>
          </article>
          <div className="wrap section-space related-list">
            <ResultBlock result={list}>
              {(all) => {
                const related = all
                  .filter(
                    (row) =>
                      row.id !== item.id && row.kategori === item.kategori,
                  )
                  .slice(0, 3);
                return (
                  related.length > 0 && (
                    <>
                      <SectionHead title="Program lainnya" />
                      <div className="program-grid">
                        {related.map((row) => (
                          <ProgramCard key={row.id} program={row} />
                        ))}
                      </div>
                    </>
                  )
                );
              }}
            </ResultBlock>
          </div>
        </>
      )}
    </ResultBlock>
  );
}
