from django.utils import timezone
from rest_framework import serializers

from .models import Agenda, Berita, Layanan, Pengurus, PesanMasuk, Profil, TautanTerkait

MAX_IMAGE_SIZE_BYTES = 4 * 1024 * 1024  # 4 MB


class AbsoluteImageMixin:
    def _build_image_url(self, image_field) -> str | None:
        if not image_field:
            return None
        url = image_field.url
        request = self.context.get("request")
        if request is not None:
            return request.build_absolute_uri(url)
        return url


class ProfilSerializer(AbsoluteImageMixin, serializers.ModelSerializer):
    gambar_utama = serializers.SerializerMethodField()

    class Meta:
        model = Profil
        fields = [
            "id",
            "nama",
            "nama_singkat",
            "jenis",
            "organisasi_induk",
            "tagline",
            "tentang",
            "sejarah",
            "visi",
            "misi",
            "alamat",
            "telepon",
            "email",
            "jam_layanan",
            "gambar_utama",
            "label_angka_1",
            "nilai_angka_1",
            "label_angka_2",
            "nilai_angka_2",
            "label_angka_3",
            "nilai_angka_3",
            "jumlah_guru",
            "jumlah_siswa",
            "jumlah_rombel",
            "jumlah_ruang_kelas",
            "jumlah_laboratorium",
            "jumlah_perpustakaan",
        ]

    def get_gambar_utama(self, obj) -> str | None:
        return self._build_image_url(obj.gambar_utama)


class PengurusSerializer(AbsoluteImageMixin, serializers.ModelSerializer):
    foto = serializers.SerializerMethodField()

    class Meta:
        model = Pengurus
        fields = ["id", "nama", "jabatan", "periode", "foto", "urutan"]

    def get_foto(self, obj) -> str | None:
        return self._build_image_url(obj.foto)


class LayananSerializer(AbsoluteImageMixin, serializers.ModelSerializer):
    gambar = serializers.SerializerMethodField()

    class Meta:
        model = Layanan
        fields = ["id", "nama", "slug", "ringkasan", "deskripsi", "gambar", "urutan"]

    def get_gambar(self, obj) -> str | None:
        return self._build_image_url(obj.gambar)


class BeritaPublikSerializer(AbsoluteImageMixin, serializers.ModelSerializer):
    gambar_sampul = serializers.SerializerMethodField()

    class Meta:
        model = Berita
        fields = [
            "id",
            "judul",
            "slug",
            "ringkasan",
            "isi",
            "gambar_sampul",
            "tanggal_terbit",
            "status_terbit",
        ]

    def get_gambar_sampul(self, obj) -> str | None:
        return self._build_image_url(obj.gambar_sampul)


class BeritaKelolaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Berita
        fields = [
            "id",
            "judul",
            "slug",
            "ringkasan",
            "isi",
            "gambar_sampul",
            "tanggal_terbit",
            "status_terbit",
        ]
        read_only_fields = ["id", "slug"]

    def validate_judul(self, value: str) -> str:
        cleaned = value.strip()
        if len(cleaned) < 5:
            raise serializers.ValidationError("Judul berita minimal 5 karakter.")
        return cleaned

    def validate_ringkasan(self, value: str) -> str:
        cleaned = value.strip()
        if len(cleaned) < 10:
            raise serializers.ValidationError("Ringkasan berita minimal 10 karakter.")
        return cleaned

    def validate_isi(self, value: str) -> str:
        cleaned = value.strip()
        if len(cleaned) < 20:
            raise serializers.ValidationError("Isi berita minimal 20 karakter.")
        return cleaned

    def validate_gambar_sampul(self, value):
        if value and value.size > MAX_IMAGE_SIZE_BYTES:
            raise serializers.ValidationError("Ukuran gambar sampul maksimal 4 MB.")
        return value

    def validate(self, attrs):
        status_terbit = attrs.get(
            "status_terbit",
            self.instance.status_terbit if self.instance else "draf",
        )
        tanggal_terbit = attrs.get(
            "tanggal_terbit",
            self.instance.tanggal_terbit if self.instance else None,
        )
        if status_terbit == "terbit" and tanggal_terbit is None:
            attrs["tanggal_terbit"] = timezone.now()
        return attrs


class AgendaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Agenda
        fields = ["id", "nama_kegiatan", "waktu_mulai", "tempat", "keterangan"]


class PesanMasukSerializer(serializers.ModelSerializer):
    class Meta:
        model = PesanMasuk
        fields = ["id", "nama", "email", "subjek", "pesan", "waktu_kirim", "sudah_dibaca"]
        read_only_fields = ["id", "waktu_kirim", "sudah_dibaca"]

    def validate_nama(self, value: str) -> str:
        cleaned = value.strip()
        if len(cleaned) < 2:
            raise serializers.ValidationError("Nama pengirim minimal 2 karakter.")
        return cleaned

    def validate_subjek(self, value: str) -> str:
        cleaned = value.strip()
        if len(cleaned) < 5:
            raise serializers.ValidationError("Subjek pesan minimal 5 karakter.")
        return cleaned

    def validate_pesan(self, value: str) -> str:
        cleaned = value.strip()
        if len(cleaned) < 20:
            raise serializers.ValidationError("Isi pesan minimal 20 karakter.")
        return cleaned


class PesanMasukKelolaSerializer(serializers.ModelSerializer):
    class Meta:
        model = PesanMasuk
        fields = ["id", "nama", "email", "subjek", "pesan", "waktu_kirim", "sudah_dibaca"]
        read_only_fields = ["id", "nama", "email", "subjek", "pesan", "waktu_kirim"]


class TautanTerkaitSerializer(serializers.ModelSerializer):
    class Meta:
        model = TautanTerkait
        fields = ["id", "nama", "url", "urutan"]
