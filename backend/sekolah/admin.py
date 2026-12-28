from django.contrib import admin

from .models import Agenda, Berita, Fasilitas, Galeri, Layanan, Pengurus, PesanMasuk, Profil, TautanTerkait

admin.site.site_header = "Administrasi SMAMDAKRA"
admin.site.site_title = "Administrasi SMAMDAKRA"
admin.site.index_title = "Pengelolaan Konten Sekolah"


@admin.register(Profil)
class ProfilAdmin(admin.ModelAdmin):
    list_display = ("nama", "jenis", "telepon", "email")
    search_fields = ("nama", "nama_singkat", "organisasi_induk", "alamat")
    list_filter = ("jenis",)

    def has_add_permission(self, request):
        if Profil.objects.exists():
            return False
        return super().has_add_permission(request)

    def has_delete_permission(self, request, obj=None):
        return False


@admin.register(Pengurus)
class PengurusAdmin(admin.ModelAdmin):
    list_display = ("nama", "jabatan", "periode", "urutan")
    search_fields = ("nama", "jabatan", "periode")
    list_filter = ("periode",)
    ordering = ("urutan", "id")


@admin.register(Layanan)
class LayananAdmin(admin.ModelAdmin):
    list_display = ("nama", "kategori", "slug", "urutan")
    search_fields = ("nama", "ringkasan", "deskripsi")
    prepopulated_fields = {"slug": ("nama",)}
    ordering = ("urutan", "id")


@admin.register(Berita)
class BeritaAdmin(admin.ModelAdmin):
    list_display = ("judul", "status_terbit", "tanggal_terbit", "slug")
    search_fields = ("judul", "ringkasan", "isi")
    list_filter = ("status_terbit", "tanggal_terbit")
    prepopulated_fields = {"slug": ("judul",)}
    date_hierarchy = "tanggal_terbit"
    ordering = ("-tanggal_terbit", "-id")


@admin.register(Agenda)
class AgendaAdmin(admin.ModelAdmin):
    list_display = ("nama_kegiatan", "waktu_mulai", "tempat")
    search_fields = ("nama_kegiatan", "tempat", "keterangan")
    list_filter = ("waktu_mulai",)
    ordering = ("waktu_mulai", "id")


@admin.register(PesanMasuk)
class PesanMasukAdmin(admin.ModelAdmin):
    list_display = ("subjek", "nama", "email", "waktu_kirim", "sudah_dibaca")
    search_fields = ("nama", "email", "subjek", "pesan")
    list_filter = ("sudah_dibaca", "waktu_kirim")
    readonly_fields = ("nama", "email", "subjek", "pesan", "waktu_kirim")
    ordering = ("-waktu_kirim", "-id")

    def has_change_permission(self, request, obj=None):
        return False

    def has_delete_permission(self, request, obj=None):
        return False

    def has_add_permission(self, request):
        return False


@admin.register(TautanTerkait)
class TautanTerkaitAdmin(admin.ModelAdmin):
    list_display = ("nama", "url", "urutan")
    search_fields = ("nama", "url")
    ordering = ("urutan", "id")


@admin.register(Fasilitas, Galeri)
class MediaSekolahAdmin(admin.ModelAdmin):
    list_display = ("nama", "urutan", "kredit_gambar")
    search_fields = ("nama", "deskripsi", "kredit_gambar")
    ordering = ("urutan", "id")
