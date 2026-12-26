import { useEffect, useState } from "react";
import { EmptyState, ErrorState, LoadingState } from "../components/StateBlocks";
import { useSchool } from "../context/useSchool";
import { useDocumentMeta } from "../hooks/useDocumentMeta";
import { apiFetch } from "../lib/api";
import { fallbackText } from "../lib/format";
import type { Pengurus } from "../types/api";

interface PengurusState {
  loaded: boolean;
  items: Pengurus[];
  error: string | null;
}

export function ProfilPage() {
  const { profil, loading: loadingProfil, error: errorProfil, reload } = useSchool();
  const [pengurusState, setPengurusState] = useState<PengurusState>({
    loaded: false,
    items: [],
    error: null,
  });

  useDocumentMeta(
    `Profil | ${profil?.nama || "SD Muhammadiyah 19 Kemlayan"}`,
    "Profil, sejarah, legalitas NPSN dan akreditasi, visi misi, data satuan pendidikan, serta susunan pengurus SD Muhammadiyah 19 Kemlayan.",
  );

  useEffect(() => {
    let active = true;

    apiFetch<Pengurus[]>("/api/pengurus/")
      .then((data) => {
        if (active) {
          setPengurusState({ loaded: true, items: data, error: null });
        }
      })
      .catch((err) => {
        if (active) {
          setPengurusState({
            loaded: true,
            items: [],
            error: err instanceof Error ? err.message : "Gagal memuat data pengurus.",
          });
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const misiItems =
    profil?.misi && profil.misi.trim() && profil.misi.trim().toLowerCase() !== "belum tersedia"
      ? profil.misi
          .split(/\r?\n/)
          .map((line) => line.replace(/^\d+\.\s*/, "").trim())
          .filter(Boolean)
      : [];

  const npsn = profil?.nilai_angka_2 || "20328179";

  const satuanStats = [
    {
      label: "Total Guru",
      value: profil?.jumlah_guru != null ? `${profil.jumlah_guru} Orang` : "Belum tersedia",
    },
    {
      label: "Total Siswa",
      value: profil?.jumlah_siswa != null ? `${profil.jumlah_siswa} Orang` : "Belum tersedia",
    },
    {
      label: "Rombongan Belajar",
      value: profil?.jumlah_rombel != null ? String(profil.jumlah_rombel) : "Belum tersedia",
    },
    {
      label: "Ruang Kelas",
      value:
        profil?.jumlah_ruang_kelas != null ? String(profil.jumlah_ruang_kelas) : "Belum tersedia",
    },
    {
      label: "Laboratorium",
      value:
        profil?.jumlah_laboratorium != null ? String(profil.jumlah_laboratorium) : "Belum tersedia",
    },
    {
      label: "Perpustakaan",
      value:
        profil?.jumlah_perpustakaan != null ? String(profil.jumlah_perpustakaan) : "Belum tersedia",
    },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-14 px-4 py-12 sm:px-6">
      <header className="border-b border-stone-300 pb-8">
        <p className="font-mono text-xs font-medium tracking-wider text-[#0B4F3A] uppercase tabular-nums">
          Profil sekolah · NPSN {npsn}
        </p>
        <h1 className="mt-3 font-serif text-3xl font-bold tracking-tight text-[#1C1917] sm:text-4xl">
          {profil?.nama || "SD Muhammadiyah 19 Kemlayan"}
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#57534E] sm:text-base">
          {profil?.organisasi_induk ||
            "Majelis Dikdasmen Pimpinan Daerah Muhammadiyah (PDM) Kota Surakarta"}
        </p>
      </header>

      {loadingProfil ? (
        <LoadingState label="Memuat profil sekolah..." />
      ) : errorProfil ? (
        <ErrorState message={errorProfil} onRetry={reload} />
      ) : (
        <>
          <section className="grid gap-8 lg:grid-cols-12">
            <div className="space-y-10 lg:col-span-7 lg:pr-12">
              <div>
                <h2 className="font-serif text-3xl font-bold">Tentang Sekolah</h2>
                <p className="mt-4 leading-relaxed text-[#57534E]">
                  {fallbackText(profil?.tentang)}
                </p>
              </div>

              <div>
                <h2 className="mt-2 font-serif text-2xl font-bold text-[#1C1917]">
                  Sejarah & Legalitas
                </h2>
                <p className="mt-4 leading-relaxed text-[#57534E]">
                  {fallbackText(profil?.sejarah)}
                </p>
              </div>
            </div>

            <aside className="lg:col-span-5">
              <div
                data-surface="dark"
                className="rounded-sm border border-[#083D2D] bg-[#0B4F3A] p-6 text-[#FAF8F5] sm:p-7"
              >
                <p className="font-mono text-[11px] font-medium tracking-wider text-[#E5B973] uppercase">
                  Dokumen Resmi
                </p>
                <h2 className="mt-1.5 font-serif text-xl font-bold text-[#FAF8F5]">
                  Data Legalitas & Akreditasi
                </h2>
                <dl className="mt-6 space-y-4 text-sm">
                  <div className="border-b border-white/15 pb-3.5">
                    <dt className="font-mono text-[11px] tracking-wider text-stone-300 uppercase">
                      NPSN
                    </dt>
                    <dd className="mt-1 font-mono text-base font-semibold text-white tabular-nums">
                      {npsn}
                    </dd>
                  </div>
                  <div className="border-b border-white/15 pb-3.5">
                    <dt className="font-mono text-[11px] tracking-wider text-stone-300 uppercase">
                      Pendirian
                    </dt>
                    <dd className="mt-1 font-medium text-[#FAF8F5]">
                      1 Januari 1970 (SK E-4/452/1983)
                    </dd>
                  </div>
                  <div className="border-b border-white/15 pb-3.5">
                    <dt className="font-mono text-[11px] tracking-wider text-stone-300 uppercase">
                      Izin Operasional
                    </dt>
                    <dd className="mt-1 font-medium text-[#FAF8F5]">
                      18 September 2006 (SK 425.1/5804/TK-SD/2006)
                    </dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[11px] tracking-wider text-stone-300 uppercase">
                      Akreditasi
                    </dt>
                    <dd className="mt-1 font-medium text-[#FAF8F5]">
                      Peringkat A (SK 1347/BAN-SM/SK/2021, 8 Desember&nbsp;2021)
                    </dd>
                  </div>
                </dl>
              </div>
            </aside>
          </section>

          <section aria-labelledby="heading-satuan-pendidikan">
            <div className="mb-5 border-b border-stone-300 pb-3">
              <p className="font-mono text-[11px] font-medium tracking-wider text-[#8A5E1B] uppercase">
                Statistik Institusi
              </p>
              <h2
                id="heading-satuan-pendidikan"
                className="mt-1 font-serif text-2xl font-bold text-[#1C1917]"
              >
                Sumber Daya & Sarana Pendidikan
              </h2>
            </div>
            <div className="grid grid-cols-2 divide-x divide-y divide-stone-300 border border-stone-300 bg-white sm:grid-cols-3 lg:grid-cols-6 lg:divide-y-0">
              {satuanStats.map((item) => (
                <div key={item.label} className="px-5 py-5">
                  <p className="font-mono text-[11px] font-medium tracking-wider text-[#57534E] uppercase">
                    {item.label}
                  </p>
                  <p className="mt-2 font-serif text-2xl font-bold text-[#0B4F3A] tabular-nums">
                    {item.value}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section className="grid gap-8 md:grid-cols-12">
            <div className="rounded-sm border border-stone-300 bg-white p-6 sm:p-8 md:col-span-5">
              <p className="font-mono text-[11px] font-medium tracking-wider text-[#8A5E1B] uppercase">
                Arah Tujuan
              </p>
              <h2 className="mt-1.5 font-serif text-2xl font-bold text-[#1C1917]">Visi</h2>
              <blockquote className="mt-5 border-l-4 border-[#B4833E] pl-5 font-serif text-lg leading-relaxed text-[#1C1917] italic">
                {fallbackText(profil?.visi)}
              </blockquote>
            </div>

            <div className="rounded-sm border border-stone-300 bg-white p-6 sm:p-8 md:col-span-7">
              <p className="font-mono text-[11px] font-medium tracking-wider text-[#8A5E1B] uppercase">
                Langkah Strategis
              </p>
              <h2 className="mt-1.5 font-serif text-2xl font-bold text-[#1C1917]">Misi</h2>
              {misiItems.length > 0 ? (
                <ol className="mt-5 divide-y divide-stone-200 border-t border-stone-200">
                  {misiItems.map((misi, idx) => (
                    <li key={idx} className="flex gap-4 py-4 last:pb-0">
                      <span className="font-mono text-sm font-semibold text-[#8A5E1B] tabular-nums">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <span className="text-sm leading-relaxed text-[#1C1917] sm:text-base">
                        {misi}
                      </span>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="mt-4 text-sm text-[#57534E]">Belum tersedia</p>
              )}
            </div>
          </section>
        </>
      )}

      <section>
        <div className="mb-6 border-b border-stone-300 pb-4">
          <p className="font-mono text-[11px] font-medium tracking-wider text-[#8A5E1B] uppercase">
            Struktur Pimpinan
          </p>
          <h2 className="mt-1 font-serif text-2xl font-bold text-[#1C1917] sm:text-3xl">
            Susunan Pengurus & Pimpinan
          </h2>
        </div>

        {!pengurusState.loaded ? (
          <LoadingState label="Memuat susunan pengurus..." />
        ) : pengurusState.error ? (
          <ErrorState message={pengurusState.error} />
        ) : pengurusState.items.length === 0 ? (
          <EmptyState title="Data pengurus belum tersedia" />
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {pengurusState.items.map((orang) => {
              const initials = orang.nama
                .split(" ")
                .filter(Boolean)
                .slice(0, 2)
                .map((part) => part[0]?.toUpperCase() || "")
                .join("");

              return (
                <article
                  key={orang.id}
                  className="flex items-center gap-5"
                >
                  {orang.foto ? (
                    <img
                      src={orang.foto}
                      alt={orang.nama}
                      loading="lazy"
                      width="80" height="96" className="h-24 w-20 rounded-md object-cover"
                    />
                  ) : (
                    <div aria-hidden className="flex h-24 w-20 shrink-0 items-center justify-center rounded-md bg-soft-green font-serif text-3xl font-bold text-[#0B4F3A]">
                      {initials}
                    </div>
                  )}
                  <div>
                    <p className="font-mono text-[11px] font-medium tracking-wider text-[#8A5E1B] uppercase">
                      {orang.jabatan}
                    </p>
                    <h3 className="mt-1.5 font-serif text-lg font-bold text-[#1C1917]">
                      {orang.nama}
                    </h3>
                    <p className="mt-1 font-mono text-xs text-[#57534E]">
                      Periode: {fallbackText(orang.periode)}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
