from django.conf import settings
from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

from .models import Agenda, Berita, Fasilitas, Galeri, Layanan, Pengurus, PesanMasuk, Profil, TautanTerkait

ART_FILES = ("campus.svg", "library.svg", "learning.svg", "faith.svg", "community.svg",
             "sport.svg", "science.svg", "news.svg")
MAX_IMAGE_SIZE = 4 * 1024 * 1024


class SchoolContentSerializer(serializers.ModelSerializer):
    image_field = None

    def validate(self, attrs):
        uploaded = attrs.get(self.image_field)
        if uploaded and uploaded.size > MAX_IMAGE_SIZE:
            raise serializers.ValidationError({self.image_field: "Ukuran gambar maksimal 4 MB."})
        return attrs

    def to_representation(self, instance):
        data = super().to_representation(instance)
        art = getattr(instance, "ilustrasi", "")
        if self.image_field and not data[self.image_field] and art in ART_FILES:
            url = f"{settings.STATIC_URL.rstrip('/')}/sekolah/ilustrasi/{art}"
            request = self.context.get("request")
            data[self.image_field] = request.build_absolute_uri(url) if request else url
        return data


class ProfilSerializer(SchoolContentSerializer):
    image_field = "gambar_utama"

    class Meta:
        model = Profil
        fields = (
            "id", "nama", "nama_singkat", "jenis", "organisasi_induk", "npsn", "status_sekolah",
            "akreditasi", "nomor_sk_operasional", "tanggal_izin_operasional", "tagline", "tentang",
            "sejarah", "visi", "misi", "alamat", "telepon", "email", "jam_layanan", "gambar_utama",
            "kredit_gambar", "label_angka_1", "nilai_angka_1", "label_angka_2", "nilai_angka_2",
            "label_angka_3", "nilai_angka_3", "jumlah_guru", "jumlah_siswa", "jumlah_rombel",
            "jumlah_ruang_kelas", "jumlah_laboratorium", "jumlah_perpustakaan", "sumber_url",
            "sumber_statistik", "sambutan", "sumber_sambutan", "maps_url", "spmb_url",
        )


class PengurusSerializer(SchoolContentSerializer):
    image_field = "foto"

    class Meta:
        model = Pengurus
        fields = ("id", "nama", "jabatan", "periode", "foto", "urutan", "sumber_url")


class LayananSerializer(SchoolContentSerializer):
    image_field = "gambar"

    class Meta:
        model = Layanan
        fields = ("id", "nama", "slug", "kategori", "bidang", "ringkasan", "deskripsi",
                  "gambar", "kredit_gambar", "urutan", "sumber_url")
        read_only_fields = ("slug",)


class BeritaSerializer(SchoolContentSerializer):
    image_field = "gambar_sampul"

    class Meta:
        model = Berita
        fields = ("id", "judul", "slug", "ringkasan", "isi", "gambar_sampul", "kredit_gambar",
                  "tanggal_terbit", "status_terbit", "sumber_url", "kredit_sumber")
        read_only_fields = ("slug",)

    def validate_judul(self, value):
        if len(value) < 5:
            raise serializers.ValidationError("Judul berita minimal 5 karakter.")
        return value

    def validate_ringkasan(self, value):
        if len(value) < 10:
            raise serializers.ValidationError("Ringkasan berita minimal 10 karakter.")
        return value

    def validate_isi(self, value):
        if len(value) < 20:
            raise serializers.ValidationError("Isi berita minimal 20 karakter.")
        return value


class AgendaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Agenda
        fields = ("id", "nama_kegiatan", "waktu_mulai", "tanpa_jam", "tempat", "keterangan", "sumber_url")


class PesanMasukSerializer(serializers.ModelSerializer):
    class Meta:
        model = PesanMasuk
        fields = ("id", "nama", "email", "subjek", "pesan", "waktu_kirim", "sudah_dibaca")
        read_only_fields = ("id", "waktu_kirim", "sudah_dibaca")

    def validate_nama(self, value):
        if len(value) < 2:
            raise serializers.ValidationError("Nama pengirim minimal 2 karakter.")
        return value

    def validate_subjek(self, value):
        if len(value) < 5:
            raise serializers.ValidationError("Subjek pesan minimal 5 karakter.")
        return value

    def validate_pesan(self, value):
        if len(value) < 20:
            raise serializers.ValidationError("Isi pesan minimal 20 karakter.")
        return value


class PesanMasukKelolaSerializer(PesanMasukSerializer):
    class Meta(PesanMasukSerializer.Meta):
        read_only_fields = ("id", "nama", "email", "subjek", "pesan", "waktu_kirim")


class TautanTerkaitSerializer(serializers.ModelSerializer):
    class Meta:
        model = TautanTerkait
        fields = ("id", "nama", "url", "jenis", "urutan")


class GaleriSerializer(SchoolContentSerializer):
    image_field = "gambar"

    class Meta:
        model = Galeri
        fields = ("id", "nama", "deskripsi", "gambar", "kredit_gambar", "sumber_url", "urutan")


class FasilitasSerializer(GaleriSerializer):
    class Meta(GaleriSerializer.Meta):
        model = Fasilitas


class StaffSerializer(serializers.Serializer):
    username = serializers.CharField(read_only=True)
    first_name = serializers.CharField(read_only=True)
    last_name = serializers.CharField(read_only=True)
    is_staff = serializers.BooleanField(read_only=True)


class StaffTokenSerializer(TokenObtainPairSerializer):
    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)
        token["is_staff"] = user.is_staff
        token["username"] = user.username
        return token

