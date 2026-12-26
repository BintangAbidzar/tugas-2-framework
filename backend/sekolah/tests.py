import shutil
import tempfile
from datetime import timedelta
from io import BytesIO

from django.contrib.auth import get_user_model
from django.core.cache import cache
from django.core.exceptions import ValidationError
from django.core.files.uploadedfile import SimpleUploadedFile
from django.core.management import call_command
from django.test import override_settings
from django.utils import timezone
from PIL import Image
from rest_framework import status
from rest_framework.test import APITestCase

from .models import Agenda, Berita, Layanan, Pengurus, PesanMasuk, Profil, TautanTerkait

User = get_user_model()
TEMP_MEDIA = tempfile.mkdtemp()


def make_test_image(name: str = "sampul.png") -> SimpleUploadedFile:
    buf = BytesIO()
    img = Image.new("RGB", (64, 64), color=(11, 79, 58))
    img.save(buf, format="PNG")
    buf.seek(0)
    return SimpleUploadedFile(name, buf.read(), content_type="image/png")


@override_settings(MEDIA_ROOT=TEMP_MEDIA)
class SekolahAPITests(APITestCase):
    @classmethod
    def tearDownClass(cls):
        super().tearDownClass()
        shutil.rmtree(TEMP_MEDIA, ignore_errors=True)

    def setUp(self):
        cache.clear()
        call_command("seed_data")
        self.now = timezone.now()

        self.staff_user = User.objects.create_user(
            username="pengurus",
            password="PasswordKuat123!",
            is_staff=True,
        )
        self.regular_user = User.objects.create_user(
            username="pengguna",
            password="PasswordKuat123!",
            is_staff=False,
        )

        self.layanan = Layanan.objects.create(
            nama="Penerimaan Murid Baru",
            ringkasan="Informasi pendaftaran peserta didik baru SD Muhammadiyah 19 Kemlayan.",
            deskripsi="Deskripsi layanan pendaftaran resmi sesuai ketentuan sekolah.",
            urutan=1,
        )

        self.berita_terbit = Berita.objects.create(
            judul="Informasi Akreditasi Sekolah Tahun 2021",
            ringkasan="SD Muhammadiyah 19 Kemlayan meraih peringkat Akreditasi A.",
            isi="Berdasarkan SK 1347/BAN-SM/SK/2021 tanggal 8 Desember 2021, sekolah memperoleh Akreditasi A.",
            tanggal_terbit=self.now - timedelta(days=1),
            status_terbit="terbit",
        )
        self.berita_draf = Berita.objects.create(
            judul="Catatan Draf Internal",
            ringkasan="Ringkasan draf yang belum boleh tayang di publik.",
            isi="Isi berita draf ini hanya terlihat oleh pengurus di dashboard kelola.",
            tanggal_terbit=self.now - timedelta(days=1),
            status_terbit="draf",
        )
        self.berita_masa_depan = Berita.objects.create(
            judul="Pengumuman Terjadwal Masa Depan",
            ringkasan="Ringkasan berita terjadwal untuk waktu mendatang.",
            isi="Isi berita ini dijadwalkan terbit di masa depan sehingga belum muncul.",
            tanggal_terbit=self.now + timedelta(days=3),
            status_terbit="terbit",
        )

        self.agenda_datang_2 = Agenda.objects.create(
            nama_kegiatan="Rapat Awal Tahun Ajaran",
            waktu_mulai=self.now + timedelta(days=10),
            tempat="Aula Sekolah",
            keterangan="Agenda kedua yang akan datang.",
        )
        self.agenda_datang_1 = Agenda.objects.create(
            nama_kegiatan="Koordinasi Administrasi Dapodik",
            waktu_mulai=self.now + timedelta(days=2),
            tempat="Ruang Tata Usaha",
            keterangan="Agenda terdekat yang akan datang.",
        )
        self.agenda_selesai_lama = Agenda.objects.create(
            nama_kegiatan="Penetapan Akreditasi BAN-SM",
            waktu_mulai=self.now - timedelta(days=30),
            tempat="Kota Surakarta",
            keterangan="Agenda terdahulu.",
        )
        self.agenda_selesai_baru = Agenda.objects.create(
            nama_kegiatan="Rapat Koordinasi Semester",
            waktu_mulai=self.now - timedelta(days=5),
            tempat="Ruang Guru",
            keterangan="Agenda selesai paling baru.",
        )

    def test_public_endpoints_return_200(self):
        profil_res = self.client.get("/api/profil/")
        self.assertEqual(profil_res.status_code, status.HTTP_200_OK)
        self.assertIsInstance(profil_res.data, dict)
        self.assertEqual(profil_res.data["nama"], "SD Muhammadiyah 19 Kemlayan")
        self.assertEqual(profil_res.data["nilai_angka_2"], "20328179")

        for url in [
            "/api/pengurus/",
            "/api/layanan/",
            f"/api/layanan/{self.layanan.slug}/",
            "/api/berita/",
            "/api/agenda/",
            "/api/tautan/",
            "/api/schema/",
            "/api/docs/",
        ]:
            res = self.client.get(url)
            self.assertEqual(res.status_code, status.HTTP_200_OK, msg=f"Gagal di {url}")

    def test_profil_singleton_and_delete_protection(self):
        with self.assertRaises(ValidationError):
            Profil.objects.create(
                nama="Duplikat",
                nama_singkat="Duplikat",
                jenis="AUM pendidikan",
                organisasi_induk="PDM",
                tentang="T",
                sejarah="S",
                visi="V",
                misi="M",
                alamat="A",
                telepon="0271",
                email="a@example.com",
                label_angka_1="L1",
                nilai_angka_1="N1",
                label_angka_2="L2",
                nilai_angka_2="N2",
                label_angka_3="L3",
                nilai_angka_3="N3",
            )
        profil = Profil.objects.first()
        with self.assertRaises(ValidationError):
            profil.delete()

    def test_berita_draf_dan_masa_depan_tersembunyi_dan_detail_404(self):
        list_res = self.client.get("/api/berita/")
        self.assertEqual(list_res.status_code, status.HTTP_200_OK)
        slugs = [item["slug"] for item in list_res.data["results"]]
        self.assertIn(self.berita_terbit.slug, slugs)
        self.assertNotIn(self.berita_draf.slug, slugs)
        self.assertNotIn(self.berita_masa_depan.slug, slugs)

        self.assertEqual(
            self.client.get(f"/api/berita/{self.berita_terbit.slug}/").status_code,
            status.HTTP_200_OK,
        )
        self.assertEqual(
            self.client.get(f"/api/berita/{self.berita_draf.slug}/").status_code,
            status.HTTP_404_NOT_FOUND,
        )
        self.assertEqual(
            self.client.get(f"/api/berita/{self.berita_masa_depan.slug}/").status_code,
            status.HTTP_404_NOT_FOUND,
        )

    def test_berita_pagination_6_per_page_dan_search(self):
        for i in range(6):
            Berita.objects.create(
                judul=f"Berita Tambahan {i}",
                ringkasan="Ringkasan tambahan untuk uji paginasi.",
                isi="Isi berita tambahan yang valid dan sudah terbit.",
                tanggal_terbit=self.now - timedelta(hours=i + 2),
                status_terbit="terbit",
            )

        page1 = self.client.get("/api/berita/")
        self.assertEqual(page1.status_code, status.HTTP_200_OK)
        self.assertEqual(page1.data["count"], 7)
        self.assertEqual(len(page1.data["results"]), 6)

        page2 = self.client.get("/api/berita/?page=2")
        self.assertEqual(page2.status_code, status.HTTP_200_OK)
        self.assertEqual(len(page2.data["results"]), 1)

        search_res = self.client.get("/api/berita/?search=BAN-SM")
        self.assertEqual(search_res.status_code, status.HTTP_200_OK)
        self.assertEqual(search_res.data["count"], 1)
        self.assertEqual(search_res.data["results"][0]["slug"], self.berita_terbit.slug)

    def test_layanan_duplicate_slug_suffix(self):
        dup = Layanan.objects.create(
            nama="Penerimaan Murid Baru",
            ringkasan="Layanan kedua dengan nama sama.",
            deskripsi="Deskripsi layanan kedua.",
            urutan=2,
        )
        self.assertEqual(dup.slug, "penerimaan-murid-baru-2")

    def test_agenda_filter_akan_datang_dan_selesai(self):
        datang = self.client.get("/api/agenda/?waktu=akan-datang")
        self.assertEqual(datang.status_code, status.HTTP_200_OK)
        self.assertEqual(
            [a["id"] for a in datang.data],
            [self.agenda_datang_1.id, self.agenda_datang_2.id],
        )

        selesai = self.client.get("/api/agenda/?waktu=selesai")
        self.assertEqual(selesai.status_code, status.HTTP_200_OK)
        self.assertEqual(
            [a["id"] for a in selesai.data],
            [self.agenda_selesai_baru.id, self.agenda_selesai_lama.id],
        )

    def test_pesan_post_valid_201_dan_invalid_400(self):
        valid_res = self.client.post(
            "/api/pesan/",
            {
                "nama": "Budi Santoso",
                "email": "budi@example.com",
                "subjek": "Informasi Pendaftaran",
                "pesan": "Mohon informasi jadwal pendaftaran peserta didik baru tahun ajaran mendatang.",
            },
            format="json",
        )
        self.assertEqual(valid_res.status_code, status.HTTP_201_CREATED)
        self.assertEqual(PesanMasuk.objects.count(), 1)

        invalid_res = self.client.post(
            "/api/pesan/",
            {
                "nama": "A",
                "email": "bukan-email",
                "subjek": "Hai",
                "pesan": "Terlalu pendek",
            },
            format="json",
        )
        self.assertEqual(invalid_res.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("nama", invalid_res.data)
        self.assertIn("email", invalid_res.data)
        self.assertIn("subjek", invalid_res.data)
        self.assertIn("pesan", invalid_res.data)

    def test_kelola_berita_permissions_dan_upload_gambar_absolut(self):
        payload = {
            "judul": "Berita Baru Dari Pengurus",
            "ringkasan": "Ringkasan berita resmi dari dashboard pengurus.",
            "isi": "Isi lengkap berita resmi sekolah minimal dua puluh karakter.",
            "status_terbit": "terbit",
        }
        unauth_res = self.client.post("/api/kelola/berita/", payload, format="json")
        self.assertEqual(unauth_res.status_code, status.HTTP_401_UNAUTHORIZED)

        self.client.force_authenticate(user=self.regular_user)
        forbidden_res = self.client.post("/api/kelola/berita/", payload, format="json")
        self.assertEqual(forbidden_res.status_code, status.HTTP_403_FORBIDDEN)

        self.client.force_authenticate(user=self.staff_user)
        multipart_payload = {
            **payload,
            "gambar_sampul": make_test_image(),
        }
        created = self.client.post("/api/kelola/berita/", multipart_payload, format="multipart")
        self.assertEqual(created.status_code, status.HTTP_201_CREATED)

        self.client.force_authenticate(user=None)
        detail = self.client.get(f"/api/berita/{created.data['slug']}/")
        self.assertEqual(detail.status_code, status.HTTP_200_OK)
        self.assertTrue(detail.data["gambar_sampul"].startswith("http://testserver/media/"))

    def test_kelola_pesan_tandai_dibaca_dan_tolak_post_put(self):
        pesan = PesanMasuk.objects.create(
            nama="Siti Aminah",
            email="siti@example.com",
            subjek="Pertanyaan Jam Operasional",
            pesan="Apakah kantor tata usaha buka pada hari Sabtu untuk pengambilan berkas?",
        )

        self.assertEqual(self.client.get("/api/kelola/pesan/").status_code, status.HTTP_401_UNAUTHORIZED)

        self.client.force_authenticate(user=self.staff_user)
        post_res = self.client.post(
            "/api/kelola/pesan/",
            {"nama": "X", "email": "x@x.com", "subjek": "Subjek", "pesan": "Isi pesan panjang sekali"},
            format="json",
        )
        self.assertEqual(post_res.status_code, status.HTTP_405_METHOD_NOT_ALLOWED)

        put_res = self.client.put(
            f"/api/kelola/pesan/{pesan.id}/",
            {"sudah_dibaca": True},
            format="json",
        )
        self.assertEqual(put_res.status_code, status.HTTP_405_METHOD_NOT_ALLOWED)

        patch_res = self.client.patch(
            f"/api/kelola/pesan/{pesan.id}/tandai-dibaca/",
            {},
            format="json",
        )
        self.assertEqual(patch_res.status_code, status.HTTP_200_OK)
        self.assertTrue(patch_res.data["sudah_dibaca"])

    def test_seed_data_idempotent(self):
        call_command("seed_data")
        self.assertEqual(Profil.objects.count(), 1)
        self.assertEqual(Pengurus.objects.count(), 2)
        self.assertEqual(TautanTerkait.objects.count(), 3)
