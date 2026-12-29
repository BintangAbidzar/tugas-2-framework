import { useSearchParams } from "react-router-dom";
import { PageHeader, ProgramCard } from "../components/PublicUI";
import { EmptyState, ResultBlock } from "../components/StateBlocks";
import { SearchBox } from "../components/SchoolSections";
import { useResource } from "../hooks/useResource";
import { useDocumentMeta } from "../hooks/useDocumentMeta";
import type { Layanan } from "../types/api";

export function LayananListPage() {
  const programs = useResource<Layanan[]>("/api/layanan/");
  const [params, setParams] = useSearchParams();
  const category = params.get("kategori") || "";
  const query = params.get("q") || "";
  useDocumentMeta(
    "Program sekolah",
    "Jelajahi program pendidikan, keislaman, dan kegiatan ekstrakurikuler sekolah.",
  );
  const filter = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };
  return (
    <>
      <PageHeader
        section="Program"
        title="Program sekolah"
        description="Temukan program belajar dan kegiatan yang sesuai dengan minat Anda."
      />
      <div className="wrap section-space">
        <ResultBlock result={programs}>
          {(items) => {
            const visible = items.filter(
              (item) =>
                (!category || item.kategori === category) &&
                (item.nama + " " + item.ringkasan + " " + item.bidang)
                  .toLocaleLowerCase("id")
                  .includes(query.trim().toLocaleLowerCase("id")),
            );
            return (
              <>
                <div className="listing-tools">
                  <div className="pub-filters">
                    {[
                      "",
                      ...new Set(
                        items.map((item) => item.kategori).filter(Boolean),
                      ),
                    ].map((name) => (
                      <button
                        key={name}
                        aria-pressed={name === category}
                        onClick={() => filter("kategori", name)}
                      >
                        {name || "Semua"}
                      </button>
                    ))}
                  </div>
                  <SearchBox
                    value={query}
                    onChange={(val) => filter("q", val)}
                    label="Cari program"
                  />
                </div>
                {visible.length ? (
                  <div className="program-grid" key={category}>
                    {visible.map((item) => (
                      <ProgramCard key={item.id} program={item} />
                    ))}
                  </div>
                ) : (
                  <EmptyState
                    title="Program tidak ditemukan."
                    description="Pilih kategori lain atau ubah kata pencarian."
                  />
                )}
              </>
            );
          }}
        </ResultBlock>
      </div>
    </>
  );
}
