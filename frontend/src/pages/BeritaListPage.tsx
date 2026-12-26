import { ArrowRight, ChevronLeft, ChevronRight, Search, X } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { EmptyState, ErrorState, LoadingState } from "../components/StateBlocks";
import { useDocumentMeta } from "../hooks/useDocumentMeta";
import { apiFetch } from "../lib/api";
import { formatTanggal } from "../lib/format";
import type { Berita, PaginatedResponse } from "../types/api";

const PAGE_SIZE = 6;

interface BeritaListState {
  loadedKey: string;
  data: PaginatedResponse<Berita> | null;
  error: string | null;
}

export function BeritaListPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const pageParam = Math.max(1, Number(searchParams.get("page") || "1") || 1);
  const queryParam = searchParams.get("q") || "";

  const [searchInput, setSearchInput] = useState(queryParam);
  const [tick, setTick] = useState(0);

  const requestKey = `${pageParam}::${queryParam}::${tick}`;
  const [state, setState] = useState<BeritaListState>({
    loadedKey: "",
    data: null,
    error: null,
  });

  useDocumentMeta(
    "Berita | SD Muhammadiyah 19 Kemlayan",
    "Berita dan pengumuman terbaru dari SD Muhammadiyah 19 Kemlayan, Kota Surakarta.",
  );

  useEffect(() => {
    let active = true;

    const apiParams = new URLSearchParams();
    apiParams.set("page", String(pageParam));
    if (queryParam.trim()) {
      apiParams.set("search", queryParam.trim());
    }

    apiFetch<PaginatedResponse<Berita>>(`/api/berita/?${apiParams.toString()}`)
      .then((res) => {
        if (active) setState({ loadedKey: requestKey, data: res, error: null });
      })
      .catch((err) => {
        if (active) {
          setState({
            loadedKey: requestKey,
            data: null,
            error: err instanceof Error ? err.message : "Gagal memuat berita.",
          });
        }
      });

    return () => {
      active = false;
    };
  }, [pageParam, queryParam, requestKey]);

  const loading = state.loadedKey !== requestKey;

  const updateUrlParams = (nextPage: number, nextQuery: string) => {
    const params = new URLSearchParams();
    if (nextPage > 1) params.set("page", String(nextPage));
    if (nextQuery.trim()) params.set("q", nextQuery.trim());
    setSearchParams(params);
  };

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    updateUrlParams(1, searchInput);
  };

  const handleClearSearch = () => {
    setSearchInput("");
    updateUrlParams(1, "");
  };

  const totalPages = state.data ? Math.max(1, Math.ceil(state.data.count / PAGE_SIZE)) : 1;

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <header className="mb-10 flex flex-col justify-between gap-6 border-b border-stone-300 pb-8 md:flex-row md:items-end">
        <div>
          <p className="font-mono text-xs font-medium tracking-wider text-[#0B4F3A] uppercase">
            Buletin sekolah
          </p>
          <h1 className="mt-3 font-serif text-3xl font-bold tracking-tight text-[#1C1917] sm:text-4xl">
            Berita & Pengumuman
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#57534E] sm:text-base">
            Kabar kegiatan dan pengumuman SD Muhammadiyah 19 Kemlayan.
          </p>
        </div>

        <form onSubmit={handleSearchSubmit} className="grid w-full max-w-md grid-cols-[1fr_auto] items-center gap-2">
          <label htmlFor="cari-berita" className="col-span-2 text-sm font-semibold">Cari berita</label>
          <div className="relative min-w-0">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#57534E]" />
            <input
              id="cari-berita"
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Judul atau isi"
              className="min-h-11 w-full rounded-sm border border-stone-300 bg-white py-2.5 pr-10 pl-10 text-sm text-[#1C1917] placeholder:text-stone-400 focus:border-[#0B4F3A]"
            />
            {searchInput && (
              <button
                type="button"
                onClick={handleClearSearch}
                aria-label="Hapus kata kunci"
                className="absolute top-1/2 right-0 inline-flex size-11 -translate-y-1/2 items-center justify-center rounded-sm text-[#57534E] hover:bg-[#F3EFEA]"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
          <button
            type="submit"
            className="min-h-11 rounded-sm bg-[#0B4F3A] px-5 py-2.5 text-sm font-semibold text-[#FAF8F5] transition hover:bg-[#083D2D]"
          >
            Cari
          </button>
        </form>
      </header>

      {queryParam && (
        <p className="mb-6 font-mono text-xs text-[#57534E]">
          Menampilkan hasil pencarian untuk{" "}
          <span className="font-semibold text-[#1C1917]">"{queryParam}"</span>
          {state.data ? ` (${state.data.count} berita)` : ""}.
        </p>
      )}

      {loading ? (
        <LoadingState label="Memuat daftar berita..." />
      ) : state.error ? (
        <ErrorState message={state.error} onRetry={() => setTick((t) => t + 1)} />
      ) : !state.data || state.data.results.length === 0 ? (
        <EmptyState
          title={queryParam ? "Berita tidak ditemukan" : "Berita belum tersedia"}
          description={
            queryParam
              ? "Tidak ada berita terbit yang sesuai dengan kata kunci pencarian."
              : "Pengumuman sekolah akan muncul di sini setelah diterbitkan."
          }
        />
      ) : (
        <>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {state.data.results.map((item) => (
              <article
                key={item.id}
                className="group flex flex-col overflow-hidden rounded-sm border border-stone-300 bg-white transition hover:border-[#0B4F3A]"
              >
                {item.gambar_sampul && (
                  <img
                    src={item.gambar_sampul}
                    alt={item.judul}
                    loading="lazy"
                    className="aspect-[16/10] w-full border-b border-stone-200 object-cover"
                  />
                )}
                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <p className="font-mono text-xs text-[#57534E] tabular-nums">
                      {formatTanggal(item.tanggal_terbit)}
                    </p>
                    <h2 className="mt-2 font-serif text-lg font-bold leading-snug text-[#1C1917] group-hover:text-[#0B4F3A]">
                      {item.judul}
                    </h2>
                    <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-[#57534E]">
                      {item.ringkasan}
                    </p>
                  </div>
                  <Link
                    to={`/berita/${item.slug}`}
                    className="mt-5 inline-flex min-h-9 items-center gap-1.5 text-sm font-semibold text-[#0B4F3A] hover:underline"
                  >
                    <span>Baca berita<span className="sr-only"> {item.judul}</span></span>
                    <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
                  </Link>
                </div>
              </article>
            ))}
          </div>

          {totalPages > 1 && (
            <nav
              aria-label="Navigasi halaman berita"
              className="mt-10 flex items-center justify-between border-t border-stone-300 pt-6"
            >
              <button
                type="button"
                disabled={!state.data.previous || pageParam <= 1}
                onClick={() => updateUrlParams(pageParam - 1, queryParam)}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-sm border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-[#1C1917] transition hover:bg-[#F3EFEA] disabled:cursor-not-allowed disabled:opacity-45"
              >
                <ChevronLeft className="h-4 w-4" />
                <span>Sebelumnya</span>
              </button>
              <span className="font-mono text-xs text-[#57534E] tabular-nums">
                Halaman <strong className="text-[#1C1917]">{pageParam}</strong> /{" "}
                <strong className="text-[#1C1917]">{totalPages}</strong>
              </span>
              <button
                type="button"
                disabled={!state.data.next || pageParam >= totalPages}
                onClick={() => updateUrlParams(pageParam + 1, queryParam)}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-sm border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-[#1C1917] transition hover:bg-[#F3EFEA] disabled:cursor-not-allowed disabled:opacity-45"
              >
                <span>Berikutnya</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </nav>
          )}
        </>
      )}
    </div>
  );
}
