import { ArrowLeft } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ErrorState, LoadingState } from "../components/StateBlocks";
import { useDocumentMeta } from "../hooks/useDocumentMeta";
import { ApiError, apiFetch } from "../lib/api";
import { formatTanggal } from "../lib/format";
import type { Berita, PaginatedResponse } from "../types/api";
import { NotFoundPage } from "./NotFoundPage";

interface BeritaDetailState {
  loadedSlug: string | null;
  berita: Berita | null;
  lainnya: Berita[];
  notFound: boolean;
  error: string | null;
}

export function BeritaDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [state, setState] = useState<BeritaDetailState>({
    loadedSlug: null,
    berita: null,
    lainnya: [],
    notFound: false,
    error: null,
  });

  useDocumentMeta(
    state.berita ? `${state.berita.judul} | SD Muhammadiyah 19 Kemlayan` : "Detail Berita",
    state.berita?.ringkasan || "Berita SD Muhammadiyah 19 Kemlayan.",
  );

  useEffect(() => {
    if (!slug) return;

    let active = true;

    Promise.all([
      apiFetch<Berita>(`/api/berita/${encodeURIComponent(slug)}/`),
      apiFetch<PaginatedResponse<Berita>>("/api/berita/?page=1").catch(() => ({
        count: 0,
        next: null,
        previous: null,
        results: [],
      })),
    ])
      .then(([detail, listRes]) => {
        if (!active) return;
        setState({
          loadedSlug: slug,
          berita: detail,
          lainnya: listRes.results.filter((item) => item.slug !== detail.slug).slice(0, 4),
          notFound: false,
          error: null,
        });
      })
      .catch((err) => {
        if (!active) return;
        if (err instanceof ApiError && err.status === 404) {
          setState({
            loadedSlug: slug,
            berita: null,
            lainnya: [],
            notFound: true,
            error: null,
          });
        } else {
          setState({
            loadedSlug: slug,
            berita: null,
            lainnya: [],
            notFound: false,
            error: err instanceof Error ? err.message : "Gagal memuat berita.",
          });
        }
      });

    return () => {
      active = false;
    };
  }, [slug]);

  if (!slug) {
    return (
      <NotFoundPage
        title="Berita Tidak Ditemukan"
        description="Berita yang Anda cari tidak tersedia, masih berstatus draf, atau sudah dihapus."
      />
    );
  }

  if (state.loadedSlug !== slug) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <h1 className="sr-only">Detail Berita</h1>
        <LoadingState label="Memuat berita..." />
      </div>
    );
  }

  if (state.notFound) {
    return (
      <NotFoundPage
        title="Berita Tidak Ditemukan"
        description="Berita yang Anda cari tidak tersedia, masih berstatus draf, atau sudah dihapus."
      />
    );
  }

  if (state.error || !state.berita) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <h1 className="mb-6 text-3xl font-bold">Detail Berita</h1>
        <ErrorState message={state.error || "Terjadi kesalahan."} />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <Link
        to="/berita"
        className="inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-[#0B4F3A] underline decoration-[#B4833E] underline-offset-4 hover:text-[#083D2D]"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Kembali ke Berita</span>
      </Link>

      <div className="mt-6 grid gap-10 lg:grid-cols-12">
        <article className="rounded-sm border border-stone-300 bg-white p-6 sm:p-10 lg:col-span-8">
          <p className="font-mono text-xs font-medium tracking-wider text-[#8A5E1B] uppercase tabular-nums">
            {formatTanggal(state.berita.tanggal_terbit)}
          </p>
          <h1 className="mt-2 font-serif text-3xl font-bold leading-snug tracking-tight text-[#1C1917] sm:text-4xl">
            {state.berita.judul}
          </h1>
          <div className="mt-5 border-l-4 border-[#B4833E] bg-[#FAF8F5] px-4 py-3.5 text-sm leading-relaxed text-[#57534E]">
            <p className="font-mono text-[11px] font-semibold tracking-wider text-[#0B4F3A] uppercase">
              Ringkasan
            </p>
            <p className="mt-1">{state.berita.ringkasan}</p>
          </div>

          {state.berita.gambar_sampul && (
            <img
              src={state.berita.gambar_sampul}
              alt={state.berita.judul}
              className="mt-6 aspect-video w-full rounded-md object-cover"
            />
          )}

          <div className="mt-8 whitespace-pre-line border-t border-stone-200 pt-6 leading-relaxed text-[#1C1917]">
            {state.berita.isi}
          </div>
        </article>

        <aside className="lg:col-span-4">
          <div className="rounded-sm border border-stone-300 bg-white p-6">
            <p className="font-mono text-[11px] font-medium tracking-wider text-[#8A5E1B] uppercase">
              Arsip Terkait
            </p>
            <h2 className="mt-1 font-serif text-xl font-bold text-[#1C1917]">Berita Lainnya</h2>
            {state.lainnya.length === 0 ? (
              <p className="mt-4 text-sm text-[#57534E]">Belum tersedia berita lainnya.</p>
            ) : (
              <ul className="mt-4 divide-y divide-stone-200 border-t border-stone-200">
                {state.lainnya.map((item) => (
                  <li key={item.id} className="py-3.5 last:pb-0">
                    <p className="font-mono text-xs text-[#57534E] tabular-nums">
                      {formatTanggal(item.tanggal_terbit)}
                    </p>
                    <Link
                      to={`/berita/${item.slug}`}
                      className="mt-1 block font-serif text-base font-semibold leading-snug text-[#1C1917] hover:text-[#0B4F3A] hover:underline"
                    >
                      {item.judul}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
