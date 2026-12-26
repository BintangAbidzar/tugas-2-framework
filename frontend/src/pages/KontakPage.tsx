import { CheckCircle2, Send } from "lucide-react";
import { useState, type FormEvent } from "react";
import { useSchool } from "../context/useSchool";
import { useDocumentMeta } from "../hooks/useDocumentMeta";
import { ApiError, apiFetch } from "../lib/api";
import { fallbackText } from "../lib/format";
import type { FieldErrors, PesanMasuk } from "../types/api";

export function KontakPage() {
  const { profil } = useSchool();
  const [nama, setNama] = useState("");
  const [email, setEmail] = useState("");
  const [subjek, setSubjek] = useState("");
  const [pesan, setPesan] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useDocumentMeta(
    "Kontak | SD Muhammadiyah 19 Kemlayan",
    "Alamat resmi, nomor telepon, email, jam layanan, dan formulir pesan SD Muhammadiyah 19 Kemlayan.",
  );

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFieldErrors({});
    setGeneralError(null);
    setSuccessMessage(null);

    try {
      await apiFetch<PesanMasuk>("/api/pesan/", {
        method: "POST",
        body: JSON.stringify({ nama, email, subjek, pesan }),
      });
      setNama("");
      setEmail("");
      setSubjek("");
      setPesan("");
      setSuccessMessage("Pesan Anda telah berhasil dikirim. Terima kasih telah menghubungi kami.");
    } catch (err) {
      if (err instanceof ApiError) {
        if (Object.keys(err.fieldErrors).length > 0) {
          setFieldErrors(err.fieldErrors);
        } else {
          setGeneralError(err.message);
        }
      } else {
        setGeneralError("Terjadi kesalahan saat mengirim pesan.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <header className="mb-10 border-b border-stone-300 pb-8">
        <p className="font-mono text-xs font-medium tracking-wider text-[#0B4F3A] uppercase">
          Sekretariat sekolah
        </p>
        <h1 className="mt-3 font-serif text-3xl font-bold tracking-tight text-[#1C1917] sm:text-4xl">
          Hubungi Sekolah
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#57534E] sm:text-base">
          Hubungi kami lewat telepon, email, atau formulir pesan.
        </p>
      </header>

      <div className="grid gap-8 lg:grid-cols-12">
        <aside className="lg:col-span-5">
          <div className="rounded-lg bg-soft-green p-6 sm:p-8">
            <h2 className="font-serif text-2xl font-bold">
              Alamat dan Kontak
            </h2>
            <dl className="mt-6 divide-y divide-stone-200 border-t border-stone-200 text-sm">
              <div className="py-3.5">
                <dt className="font-mono text-[11px] tracking-wider text-[#57534E] uppercase">
                  Alamat
                </dt>
                <dd className="mt-1 leading-relaxed text-[#1C1917]">
                  {profil?.alamat ||
                    "Jalan Bedoyo Nomor 12, Kel. Kemlayan, Kec. Serengan, Kota Surakarta, Jawa Tengah"}
                </dd>
              </div>
              <div className="py-3.5">
                <dt className="font-mono text-[11px] tracking-wider text-[#57534E] uppercase">
                  Telepon
                </dt>
                <dd className="mt-1 font-mono text-sm text-[#1C1917] tabular-nums">
                  <a className="inline-flex items-center underline" href={`tel:${profil?.telepon || "0271638969"}`}>
                    {profil?.telepon || "0271638969"}
                  </a>
                </dd>
              </div>
              <div className="py-3.5">
                <dt className="font-mono text-[11px] tracking-wider text-[#57534E] uppercase">
                  Email
                </dt>
                <dd className="mt-1 break-all text-[#1C1917]">
                  <a className="inline-flex items-center underline" href={`mailto:${profil?.email || "sdmuhammadiyah19kemlayan@yahoo.co.id"}`}>
                    {profil?.email || "sdmuhammadiyah19kemlayan@yahoo.co.id"}
                  </a>
                </dd>
              </div>
              <div className="pt-3.5">
                <dt className="font-mono text-[11px] tracking-wider text-[#57534E] uppercase">
                  Jam Layanan
                </dt>
                <dd className="mt-1 text-[#57534E]">{fallbackText(profil?.jam_layanan)}</dd>
              </div>
            </dl>
          </div>
        </aside>

        <div className="lg:col-span-7 lg:pl-10">
          <h2 className="mt-1.5 font-serif text-2xl font-bold text-[#1C1917]">Kirim Pesan</h2>

          {successMessage && (
            <div
              role="status"
              className="mt-5 flex items-start gap-3 rounded-sm border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900"
            >
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
              <span>{successMessage}</span>
            </div>
          )}

          {generalError && (
            <div
              role="alert"
              className="mt-5 rounded-sm border border-red-300 bg-red-50 p-4 text-sm text-red-800"
            >
              {generalError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            <div>
              <label htmlFor="kontak-nama" className="block text-sm font-semibold text-[#1C1917]">
                Nama Lengkap
              </label>
              <input
                id="kontak-nama"
                type="text"
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                required
                aria-invalid={Boolean(fieldErrors.nama)}
                aria-describedby={fieldErrors.nama ? "kontak-nama-error" : undefined}
                className="mt-1.5 min-h-11 w-full rounded-sm border border-stone-300 px-3.5 py-2.5 text-sm text-[#1C1917] placeholder:text-stone-400 focus:border-[#0B4F3A]"
                placeholder="Nama Anda"
              />
              {fieldErrors.nama && (
                <p id="kontak-nama-error" className="mt-1.5 text-xs font-medium text-red-700">
                  {fieldErrors.nama.join(" ")}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="kontak-email" className="block text-sm font-semibold text-[#1C1917]">
                Alamat Email
              </label>
              <input
                id="kontak-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                aria-invalid={Boolean(fieldErrors.email)}
                aria-describedby={fieldErrors.email ? "kontak-email-error" : undefined}
                className="mt-1.5 min-h-11 w-full rounded-sm border border-stone-300 px-3.5 py-2.5 text-sm text-[#1C1917] placeholder:text-stone-400 focus:border-[#0B4F3A]"
                placeholder="nama@contoh.com"
              />
              {fieldErrors.email && (
                <p id="kontak-email-error" className="mt-1.5 text-xs font-medium text-red-700">
                  {fieldErrors.email.join(" ")}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="kontak-subjek" className="block text-sm font-semibold text-[#1C1917]">
                Subjek
              </label>
              <input
                id="kontak-subjek"
                type="text"
                value={subjek}
                onChange={(e) => setSubjek(e.target.value)}
                required
                aria-invalid={Boolean(fieldErrors.subjek)}
                aria-describedby={fieldErrors.subjek ? "kontak-subjek-error" : undefined}
                className="mt-1.5 min-h-11 w-full rounded-sm border border-stone-300 px-3.5 py-2.5 text-sm text-[#1C1917] placeholder:text-stone-400 focus:border-[#0B4F3A]"
                placeholder="Minimal 5 karakter"
              />
              {fieldErrors.subjek && (
                <p id="kontak-subjek-error" className="mt-1.5 text-xs font-medium text-red-700">
                  {fieldErrors.subjek.join(" ")}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="kontak-pesan" className="block text-sm font-semibold text-[#1C1917]">
                Isi Pesan
              </label>
              <textarea
                id="kontak-pesan"
                rows={5}
                value={pesan}
                onChange={(e) => setPesan(e.target.value)}
                required
                aria-invalid={Boolean(fieldErrors.pesan)}
                aria-describedby={fieldErrors.pesan ? "kontak-pesan-error" : undefined}
                className="mt-1.5 w-full rounded-sm border border-stone-300 px-3.5 py-2.5 text-sm text-[#1C1917] placeholder:text-stone-400 focus:border-[#0B4F3A]"
                placeholder="Tulis pesan Anda (minimal 20 karakter)..."
              />
              {fieldErrors.pesan && (
                <p id="kontak-pesan-error" className="mt-1.5 text-xs font-medium text-red-700">
                  {fieldErrors.pesan.join(" ")}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-h-11 items-center gap-2 rounded-sm bg-[#0B4F3A] px-6 py-2.5 text-sm font-semibold text-[#FAF8F5] transition hover:bg-[#083D2D] disabled:opacity-60"
            >
              <Send className="h-4 w-4" />
              <span>{submitting ? "Mengirim..." : "Kirim Pesan"}</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
