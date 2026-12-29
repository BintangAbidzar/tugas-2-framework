import shutil
import tempfile
import secrets
from io import StringIO
from django.core.management.base import CommandError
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

from .models import Agenda, Berita, Fasilitas, Galeri, Layanan, Pengurus, PesanMasuk, Profil, TautanTerkait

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

    @classmethod
    def setUpTestData(cls):
        cls.password = secrets.token_urlsafe(24)
        cls.staff_user = User.objects.create_user(username="pengurus", password=cls.password, is_staff=True)
        cls.regular_user = User.objects.create_user(username="pengguna", password=cls.password)
        Profil.objects.create(
            nama="Sekolah uji", nama_singkat="Uji", npsn="69978623",
            organisasi_induk="PDM", tentang="Profil pada lingkungan pengujian.", alamat="Alamat uji",
        )

    def setUp(self):
        cache.clear()
        self.now = timezone.now()

        self.layanan = Layanan.objects.create(
            nama="Penerimaan Murid Baru",
            ringkasan="Informasi pendaftaran peserta didik baru pada pengujian.",
            deskripsi="Deskripsi layanan pendaftaran resmi sesuai ketentuan sekolah.",
            urutan=1,
        )

        self.berita_terbit = Berita.objects.create(
            judul="Informasi Akreditasi Sekolah Tahun 2021",
            ringkasan="Ringkasan publikasi untuk pengujian pencarian.",
            isi="Istilah pencarian BAN-SM muncul di dalam isi berita pengujian.",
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
            tempat="Lokasi pengujian",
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
        self.assertEqual(profil_res.data["nama"], "Sekolah uji")
        self.assertEqual(profil_res.data["npsn"], "69978623")

        for url in [
            "/api/pengurus/",
            "/api/layanan/",
            f"/api/layanan/{self.layanan.slug}/",
            "/api/berita/",
            "/api/agenda/",
            "/api/tautan/",
            "/api/fasilitas/",
            "/api/galeri/",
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
        root_res = self.client.get("/")
        self.assertEqual(root_res.status_code, status.HTTP_200_OK)
        self.assertEqual(root_res.json().get("status"), "ok")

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


    def test_jwt_credentials_refresh_and_staff_identity(self):
        pair = self.client.post(
            "/api/auth/token/", {"username": self.staff_user.username, "password": self.password}, format="json"
        )
        self.assertEqual(pair.status_code, 200)
        refresh = self.client.post("/api/auth/token/refresh/", {"refresh": pair.data["refresh"]}, format="json")
        self.assertEqual(refresh.status_code, 200)
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {refresh.data['access']}")
        self.assertEqual(self.client.get("/api/kelola/saya/").data["username"], self.staff_user.username)
        result = self.client.post("/api/kelola/berita/", {
            "judul": "Publikasi pengujian", "ringkasan": "Ringkasan pengujian berita.",
            "isi": "Isi publikasi menggunakan autentikasi token.", "status_terbit": "draf",
        }, format="json")
        self.assertEqual(result.status_code, 201)
        self.assertEqual(self.client.get(f"/api/berita/{result.data['slug']}/").status_code, 404)

    def test_all_staff_collections_reject_non_staff(self):
        for collection in ["pengurus", "layanan", "berita", "agenda", "galeri", "fasilitas", "pesan", "tautan", "profil", "saya"]:
            url = f"/api/kelola/{collection}/"
            with self.subTest(url=url):
                self.client.force_authenticate(None)
                self.assertEqual(self.client.get(url).status_code, 401)
                self.client.force_authenticate(self.regular_user)
                self.assertEqual(self.client.get(url).status_code, 403)

    def test_staff_create_edit_delete_collections(self):
        self.client.force_authenticate(self.staff_user)
        cases = {
            "pengurus": ("nama", {"nama": "Staf Uji", "jabatan": "Pengelola"}),
            "layanan": ("nama", {"nama": "Program Uji", "ringkasan": "Ringkasan", "deskripsi": "Rincian"}),
            "berita": ("judul", {"judul": "Judul Uji", "ringkasan": "Ringkasan untuk pengujian", "isi": "Isi berita untuk pengujian."}),
            "agenda": ("nama_kegiatan", {"nama_kegiatan": "Seminar Uji", "waktu_mulai": self.now.isoformat()}),
            "galeri": ("nama", {"nama": "Galeri Uji", "gambar": make_test_image("galeri.png")}),
            "fasilitas": ("nama", {"nama": "Fasilitas Uji"}),
            "tautan": ("nama", {"nama": "Tautan Uji", "url": "https://example.org"}),
        }
        for collection, (field, payload) in cases.items():
            with self.subTest(collection=collection):
                url = f"/api/kelola/{collection}/"
                result = self.client.post(url, payload, format="multipart" if "gambar" in payload else "json")
                self.assertEqual(result.status_code, 201, result.data)
                if "gambar" in payload:
                    self.assertTrue(result.data["gambar"].startswith("http://testserver/media/"))
                detail = f"{url}{result.data['id']}/"
                update = self.client.patch(detail, {field: "Judul pembaruan"}, format="json")
                self.assertEqual(update.status_code, 200)
                self.assertEqual(update.data[field], "Judul pembaruan")
                self.assertEqual(self.client.delete(detail).status_code, 204)
                self.assertEqual(self.client.get(detail).status_code, 404)

    def test_profil_dashboard_validation_and_default_illustration(self):
        self.client.force_authenticate(self.staff_user)
        bad = self.client.patch("/api/kelola/profil/", {"npsn": "abc"}, format="json")
        self.assertEqual(bad.status_code, 400)
        good = self.client.patch("/api/kelola/profil/", {"tagline": "Uji perubahan profil"}, format="json")
        self.assertEqual(good.status_code, 200)
        profil = Profil.objects.get()
        profil.ilustrasi = "campus.svg"
        profil.save()
        public = self.client.get("/api/profil/").data
        self.assertEqual(public["tagline"], "Uji perubahan profil")
        self.assertEqual(public["gambar_utama"], "http://testserver/static/sekolah/ilustrasi/campus.svg")
        self.assertEqual(self.client.delete("/api/kelola/profil/").status_code, 405)

    def test_rate_limit_and_message_immutability(self):
        payload = {"nama": "Staf Uji", "email": "uji@example.org", "subjek": "Subjek uji", "pesan": "Pesan masuk untuk pengujian."}
        for _ in range(5):
            self.assertEqual(self.client.post("/api/pesan/", payload, format="json").status_code, 201)
        self.assertEqual(self.client.post("/api/pesan/", payload, format="json").status_code, 429)
        cache.clear()
        self.assertEqual(self.client.get("/api/pesan/").status_code, 405)
        self.client.force_authenticate(self.staff_user)
        message = PesanMasuk.objects.first()
        self.client.patch(f"/api/kelola/pesan/{message.pk}/", {"pesan": "Penggantian isi."}, format="json")
        message.refresh_from_db()
        self.assertEqual(message.pesan, payload["pesan"])

    def test_program_filter_and_size_limit(self):
        self.assertEqual(self.client.get("/api/layanan/", {"kategori": "Ekstrakurikuler"}).data, [])
        self.assertEqual(self.client.get("/api/layanan/", {"search": "penerimaan"}).data[0]["id"], self.layanan.pk)
        self.client.force_authenticate(self.staff_user)
        image = make_test_image()
        oversized = SimpleUploadedFile("large.png", image.read() + bytes(4 * 1024 * 1024), "image/png")
        result = self.client.patch("/api/kelola/profil/", {"gambar_utama": oversized}, format="multipart")
        self.assertEqual(result.status_code, 400)
        self.assertIn("gambar_utama", result.data)


class SeedTests(APITestCase):
    models = (Profil, Pengurus, Layanan, Berita, Agenda, Fasilitas, Galeri, TautanTerkait)

    def seed(self, *arguments, command="seed_smamdakra"):
        call_command(command, *arguments, stdout=StringIO())

    def test_dry_run_idempotency_and_existing_edits(self):
        self.seed("--dry-run")
        self.assertFalse(Profil.objects.exists())
        self.seed(command="seed_data")
        counts = [model.objects.count() for model in self.models]
        self.assertEqual(Profil.objects.get().npsn, "69978623")
        self.assertEqual(Layanan.objects.filter(kategori="Ekstrakurikuler").count(), 10)
        first = Layanan.objects.first()
        original_pk = first.pk
        first.nama = "Hasil suntingan pengurus"
        first.save()
        self.seed()
        self.assertEqual([model.objects.count() for model in self.models], counts)
        self.assertEqual(Layanan.objects.get(pk=original_pk).nama, first.nama)
        first.delete()
        self.seed("--if-empty")
        self.assertFalse(Layanan.objects.filter(pk=original_pk).exists())
        self.assertEqual(Layanan.objects.count(), counts[2] - 1)

    def test_legacy_guard_archive_and_private_record_preservation(self):
        from .management.commands.seed_smamdakra import LEGACY_NPSN
        original = Profil.objects.create(nama="Objek sebelumnya", nama_singkat="Lama", organisasi_induk="PDM",
                                        tentang="Data arsip.", alamat="Alamat sebelumnya", nilai_angka_2=LEGACY_NPSN)
        old = Layanan.objects.create(nama="Program terdahulu", ringkasan="Ringkasan lama", deskripsi="Arsip lama.")
        message = PesanMasuk.objects.create(nama="Pengirim uji", email="uji@example.org", subjek="Pesan lama", pesan="Isi pesan lama.")
        account = User.objects.create_user(username="staf-arsip", is_staff=True)
        with self.assertRaises(CommandError):
            self.seed()
        self.seed("--dry-run")
        original.refresh_from_db()
        self.assertEqual(original.nama, "Objek sebelumnya")
        self.assertTrue(Layanan.objects.filter(pk=old.pk).exists())
        self.seed("--replace-legacy")
        original.refresh_from_db()
        self.assertEqual(original.npsn, "69978623")
        self.assertTrue(Layanan._base_manager.get(pk=old.pk).arsip_objek)
        self.assertEqual(self.client.get(f"/api/layanan/{old.slug}/").status_code, 404)
        self.assertTrue(PesanMasuk.objects.filter(pk=message.pk).exists())
        self.assertTrue(User.objects.filter(pk=account.pk, is_staff=True).exists())
