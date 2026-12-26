import { CalendarCheck2, CalendarClock } from "lucide-react";
import { useEffect, useState } from "react";
import { EmptyState, ErrorState, LoadingState } from "../components/StateBlocks";
import { useDocumentMeta } from "../hooks/useDocumentMeta";
import { apiFetch } from "../lib/api";
import { formatTanggalWaktu } from "../lib/format";
import type { Agenda } from "../types/api";

interface AgendaState {
  loadedTick: number;
  akanDatang: Agenda[];
  selesai: Agenda[];
  error: string | null;
}

export function AgendaPage() {
  const [activeTab, setActiveTab] = useState<"akan-datang" | "selesai">("akan-datang");
  const [tick, setTick] = useState(0);
  const [state, setState] = useState<AgendaState>({
    loadedTick: -1,
    akanDatang: [],
    selesai: [],
    error: null,
  });

  useDocumentMeta(
    "Agenda | SD Muhammadiyah 19 Kemlayan",
    "Jadwal agenda kegiatan yang akan datang maupun sudah terlaksana di SD Muhammadiyah 19 Kemlayan.",
  );

  useEffect(() => {
    let active = true;

    Promise.all([
      apiFetch<Agenda[]>("/api/agenda/?waktu=akan-datang"),
      apiFetch<Agenda[]>("/api/agenda/?waktu=selesai"),
    ])
      .then(([datangRes, selesaiRes]) => {
        if (!active) return;
        setState({
          loadedTick: tick,
          akanDatang: datangRes,
          selesai: selesaiRes,
          error: null,
        });
      })
      .catch((err) => {
        if (active) {
          setState({
            loadedTick: tick,
            akanDatang: [],
            selesai: [],
            error: err instanceof Error ? err.message : "Gagal memuat agenda.",
          });
        }
      });

    return () => {
      active = false;
    };
  }, [tick]);

  const loading = state.loadedTick !== tick;
  const displayedItems = activeTab === "akan-datang" ? state.akanDatang : state.selesai;

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <header className="mb-8 border-b border-stone-300 pb-8">
        <p className="font-mono text-xs font-medium tracking-wider text-[#0B4F3A] uppercase">
          KALENDER KEGIATAN
        </p>
        <h1 className="mt-3 font-serif text-3xl font-bold tracking-tight text-[#1C1917] sm:text-4xl">
          Agenda Sekolah
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#57534E] sm:text-base">
          Lihat jadwal kegiatan mendatang atau buka kembali agenda sebelumnya.
        </p>
      </header>

      <div
        role="group"
        aria-label="Filter waktu agenda"
        className="mb-8 inline-flex rounded-sm border border-stone-300 bg-white p-1"
      >
        <button
          type="button"
          aria-pressed={activeTab === "akan-datang"}
          onClick={() => setActiveTab("akan-datang")}
          className={`inline-flex min-h-10 items-center gap-2 rounded-sm px-4 py-2 text-sm font-semibold tabular-nums transition ${
            activeTab === "akan-datang"
              ? "bg-[#0B4F3A] text-[#FAF8F5]"
              : "text-[#57534E] hover:text-[#1C1917]"
          }`}
        >
          <CalendarClock className="h-4 w-4" />
          <span>Akan Datang</span>
        </button>
        <button
          type="button"
          aria-pressed={activeTab === "selesai"}
          onClick={() => setActiveTab("selesai")}
          className={`inline-flex min-h-10 items-center gap-2 rounded-sm px-4 py-2 text-sm font-semibold tabular-nums transition ${
            activeTab === "selesai"
              ? "bg-[#0B4F3A] text-[#FAF8F5]"
              : "text-[#57534E] hover:text-[#1C1917]"
          }`}
        >
          <CalendarCheck2 className="h-4 w-4" />
          <span>Selesai</span>
        </button>
      </div>

      {loading ? (
        <LoadingState label="Memuat agenda sekolah..." />
      ) : state.error ? (
        <ErrorState message={state.error} onRetry={() => setTick((t) => t + 1)} />
      ) : displayedItems.length === 0 ? (
        <EmptyState
          title={
            activeTab === "akan-datang"
              ? "Belum ada kegiatan terjadwal"
              : "Belum ada riwayat kegiatan"
          }
          description={activeTab === "akan-datang" ? "Pilih Selesai untuk melihat kegiatan sebelumnya." : "Pilih Akan Datang untuk melihat jadwal berikutnya."}
        />
      ) : (
        <div className="overflow-x-auto rounded-sm border border-stone-300 bg-white">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-stone-300 bg-[#F3EFEA] font-mono text-[11px] font-medium tracking-wider text-[#57534E] uppercase">
                <th className="px-5 py-3.5">Waktu</th>
                <th className="px-5 py-3.5">Kegiatan</th>
                <th className="px-5 py-3.5">Lokasi</th>
                <th className="px-5 py-3.5 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-200">
              {displayedItems.map((item) => (
                <tr key={item.id} className="hover:bg-[#FAF8F5]">
                  <td className="px-5 py-4 align-top font-mono text-xs text-[#0B4F3A] whitespace-nowrap">
                    {formatTanggalWaktu(item.waktu_mulai)}
                  </td>
                  <td className="px-5 py-4 align-top">
                    <h2 className="font-serif text-base font-bold text-[#1C1917]">
                      {item.nama_kegiatan}
                    </h2>
                    {item.keterangan && (
                      <p className="mt-1 text-xs leading-relaxed text-[#57534E]">
                        {item.keterangan}
                      </p>
                    )}
                  </td>
                  <td className="px-5 py-4 align-top text-xs font-medium text-[#57534E]">
                    {item.tempat}
                  </td>
                  <td className="px-5 py-4 align-top text-right">
                    <span
                      className={`inline-flex rounded-sm border px-2.5 py-0.5 font-mono text-[10px] font-semibold tracking-wider uppercase ${
                        activeTab === "akan-datang"
                          ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                          : "border-stone-200 bg-stone-50 text-stone-600"
                      }`}
                    >
                      {activeTab === "akan-datang" ? "Akan Datang" : "Terlaksana"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
