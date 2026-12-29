import { TextLink } from "../components/PublicUI";
import { useDocumentMeta } from "../hooks/useDocumentMeta";

export function NotFoundPage({
  title = "Halaman tidak ditemukan",
}: {
  title?: string;
}) {
  useDocumentMeta(
    title,
    "Tautan yang Anda buka belum tersedia. Kembali ke beranda sekolah.",
  );
  return (
    <section className="wrap section-space program-detail">
      <div>
        <span className="pub-overline accent">404</span>
        <h1>{title}</h1>
        <p>Periksa kembali alamat halaman atau buka beranda sekolah.</p>
        <TextLink to="/">Kembali ke beranda</TextLink>
      </div>
      <figure className="feature-art">
        <img
          src="/art/faith.svg"
          alt="Ilustrasi buku terbuka dalam ruang belajar"
        />
      </figure>
    </section>
  );
}
