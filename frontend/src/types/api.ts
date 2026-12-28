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
  npsn: string;
  status_sekolah: string;
  akreditasi: string;
  nomor_sk_operasional: string;
  tanggal_izin_operasional: string | null;
  sumber_url: string;
  sumber_statistik: string;
  sambutan: string;
  sumber_sambutan: string;
  maps_url: string;
  spmb_url: string;
  kredit_gambar: string;
}
export interface Pengurus {
  id: number;
  nama: string;
  jabatan: string;
  periode: string;
  foto: string | null;
  urutan: number;
  sumber_url: string;
}
export interface Layanan {
  id: number;
  nama: string;
  slug: string;
  ringkasan: string;
  deskripsi: string;
  gambar: string | null;
  urutan: number;
  kategori: string;
  bidang: string;
  sumber_url: string;
  kredit_gambar: string;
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
  sumber_url?: string;
  kredit_sumber?: string;
  kredit_gambar?: string;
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
  sumber_url: string;
  tanpa_jam: boolean;
}
export interface TautanTerkait {
  id: number;
  nama: string;
  url: string;
  urutan: number;
  jenis: string;
}
export interface Fasilitas {
  id: number;
  nama: string;
  deskripsi: string;
  urutan: number;
  gambar: string | null;
  kredit_gambar: string;
  sumber_url: string;
}
export type Galeri = Fasilitas;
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
