import { ArrowRight } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { EmptyState, ErrorState, LoadingState } from "../components/StateBlocks";
import { useDocumentMeta } from "../hooks/useDocumentMeta";
import { apiFetch } from "../lib/api";
import type { Layanan } from "../types/api";

interface LayananListState {
  loadedTick: number;
  items: Layanan[];
  error: string | null;
}

export function LayananListPage() {
  const [tick, setTick] = useState(0);
  const [state, setState] = useState<LayananListState>({
    loadedTick: -1,
    items: [],
    error: null,
  });

  useDocumentMeta(
    "Layanan | SD Muhammadiyah 19 Kemlayan",
    "Daftar layanan dan program pendidikan SD Muhammadiyah 19 Kemlayan, Kota Surakarta.",
  );

  useEffect(() => {
    let active = true;

    apiFetch<Layanan[]>("/api/layanan/")
      .then((data) => {
        if (active) setState({ loadedTick: tick, items: data, error: null });
      })
      .catch((err) => {
        if (active) {
          setState({
            loadedTick: tick,
            items: [],
            error: err instanceof Error ? err.message : "Gagal memuat layanan.",
          });
        }
      });

    return () => {
      active = false;
    };
  }, [tick]);

  const loading = state.loadedTick !== tick;

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <header className="mb-10 border-b border-stone-300 pb-8">
        <p className="font-mono text-xs font-medium tracking-wider text-[#0B4F3A] uppercase">
          PROGRAM & FASILITAS
        </p>
        <h1 className="mt-3 font-serif text-3xl font-bold tracking-tight text-[#1C1917] sm:text-4xl">
          Layanan Sekolah
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#57534E] sm:text-base">
          Program dan layanan pendidikan SD Muhammadiyah 19 Kemlayan, Kota Surakarta.
        </p>
      </header>

      {loading ? (
        <LoadingState label="Memuat daftar layanan..." />
      ) : state.error ? (
        <ErrorState message={state.error} onRetry={() => setTick((t) => t + 1)} />
      ) : state.items.length === 0 ? (
        <EmptyState
          title="Layanan belum tersedia"
          description="Untuk menanyakan program atau fasilitas, silakan hubungi sekolah."
        />
      ) : (
        <ol className="divide-y divide-stone-300 border-y border-stone-300 bg-white">
          {state.items.map((item, idx) => (
            <li key={item.id}>
              <Link
                to={`/layanan/${item.slug}`}
                className="group grid gap-6 px-5 py-7 transition hover:bg-[#F3EFEA] sm:grid-cols-12 sm:items-center sm:px-7"
              >
                <span className="font-mono text-sm font-semibold text-[#8A5E1B] tabular-nums sm:col-span-1">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                {item.gambar && (
                  <div className="sm:col-span-3">
                    <img
                      src={item.gambar}
                      alt={item.nama}
                      loading="lazy"
                      className="aspect-[16/10] w-full rounded-sm border border-stone-200 object-cover"
                    />
                  </div>
                )}
                <div className={item.gambar ? "sm:col-span-6" : "sm:col-span-9"}>
                  <h2 className="font-serif text-xl font-bold text-[#1C1917] group-hover:text-[#0B4F3A]">
                    {item.nama}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#57534E]">{item.ringkasan}</p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B4F3A] sm:col-span-2 sm:justify-end">
                  <span>Lihat rincian</span>
                  <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
                </span>
              </Link>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
