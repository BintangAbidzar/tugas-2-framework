import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Compass,
  FlaskConical,
  HeartPulse,
  Landmark,
  Mountain,
  Newspaper,
  Palette,
  Search,
  Trophy,
  X,
  ZoomIn,
} from "lucide-react";
import { Link } from "react-router-dom";
import type { Galeri, Layanan, Pengurus } from "../types/api";
import { Artwork, SourceLink } from "./PublicUI";
import { EmptyState } from "./StateBlocks";

export function Avatar({ person }: { person: Pengurus }) {
  const initials = person.nama
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join("");
  return person.foto ? (
    <img
      className="staff-avatar"
      src={person.foto}
      alt={person.nama}
      loading="lazy"
    />
  ) : (
    <span className="staff-avatar avatar-initials" aria-hidden>
      {initials}
    </span>
  );
}
export function StaffDirectory({ staff }: { staff: Pengurus[] }) {
  const head = staff.find((member) => /^kepala sekolah/i.test(member.jabatan));
  const deputies = staff.filter((member) =>
    /^wakil|^waka/i.test(member.jabatan),
  );
  const personnel = staff.filter(
    (member) => member !== head && !deputies.includes(member),
  );
  const group = (title: string, people: Pengurus[]) =>
    people.length > 0 && (
      <div className="staff-group">
        <h3>{title}</h3>
        <div className="staff-grid">
          {people.map((person) => (
            <article key={person.id}>
              <Avatar person={person} />
              <div>
                <h4>{person.nama}</h4>
                <p>{person.jabatan}</p>
                <small>{person.periode}</small>
              </div>
            </article>
          ))}
        </div>
      </div>
    );
  if (!staff.length)
    return <EmptyState title="Susunan pengurus belum dipublikasikan." />;
  return (
    <div className="staff-directory">
      {head && (
        <article className="featured-staff">
          <Avatar person={head} />
          <div>
            <span className="pub-overline">{head.jabatan}</span>
            <h3>{head.nama}</h3>
            <p>Tahun pelajaran {head.periode}</p>
            <SourceLink url={head.sumber_url}>
              Sumber struktur organisasi
            </SourceLink>
          </div>
        </article>
      )}
      {group("Wakil kepala sekolah", deputies)}
      {group("Tenaga kependidikan", personnel)}
    </div>
  );
}
const activityIcons = [
  [/hizbul|kepanduan/i, Compass],
  [/karya ilmiah/i, FlaskConical],
  [/jurnal/i, Newspaper],
  [/merah|kesehatan/i, HeartPulse],
  [/panjat|panah/i, Mountain],
  [/saman|seni/i, Palette],
  [/akadem/i, BookOpen],
  [/voli|futsal|tapak/i, Trophy],
] as const;
export function Activities({ items }: { items: Layanan[] }) {
  const [filter, setFilter] = useState("");
  const categories = [
    ...new Set(items.map((item) => item.bidang).filter(Boolean)),
  ];
  const visible = items.filter((item) => !filter || item.bidang === filter);
  if (!items.length)
    return <EmptyState title="Daftar ekstrakurikuler belum dipublikasikan." />;
  return (
    <>
      <div className="pub-filters" aria-label="Pilih bidang ekstrakurikuler">
        {["", ...categories].map((category) => (
          <button
            type="button"
            key={category}
            aria-pressed={filter === category}
            onClick={() => setFilter(category)}
          >
            {category || "Semua bidang"}
          </button>
        ))}
      </div>
      <div className="activities" key={filter}>
        {visible.map((item) => {
          const Icon =
            activityIcons.find(([pattern]) => pattern.test(item.nama))?.[1] ||
            Landmark;
          return (
            <Link key={item.id} to={"/layanan/" + item.slug}>
              <Icon size={22} />
              <span>
                <strong>{item.nama}</strong>
                <small>{item.bidang || item.kategori}</small>
              </span>
              <ArrowUpRight size={15} />
            </Link>
          );
        })}
      </div>
    </>
  );
}
export function Gallery({ items }: { items: Galeri[] }) {
  const [selected, setSelected] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const active = selected !== null ? items[selected] : null;
  const isOpen = !!active;
  useEffect(() => {
    if (!isOpen) return;
    dialog.current?.showModal();
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [isOpen]);
  const close = () => {
    dialog.current?.close();
    setSelected(null);
  };
  const move = (dir: number) =>
    setSelected((value) => ((value ?? 0) + dir + items.length) % items.length);
  if (!items.length)
    return <EmptyState title="Galeri belum memiliki koleksi." />;
  return (
    <>
      <div className="gallery-grid">
        {items.map((item, index) => (
          <button
            className="gallery-item"
            key={item.id}
            onClick={() => setSelected(index)}
            aria-label={"Perbesar " + item.nama}
          >
            <Artwork src={item.gambar} alt={item.nama} fallback="campus" />
            <span>
              <strong>{item.nama}</strong>
              <ZoomIn size={18} />
            </span>
          </button>
        ))}
      </div>
      <dialog
        className="gallery-dialog"
        ref={dialog}
        onClose={() => setSelected(null)}
        onCancel={close}
        aria-label="Pratinjau galeri"
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") move(-1);
          if (e.key === "ArrowRight") move(1);
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) close();
        }}
      >
        {active && (
          <div className="lightbox">
            <div className="lightbox-head">
              <span>
                {(selected ?? 0) + 1} / {items.length}
              </span>
              <button aria-label="Tutup galeri" autoFocus onClick={close}>
                <X />
              </button>
            </div>
            <Artwork
              key={active.id}
              src={active.gambar}
              alt={active.nama}
              fallback="campus"
            />
            <div className="lightbox-foot">
              <div>
                <h3>{active.nama}</h3>
                <p>{active.deskripsi}</p>
                <small>{active.kredit_gambar}</small>
              </div>
              {items.length > 1 && (
                <div className="lightbox-arrows">
                  <button
                    aria-label="Gambar sebelumnya"
                    onClick={() => move(-1)}
                  >
                    <ChevronLeft />
                  </button>
                  <button
                    aria-label="Gambar berikutnya"
                    onClick={() => move(1)}
                  >
                    <ChevronRight />
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
export function SearchBox({
  value,
  onChange,
  label,
  onSearch,
}: {
  value: string;
  onChange: (input: string) => void;
  label: string;
  onSearch?: () => void;
}) {
  return (
    <form
      className="pub-search"
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        onSearch?.();
      }}
    >
      <Search aria-hidden size={18} />
      <input
        aria-label={label}
        placeholder={label + "…"}
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      {onSearch && (
        <button aria-label="Jalankan pencarian">
          <ArrowRight size={17} />
        </button>
      )}
    </form>
  );
}
