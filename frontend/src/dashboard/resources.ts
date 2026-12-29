import {
  BookOpen,
  Building2,
  CalendarDays,
  Flag,
  Images,
  Link as LinkIcon,
  Mail,
  Newspaper,
  School,
  Users,
} from "lucide-react";
import type { ComponentType } from "react";

export type RecordData = { id: number } & Record<
  string,
  string | number | boolean | null
>;
export type Field = {
  key: string;
  label: string;
  type:
    | "text"
    | "textarea"
    | "select"
    | "date"
    | "datetime-local"
    | "number"
    | "url"
    | "email"
    | "file"
    | "checkbox";
  required?: boolean;
  choices?: string[];
};
const field = (
  key: string,
  label: string,
  type: Field["type"] = "text",
  required = false,
): Field => ({ key, label, type, required });
const choice = (key: string, label: string, choices: string[]): Field => ({
  key,
  label,
  type: "select",
  choices,
});
const name = field("nama", "Nama", "text", true);
const summary = field("ringkasan", "Ringkasan", "textarea", true);
const details = field("deskripsi", "Deskripsi", "textarea");
const order = field("urutan", "Urutan tampil", "number", true);
const source = field("sumber_url", "URL sumber", "url");
const credit = field("kredit_gambar", "Kredit gambar");
const image = field("gambar", "Gambar", "file");
const programTypes = [
  "Program Pendidikan",
  "Program Keislaman",
  "Pengembangan Karakter",
  "Ekstrakurikuler",
];
const programFields = [
  name,
  choice("kategori", "Kategori", programTypes),
  field("bidang", "Bidang"),
  summary,
  { ...details, required: true },
  order,
  image,
  credit,
  source,
];
const collection = [name, details, image, credit, source, order];
export type Section = {
  label: string;
  endpoint: string;
  title: string;
  detail: string;
  icon: ComponentType<{ size?: number }>;
  fields: Field[];
};
export const sections: Record<string, Section> = {
  profil: {
    label: "Profil sekolah",
    endpoint: "profil",
    title: "nama",
    detail: "npsn",
    icon: School,
    fields: [
      name,
      field("nama_singkat", "Nama singkat", "text", true),
      choice("jenis", "Jenis organisasi", [
        "AUM pendidikan",
        "PRM",
        "AUM kesehatan",
        "AUM sosial",
        "AUM ekonomi",
        "AUM lainnya",
      ]),
      field("organisasi_induk", "Organisasi induk", "text", true),
      field("npsn", "NPSN"),
      field("status_sekolah", "Status sekolah"),
      field("akreditasi", "Akreditasi"),
      field("nomor_sk_operasional", "SK izin operasional"),
      field("tanggal_izin_operasional", "Tanggal izin", "date"),
      field("tagline", "Tagline"),
      field("tentang", "Tentang sekolah", "textarea", true),
      field("sejarah", "Sejarah", "textarea"),
      field("visi", "Visi", "textarea"),
      field("misi", "Misi (satu per baris)", "textarea"),
      field("sambutan", "Sambutan", "textarea"),
      field("sumber_sambutan", "URL sambutan", "url"),
      field("alamat", "Alamat", "textarea", true),
      field("telepon", "Telepon"),
      field("email", "Email resmi", "email"),
      field("jam_layanan", "Jam layanan"),
      field("maps_url", "URL peta", "url"),
      field("spmb_url", "URL SPMB", "url"),
      ...[1, 2, 3].flatMap((n) => [
        field("label_angka_" + n, "Label statistik " + n),
        field("nilai_angka_" + n, "Nilai statistik " + n),
      ]),
      ...Object.entries({
        guru: "Guru",
        siswa: "Siswa",
        rombel: "Rombongan belajar",
        ruang_kelas: "Ruang kelas",
        laboratorium: "Laboratorium",
        perpustakaan: "Perpustakaan",
      }).map(([k, label]) =>
        field("jumlah_" + k, "Jumlah " + label.toLowerCase(), "number"),
      ),
      field("sumber_statistik", "Sumber statistik", "textarea"),
      field("gambar_utama", "Gambar utama", "file"),
      credit,
      source,
    ],
  },
  pengurus: {
    label: "Struktur organisasi",
    endpoint: "pengurus",
    title: "nama",
    detail: "jabatan",
    icon: Users,
    fields: [
      name,
      field("jabatan", "Jabatan", "text", true),
      field("periode", "Periode"),
      order,
      field("foto", "Foto", "file"),
      source,
    ],
  },
  layanan: {
    label: "Program",
    endpoint: "layanan",
    title: "nama",
    detail: "kategori",
    icon: BookOpen,
    fields: programFields,
  },
  ekstrakurikuler: {
    label: "Ekstrakurikuler",
    endpoint: "layanan",
    title: "nama",
    detail: "bidang",
    icon: Flag,
    fields: programFields,
  },
  berita: {
    label: "Berita",
    endpoint: "berita",
    title: "judul",
    detail: "status_terbit",
    icon: Newspaper,
    fields: [
      field("judul", "Judul berita", "text", true),
      summary,
      field("isi", "Isi berita", "textarea", true),
      field("tanggal_terbit", "Tanggal terbit (WIB)", "datetime-local", true),
      choice("status_terbit", "Status publikasi", ["draf", "terbit"]),
      field("gambar_sampul", "Gambar sampul", "file"),
      credit,
      source,
      field("kredit_sumber", "Kredit sumber"),
    ],
  },
  agenda: {
    label: "Agenda",
    endpoint: "agenda",
    title: "nama_kegiatan",
    detail: "tempat",
    icon: CalendarDays,
    fields: [
      field("nama_kegiatan", "Nama kegiatan", "text", true),
      field("waktu_mulai", "Mulai (WIB)", "datetime-local", true),
      field("tanpa_jam", "Jam belum dipublikasikan", "checkbox"),
      field("tempat", "Lokasi"),
      field("keterangan", "Keterangan", "textarea"),
      source,
    ],
  },
  galeri: {
    label: "Galeri",
    endpoint: "galeri",
    title: "nama",
    detail: "kredit_gambar",
    icon: Images,
    fields: collection,
  },
  fasilitas: {
    label: "Fasilitas",
    endpoint: "fasilitas",
    title: "nama",
    detail: "deskripsi",
    icon: Building2,
    fields: collection,
  },
  pesan: {
    label: "Pesan masuk",
    endpoint: "pesan",
    title: "subjek",
    detail: "nama",
    icon: Mail,
    fields: [],
  },
  tautan: {
    label: "Tautan terkait",
    endpoint: "tautan",
    title: "nama",
    detail: "url",
    icon: LinkIcon,
    fields: [
      name,
      field("url", "Alamat tautan", "url", true),
      choice("jenis", "Jenis", ["umum", "organisasi", "sosial", "spmb"]),
      order,
    ],
  },
};

export function jakartaInput(value?: string) {
  const date = value ? new Date(value) : new Date();
  return new Date(date.getTime() + 7 * 3600000).toISOString().slice(0, 16);
}
export function visibleRows(key: string, rows: RecordData[]) {
  if (key === "ekstrakurikuler")
    return rows.filter((row) => row.kategori === "Ekstrakurikuler");
  if (key === "layanan")
    return rows.filter((row) => row.kategori !== "Ekstrakurikuler");
  return rows;
}
