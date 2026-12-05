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
  metrik_1_label: string;
  metrik_1_nilai: string;
  metrik_2_label: string;
  metrik_2_nilai: string;
  metrik_3_label: string;
  metrik_3_nilai: string;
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
  status: 'draf' | 'terbit';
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

export interface PesanPayload {
  nama: string;
  email: string;
  subjek: string;
  pesan: string;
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
