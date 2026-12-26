import { ArrowLeft } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ErrorState, LoadingState } from "../components/StateBlocks";
import { useDocumentMeta } from "../hooks/useDocumentMeta";
import { ApiError, apiFetch } from "../lib/api";
import type { Layanan } from "../types/api";
import { NotFoundPage } from "./NotFoundPage";

interface LayananDetailState {
  loadedSlug: string | null;
  layanan: Layanan | null;
  notFound: boolean;
  error: string | null;
}

export function LayananDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [state, setState] = useState<LayananDetailState>({
    loadedSlug: null,
    layanan: null,
    notFound: false,
    error: null,
  });

  useDocumentMeta(
    state.layanan ? `${state.layanan.nama} | Layanan SD Muhammadiyah 19 Kemlayan` : "Detail Layanan",
    state.layanan?.ringkasan || "Detail layanan SD Muhammadiyah 19 Kemlayan.",
  );

  useEffect(() => {
    if (!slug) return;

    let active = true;

    apiFetch<Layanan>(`/api/layanan/${encodeURIComponent(slug)}/`)
      .then((data) => {
        if (active) {
          setState({ loadedSlug: slug, layanan: data, notFound: false, error: null });
        }
      })
      .catch((err) => {
        if (!active) return;
        if (err instanceof ApiError && err.status === 404) {
          setState({ loadedSlug: slug, layanan: null, notFound: true, error: null });
        } else {
          setState({
            loadedSlug: slug,
            layanan: null,
            notFound: false,
            error: err instanceof Error ? err.message : "Gagal memuat detail layanan.",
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
        title="Layanan Tidak Ditemukan"
        description="Layanan yang Anda cari tidak tersedia di SD Muhammadiyah 19 Kemlayan."
      />
    );
  }

  if (state.loadedSlug !== slug) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <h1 className="sr-only">Detail Layanan</h1>
        <LoadingState label="Memuat detail layanan..." />
      </div>
    );
  }

  if (state.notFound) {
    return (
      <NotFoundPage
        title="Layanan Tidak Ditemukan"
        description="Layanan yang Anda cari tidak tersedia di SD Muhammadiyah 19 Kemlayan."
      />
    );
  }

  if (state.error || !state.layanan) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <h1 className="mb-6 text-3xl font-bold">Detail Layanan</h1>
        <ErrorState message={state.error || "Terjadi kesalahan."} />
      </div>
    );
  }

  return (
    <article className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <Link
        to="/layanan"
        className="inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-[#0B4F3A] underline decoration-[#B4833E] underline-offset-4 hover:text-[#083D2D]"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Kembali ke Daftar Layanan</span>
      </Link>

      <div className="mt-6 rounded-sm border border-stone-300 bg-white p-6 sm:p-10">
        <p className="font-mono text-xs font-medium tracking-wider text-[#8A5E1B] uppercase">
          Rincian Layanan
        </p>
        <h1 className="mt-2 font-serif text-3xl font-bold tracking-tight text-[#1C1917] sm:text-4xl">
          {state.layanan.nama}
        </h1>
        <p className="mt-4 border-l-4 border-[#B4833E] pl-4 text-base leading-relaxed text-[#57534E]">
          {state.layanan.ringkasan}
        </p>

        {state.layanan.gambar && (
          <img
            src={state.layanan.gambar}
            alt={state.layanan.nama}
            className="mt-6 aspect-video w-full rounded-md object-cover"
          />
        )}

        <div className="mt-8 whitespace-pre-line border-t border-stone-200 pt-6 leading-relaxed text-[#1C1917]">
          {state.layanan.deskripsi}
        </div>
      </div>
    </article>
  );
}
