import { useEffect } from "react";
import { useSchool } from "../context/useSchool";

export function useDocumentMeta(
  title: string,
  description: string,
  image?: string | null,
): void {
  const { profil } = useSchool();
  useEffect(() => {
    const fullTitle =
      profil?.nama_singkat && !title.includes(profil.nama_singkat)
        ? title + " | " + profil.nama_singkat
        : title;
    document.title = fullTitle;
    const update = (selector: string, content: string) => {
      const tag = document.querySelector<HTMLMetaElement>(selector);
      if (tag) tag.content = content;
    };
    update('meta[name="description"]', description);
    update('meta[property="og:title"]', fullTitle);
    update('meta[property="og:description"]', description);
    update(
      'meta[property="og:image"]',
      new URL(
        image || profil?.gambar_utama || "/art/campus.svg",
        location.origin,
      ).href,
    );
    update('meta[property="og:url"]', location.href);
  }, [title, description, image, profil]);
}
