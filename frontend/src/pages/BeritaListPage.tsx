import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { PageHeader, NewsCard } from "../components/PublicUI";
import { SearchBox } from "../components/SchoolSections";
import { EmptyState, ResultBlock } from "../components/StateBlocks";
import { useDocumentMeta } from "../hooks/useDocumentMeta";
import { useResource } from "../hooks/useResource";
import type { Berita, PaginatedResponse } from "../types/api";

function NewsSearch({
  query,
  submit,
}: {
  query: string;
  submit: (value: string) => void;
}) {
  const [text, setText] = useState(query);
  return (
    <SearchBox
      label="Cari berita"
      value={text}
      onChange={setText}
      onSearch={() => submit(text.trim())}
    />
  );
}
export function BeritaListPage() {
  const [params, setParams] = useSearchParams();
  const rawPage = Number(params.get("page") || 1);
  const page = Number.isInteger(rawPage) && rawPage > 0 ? rawPage : 1;
  const q = params.get("q") || "";
  const news = useResource<PaginatedResponse<Berita>>(
    "/api/berita/?" + new URLSearchParams({ page: String(page), search: q }),
  );
  const path = (n: number) =>
    "/berita?" +
    new URLSearchParams(q ? { page: String(n), q } : { page: String(n) });
  useDocumentMeta(
    "Berita sekolah",
    "Kabar terbaru tentang pembelajaran, kegiatan, dan prestasi sekolah.",
  );
  return (
    <>
      <PageHeader
        section="Informasi · Berita"
        title="Berita sekolah"
        description="Kabar kegiatan, pembelajaran, dan prestasi dari lingkungan sekolah."
      />
      <div className="wrap section-space">
        <div className="listing-tools">
          <h2>{q ? "Hasil pencarian" : "Berita terbaru"}</h2>
          <NewsSearch
            key={q}
            query={q}
            submit={(value) => setParams(value ? { q: value } : {})}
          />
        </div>
        {news.missing ? (
          <div>
            <EmptyState title="Halaman berita ini tidak tersedia." />
            <Link className="pub-textlink" to="/berita">
              Kembali ke berita terbaru
            </Link>
          </div>
        ) : (
          <ResultBlock result={news}>
            {(data) => (
              <>
                {data.results.length ? (
                  <div className="news-list">
                    {data.results.map((item) => (
                      <NewsCard item={item} key={item.id} />
                    ))}
                  </div>
                ) : (
                  <EmptyState
                    title={
                      q
                        ? "Tidak ada berita yang cocok."
                        : "Belum ada berita yang dipublikasikan."
                    }
                    description={
                      q ? "Coba istilah lain pada kolom pencarian." : undefined
                    }
                  />
                )}
                {data.count > 6 && (
                  <nav className="pagination" aria-label="Halaman berita">
                    {data.previous && (
                      <Link to={path(page - 1)}>
                        <ChevronLeft size={16} /> Sebelumnya
                      </Link>
                    )}
                    <span>
                      Halaman {page} dari {Math.ceil(data.count / 6)}
                    </span>
                    {data.next && (
                      <Link to={path(page + 1)}>
                        Berikutnya <ChevronRight size={16} />
                      </Link>
                    )}
                  </nav>
                )}
              </>
            )}
          </ResultBlock>
        )}
      </div>
    </>
  );
}
