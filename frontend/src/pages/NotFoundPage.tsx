import { ArrowLeft, Compass } from "lucide-react";
import { Link } from "react-router-dom";
import { useDocumentMeta } from "../hooks/useDocumentMeta";

export function NotFoundPage({
  title = "Halaman Tidak Ditemukan",
  description = "Maaf, halaman atau konten yang Anda cari tidak tersedia atau telah dipindahkan.",
}: {
  title?: string;
  description?: string;
}) {
  useDocumentMeta(
    `${title} | SD Muhammadiyah 19 Kemlayan`,
    description,
  );

  return (
    <section className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6">
      <p className="inline-flex items-center gap-2 font-mono text-[11px] font-medium tracking-wider text-[#8A5E1B] uppercase tabular-nums">
        <Compass className="h-4 w-4" />
        <span>Halaman 404</span>
      </p>
      <h1 className="mt-2 font-serif text-3xl font-bold text-[#1C1917] sm:text-4xl">
        {title}
      </h1>
      <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-[#57534E] sm:text-base">
        {description}
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
        <Link
          to="/"
          className="inline-flex min-h-11 items-center gap-2 rounded-sm bg-[#0B4F3A] px-5 py-2.5 text-sm font-semibold text-[#FAF8F5] transition hover:bg-[#083D2D]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Kembali ke Beranda</span>
        </Link>
        <Link
          to="/berita"
          className="inline-flex min-h-11 items-center rounded-sm border border-stone-300 bg-white px-5 py-2.5 text-sm font-semibold text-[#1C1917] transition hover:bg-[#F3EFEA]"
        >
          Lihat Berita
        </Link>
      </div>
    </section>
  );
}
