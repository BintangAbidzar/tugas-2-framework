import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  ChevronRight,
  GraduationCap,
  UsersRound,
  Shapes,
} from "lucide-react";
import { Link } from "react-router-dom";
import type { Berita, Layanan, Profil } from "../types/api";
import { formatTanggal } from "../lib/format";

export function PageHeader({
  section,
  title,
  description,
}: {
  section: string;
  title: string;
  description?: string;
}) {
  return (
    <header className="pub-page-head">
      <div className="wrap">
        <nav className="pub-crumbs" aria-label="Breadcrumb">
          <Link to="/">Beranda</Link>
          <ChevronRight size={14} />
          <span>{section}</span>
        </nav>
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
    </header>
  );
}
export function SectionHead({
  title,
  link,
  action,
}: {
  title: string;
  link?: string;
  action?: string;
}) {
  return (
    <div className="section-head">
      <h2>{title}</h2>
      {link && action && <TextLink to={link}>{action}</TextLink>}
    </div>
  );
}
export function TextLink({
  to,
  children,
}: {
  to: string;
  children: ReactNode;
}) {
  return (
    <Link className="pub-textlink" to={to}>
      {children}
      <ArrowRight size={17} />
    </Link>
  );
}
export function SourceLink({
  url,
  children = "Sumber informasi",
}: {
  url?: string;
  children?: ReactNode;
}) {
  return url ? (
    <a href={url} className="pub-source" target="_blank" rel="noreferrer">
      {children}
      <ArrowUpRight size={15} />
    </a>
  ) : null;
}
export function Artwork({
  src,
  alt,
  fallback = "learning",
  priority = false,
}: {
  src?: string | null;
  alt: string;
  fallback?: string;
  priority?: boolean;
}) {
  const [failed, setFailed] = useState<string | null>(null);
  return (
    <img
      src={src && src !== failed ? src : "/art/" + fallback + ".svg"}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : "auto"}
      decoding="async"
      onError={() => {
        if (src && src !== failed) setFailed(src);
      }}
    />
  );
}
function Counter({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [display, setDisplay] = useState(value);
  useEffect(() => {
    const node = ref.current;
    const number = Number(value);
    if (
      !node ||
      !/^\d+$/.test(value) ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    let frame = 0;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      const start = performance.now();
      const draw = (now: number) => {
        const progress = Math.min((now - start) / 620, 1);
        setDisplay(
          String(Math.round(number * (1 - Math.pow(1 - progress, 3)))),
        );
        if (progress < 1) frame = requestAnimationFrame(draw);
      };
      frame = requestAnimationFrame(draw);
    });
    observer.observe(node);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [value]);
  return (
    <span ref={ref} aria-label={value}>
      <span aria-hidden>{display}</span>
    </span>
  );
}
export function Stats({ profile }: { profile: Profil }) {
  const items = [
    {
      value: profile.nilai_angka_1,
      label: profile.label_angka_1,
      Icon: GraduationCap,
    },
    {
      value: profile.nilai_angka_2,
      label: profile.label_angka_2,
      Icon: UsersRound,
    },
    {
      value: profile.nilai_angka_3,
      label: profile.label_angka_3,
      Icon: Shapes,
    },
  ].filter((item) => item.label && item.value);
  return (
    <dl className="pub-stats">
      {items.map(({ label, value, Icon }) => (
        <div key={label}>
          <Icon size={26} strokeWidth={1.5} aria-hidden />
          <dt>{label}</dt>
          <dd>
            <Counter key={value} value={value} />
          </dd>
        </div>
      ))}
    </dl>
  );
}
export function ProgramCard({
  program,
  position,
}: {
  program: Layanan;
  position?: number;
}) {
  return (
    <Link
      to={"/layanan/" + program.slug}
      className={"program-tile" + (position ? " program-cover" : "")}
    >
      <div className="tile-art">
        <Artwork src={program.gambar} alt="" fallback="learning" />
      </div>
      <div className="tile-body">
        <span className="pub-overline">
          {position ? String(position).padStart(2, "0") : program.kategori}
        </span>
        <h3>{program.nama}</h3>
        <p>{program.ringkasan}</p>
        <span className="tile-arrow" aria-hidden>
          <ArrowUpRight size={20} />
        </span>
      </div>
    </Link>
  );
}
export function NewsCard({
  item,
  compact = false,
}: {
  item: Berita;
  compact?: boolean;
}) {
  return (
    <Link
      className={"news-tile" + (compact ? " compact-news" : "")}
      to={"/berita/" + item.slug}
    >
      <div className="news-art">
        <Artwork src={item.gambar_sampul} fallback="news" alt="" />
      </div>
      <div className="news-copy">
        <time dateTime={item.tanggal_terbit}>
          {formatTanggal(item.tanggal_terbit)}
        </time>
        <h3>{item.judul}</h3>
        {!compact && <p>{item.ringkasan}</p>}
        <span className="news-read">
          Baca berita <ArrowRight size={15} />
        </span>
      </div>
    </Link>
  );
}
