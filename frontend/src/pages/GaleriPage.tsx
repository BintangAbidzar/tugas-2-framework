import { PageHeader } from "../components/PublicUI";
import { Gallery } from "../components/SchoolSections";
import { ResultBlock } from "../components/StateBlocks";
import { useDocumentMeta } from "../hooks/useDocumentMeta";
import { useResource } from "../hooks/useResource";
import type { Galeri } from "../types/api";

export function GaleriPage() {
  const gallery = useResource<Galeri[]>("/api/galeri/");
  useDocumentMeta(
    "Galeri sekolah",
    "Koleksi visual kegiatan belajar, ruang baca, dan kegiatan sekolah.",
  );
  return (
    <>
      <PageHeader
        section="Informasi · Galeri"
        title="Galeri sekolah"
        description="Buka gambar untuk melihat keterangan dan kreditnya."
      />
      <section className="wrap section-space">
        <ResultBlock result={gallery}>
          {(items) => <Gallery items={items} />}
        </ResultBlock>
      </section>
    </>
  );
}
