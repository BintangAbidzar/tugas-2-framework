export interface Profil {
  id: number;
  nama: string;
  nama_singkat: string;
  jenis: string;
  organisasi_induk: string;
  tagline: string;
  tentang: string;
  sejarah: string;
  visi: string;
  misi: string;
  alamat: string;
  telepon: string;
  email: string;
  jam_layanan: string;
  gambar_utama: string | null;
  label_angka_1: string;
  nilai_angka_1: string;
  label_angka_2: string;
  nilai_angka_2: string;
  label_angka_3: string;
  nilai_angka_3: string;
  jumlah_guru: number | null;
  jumlah_siswa: number | null;
  jumlah_rombel: number | null;
  jumlah_ruang_kelas: number | null;
  jumlah_laboratorium: number | null;
  jumlah_perpustakaan: number | null;
}

export interface Pengurus {
  id: number;
  nama: string;
  jabatan: string;
  periode: string;
  foto: string | null;
  urutan: number;
}

export interface Layanan {
  id: number;
  nama: string;
  slug: string;
  ringkasan: string;
  deskripsi: string;
  gambar: string | null;
  urutan: number;
}

export interface Berita {
  id: number;
  judul: string;
  slug: string;
  ringkasan: string;
  isi: string;
  gambar_sampul: string | null;
  tanggal_terbit: string;
  status_terbit: "draf" | "terbit";
}

export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface Agenda {
  id: number;
  nama_kegiatan: string;
  waktu_mulai: string;
  tempat: string;
  keterangan: string;
}

export interface TautanTerkait {
  id: number;
  nama: string;
  url: string;
  urutan: number;
}

export interface PesanMasuk {
  id: number;
  nama: string;
  email: string;
  subjek: string;
  pesan: string;
  waktu_kirim: string;
  sudah_dibaca: boolean;
}

export interface TokenResponse {
  access: string;
  refresh: string;
}

export type FieldErrors = Record<string, string[]>;
