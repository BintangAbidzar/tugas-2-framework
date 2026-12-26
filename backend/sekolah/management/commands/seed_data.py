from django.core.management.base import BaseCommand

from sekolah.models import Pengurus, Profil, TautanTerkait


class Command(BaseCommand):
    help = "Mengisi data awal riil SD Muhammadiyah 19 Kemlayan secara idempoten."

    def handle(self, *args, **options):
        profil_defaults = {
            "nama": "SD Muhammadiyah 19 Kemlayan",
            "nama_singkat": "SD Muh 19 Kemlayan",
            "jenis": "AUM pendidikan",
            "organisasi_induk": "Majelis Dikdasmen Pimpinan Daerah Muhammadiyah (PDM) Kota Surakarta",
            "tagline": "Amal Usaha Muhammadiyah Bidang Pendidikan Dasar di Kota Surakarta",
            "tentang": (
                "SD Muhammadiyah 19 Kemlayan (NPSN 20328179) adalah satuan pendidikan dasar "
                "berstatus Amal Usaha Muhammadiyah (AUM pendidikan) di bawah naungan Majelis Dikdasmen "
                "Pimpinan Daerah Muhammadiyah (PDM) Kota Surakarta. Sekolah ini beralamat di Jalan Bedoyo "
                "Nomor 12, Kelurahan Kemlayan, Kecamatan Serengan, Kota Surakarta, Jawa Tengah, dan "
                "terakreditasi A berdasarkan SK 1347/BAN-SM/SK/2021."
            ),
            "sejarah": (
                "SD Muhammadiyah 19 Kemlayan berdiri pada 1 Januari 1970 berdasarkan SK Pendirian "
                "E-4/452/1983. Izin operasional ditetapkan pada 18 September 2006 melalui SK "
                "425.1/5804/TK-SD/2006, dan memperoleh peringkat Akreditasi A berdasarkan SK "
                "1347/BAN-SM/SK/2021 tanggal 8 Desember 2021."
            ),
            "visi": (
                "Mewujudkan sekolah yang kuat dalam Iptek dan Imtak unggul dalam prestasi "
                "dan berwawasan global dan peduli lingkungan serta mewujudkan insan yang "
                "cerdas berakhlak mulia dan mandiri."
            ),
            "misi": (
                "Mengembangkan kegiatan pembelajaran dan bimbingan yang efektif, mampu mengembangkan potensi siswa secara optimal dalam ilmu pengetahuan dan teknologi.\n"
                "Mengembangkan pendidikan yang unggul dengan meningkatkan kualitas pendidik dan tenaga kependidikan yang professional.\n"
                "Mewujudkan lulusan yang berkualitas kompetitif, berwawasan global serta peduli lingkungan."
            ),
            "alamat": "Jalan Bedoyo Nomor 12, Kel. Kemlayan, Kec. Serengan, Kota Surakarta, Jawa Tengah",
            "telepon": "0271638969",
            "email": "sdmuhammadiyah19kemlayan@yahoo.co.id",
            "jam_layanan": "",
            "label_angka_1": "Akreditasi",
            "nilai_angka_1": "A",
            "label_angka_2": "NPSN",
            "nilai_angka_2": "20328179",
            "label_angka_3": "Tahun Berdiri",
            "nilai_angka_3": "1970",
            "jumlah_guru": 10,
            "jumlah_siswa": 134,
            "jumlah_rombel": 7,
            "jumlah_ruang_kelas": 7,
            "jumlah_laboratorium": 1,
            "jumlah_perpustakaan": 1,
        }

        profil = Profil.objects.first()
        if profil is None:
            Profil.objects.create(**profil_defaults)
        else:
            for field, value in profil_defaults.items():
                setattr(profil, field, value)
            profil.save()

        pengurus_data = [
            {
                "nama": "Achsani",
                "jabatan": "Kepala Sekolah",
                "periode": "Belum tersedia",
                "urutan": 1,
            },
            {
                "nama": "Rachmat Hidayat, S.Pd.",
                "jabatan": "Operator Sekolah",
                "periode": "Belum tersedia",
                "urutan": 2,
            },
        ]
        for item in pengurus_data:
            Pengurus.objects.update_or_create(
                nama=item["nama"],
                defaults={
                    "jabatan": item["jabatan"],
                    "periode": item["periode"],
                    "urutan": item["urutan"],
                },
            )

        tautan_data = [
            {
                "nama": "Pimpinan Pusat Muhammadiyah",
                "url": "https://muhammadiyah.or.id",
                "urutan": 1,
            },
            {
                "nama": "PDM Kota Surakarta",
                "url": "https://pdmsurakarta.or.id",
                "urutan": 2,
            },
            {
                "nama": "Data Pokok Pendidikan Kemendikdasmen",
                "url": "https://dapo.kemendikdasmen.go.id",
                "urutan": 3,
            },
        ]
        for item in tautan_data:
            TautanTerkait.objects.update_or_create(
                url=item["url"],
                defaults={
                    "nama": item["nama"],
                    "urutan": item["urutan"],
                },
            )

        self.stdout.write(self.style.SUCCESS("Seed data SD Muhammadiyah 19 Kemlayan selesai."))
