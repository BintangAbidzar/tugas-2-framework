import { CheckCircle2, Send } from "lucide-react";
import { useState, type FormEvent } from "react";
import { useSchool } from "../context/useSchool";
import { useDocumentMeta } from "../hooks/useDocumentMeta";
import { ApiError, apiFetch } from "../lib/api";
import { PageHeader, SourceLink } from "../components/PublicUI";
import { LoadingState, ErrorState } from "../components/StateBlocks";
import type { FieldErrors, PesanMasuk } from "../types/api";

export function KontakPage() {
  const { profil, loading, error, reload } = useSchool();
  const [nama, setNama] = useState("");
  const [email, setEmail] = useState("");
  const [subjek, setSubjek] = useState("");
  const [pesan, setPesan] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useDocumentMeta(
    "Kontak sekolah",
    "Alamat resmi, nomor telepon, email, jam layanan, dan formulir pesan sekolah.",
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
      setSuccessMessage(
        "Pesan Anda telah berhasil dikirim. Terima kasih telah menghubungi kami.",
      );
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

  const controls = [
    { key: "nama", label: "Nama", value: nama, set: setNama, min: 2 },
    { key: "email", label: "Email", value: email, set: setEmail, min: 3 },
    { key: "subjek", label: "Subjek", value: subjek, set: setSubjek, min: 5 },
    { key: "pesan", label: "Pesan", value: pesan, set: setPesan, min: 20 },
  ];
  return (
    <>
      <PageHeader
        section="Kontak"
        title="Hubungi sekolah"
        description={profil?.nama}
      />
      <div className="wrap section-space contact-layout">
        <aside>
          {loading ? (
            <LoadingState />
          ) : error || !profil ? (
            <ErrorState
              message="Kontak sekolah belum tersedia."
              onRetry={reload}
            />
          ) : (
            <>
              <h2>Sekretariat</h2>
              <p>{profil.alamat}</p>
              <SourceLink url={profil.maps_url}>Buka Google Maps</SourceLink>
              <dl className="facts-list">
                <div>
                  <dt>Telepon</dt>
                  <dd>
                    {profil.telepon ? (
                      <a href={"tel:" + profil.telepon.replace(/[^+0-9]/g, "")}>
                        {profil.telepon}
                      </a>
                    ) : (
                      "Belum tersedia"
                    )}
                  </dd>
                </div>
                <div>
                  <dt>Email</dt>
                  <dd>
                    {profil.email ? (
                      <a href={"mailto:" + profil.email}>{profil.email}</a>
                    ) : (
                      "Belum tersedia"
                    )}
                  </dd>
                </div>
                <div>
                  <dt>Jam layanan</dt>
                  <dd>{profil.jam_layanan || "Belum dipublikasikan"}</dd>
                </div>
              </dl>
              <img
                src="/art/campus.svg"
                alt="Ilustrasi lingkungan sekolah"
                loading="lazy"
              />
            </>
          )}
        </aside>
        <form onSubmit={handleSubmit} className="contact-form">
          <h2>Kirim pesan</h2>
          {controls.map((c) => {
            const props = {
              id: c.key,
              name: c.key,
              value: c.value,
              required: true,
              minLength: c.min,
              "aria-invalid": Boolean(fieldErrors[c.key]),
              "aria-describedby": c.key + "-help",
              onChange: (
                e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
              ) => c.set(e.target.value),
            };
            return (
              <div key={c.key}>
                <label htmlFor={c.key}>{c.label}</label>
                {c.key === "pesan" ? (
                  <textarea rows={6} {...props} />
                ) : (
                  <input
                    type={c.key === "email" ? "email" : "text"}
                    {...props}
                  />
                )}
                <small
                  id={c.key + "-help"}
                  role={fieldErrors[c.key] ? "alert" : undefined}
                >
                  {fieldErrors[c.key]?.join(" ") ||
                    (c.key === "pesan" ? "Minimal 20 karakter." : "")}
                </small>
              </div>
            );
          })}
          {generalError && <p role="alert">{generalError}</p>}
          {successMessage && (
            <p role="status">
              <CheckCircle2 size={18} /> {successMessage}
            </p>
          )}
          <button disabled={submitting} className="pub-btn primary">
            {submitting ? "Mengirim…" : "Kirim pesan"}
            <Send size={16} />
          </button>
        </form>
      </div>
    </>
  );
}
