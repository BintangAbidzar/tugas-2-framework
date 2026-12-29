import { CalendarDays, List, MapPin } from "lucide-react";
import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { PageHeader, SourceLink } from "../components/PublicUI";
import { EmptyState, ResultBlock } from "../components/StateBlocks";
import { useResource } from "../hooks/useResource";
import { useDocumentMeta } from "../hooks/useDocumentMeta";
import { formatTanggal, formatTanggalWaktu } from "../lib/format";
import type { Agenda } from "../types/api";

function dayKey(item: Agenda) {
  return new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Jakarta" }).format(
    new Date(item.waktu_mulai),
  );
}
function AgendaList({ items }: { items: Agenda[] }) {
  return (
    <div className="events">
      {items.map((item) => (
        <article key={item.id}>
          <time dateTime={item.waktu_mulai}>
            {item.tanpa_jam
              ? formatTanggal(item.waktu_mulai)
              : formatTanggalWaktu(item.waktu_mulai) + " WIB"}
          </time>
          <div>
            <h3>{item.nama_kegiatan}</h3>
            {item.tempat && (
              <p>
                <MapPin size={15} /> {item.tempat}
              </p>
            )}
            <p>{item.keterangan}</p>
            <SourceLink url={item.sumber_url}>Sumber agenda</SourceLink>
          </div>
        </article>
      ))}
    </div>
  );
}
function Calendar({ items }: { items: Agenda[] }) {
  const months = [...new Set(items.map((item) => dayKey(item).slice(0, 7)))];
  const [month, setMonth] = useState(months[0]);
  const [day, setDay] = useState("");
  const [year, m] = month.split("-").map(Number);
  const count = new Date(year, m, 0).getDate();
  const start = new Date(year, m - 1, 1).getDay();
  const selected = items.filter((item) =>
    dayKey(item).startsWith(day || month),
  );
  return (
    <div className="calendar">
      <div>
        <select
          aria-label="Bulan kegiatan"
          value={month}
          onChange={(e) => {
            setMonth(e.target.value);
            setDay("");
          }}
        >
          {months.map((value) => (
            <option key={value} value={value}>
              {new Date(value + "-01T12:00:00").toLocaleDateString("id", {
                month: "long",
                year: "numeric",
              })}
            </option>
          ))}
        </select>
        <div className="dates">
          {["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"].map((d) => (
            <b key={d}>{d}</b>
          ))}
          {Array.from({ length: count }, (_, i) => {
            const date = month + "-" + String(i + 1).padStart(2, "0");
            return (
              <button
                disabled={!items.some((row) => dayKey(row) === date)}
                key={date}
                style={{ gridColumnStart: i === 0 ? start + 1 : undefined }}
                aria-pressed={day === date}
                onClick={() => setDay(day === date ? "" : date)}
              >
                {i + 1}
              </button>
            );
          })}
        </div>
      </div>
      <AgendaList items={selected} />
    </div>
  );
}
export function AgendaPage() {
  const [params, setParams] = useSearchParams();
  const past = params.get("waktu") === "selesai";
  const [calendar, setCalendar] = useState(false);
  const agenda = useResource<Agenda[]>(
    "/api/agenda/?waktu=" + (past ? "selesai" : "akan-datang"),
  );
  useDocumentMeta(
    "Agenda sekolah",
    "Jadwal kegiatan sekolah dan arsip agenda menurut waktu Indonesia barat.",
  );
  return (
    <>
      <PageHeader
        section="Informasi · Agenda"
        title="Agenda sekolah"
        description="Jadwal mengikuti Waktu Indonesia Barat (WIB)."
      />
      <section className="wrap section-space">
        <div className="listing-tools">
          <div className="pub-filters">
            <button aria-pressed={!past} onClick={() => setParams({})}>
              Akan datang
            </button>
            <button
              aria-pressed={past}
              onClick={() => setParams({ waktu: "selesai" })}
            >
              Sudah terlaksana
            </button>
          </div>
          <div className="pub-filters">
            <button aria-pressed={!calendar} onClick={() => setCalendar(false)}>
              <List size={16} /> Daftar
            </button>
            <button aria-pressed={calendar} onClick={() => setCalendar(true)}>
              <CalendarDays size={16} /> Kalender
            </button>
          </div>
        </div>
        <ResultBlock result={agenda}>
          {(items) =>
            items.length ? (
              calendar ? (
                <Calendar items={items} />
              ) : (
                <AgendaList items={items} />
              )
            ) : (
              <EmptyState
                title={
                  past
                    ? "Arsip agenda belum tersedia."
                    : "Belum ada agenda mendatang yang dipublikasikan."
                }
              />
            )
          }
        </ResultBlock>
      </section>
    </>
  );
}
