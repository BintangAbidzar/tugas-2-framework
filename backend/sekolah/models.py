from django.core.exceptions import ValidationError
from django.db import models
from django.utils import timezone
from django.utils.text import slugify


def generate_unique_slug(instance, source_text: str, field_name: str = "slug") -> str:
    base_slug = slugify(source_text) or "item"
    max_len = instance._meta.get_field(field_name).max_length
    trimmed_base = base_slug[: max_len - 10] if len(base_slug) > max_len - 10 else base_slug
    candidate = trimmed_base
    model_cls = instance.__class__
    counter = 2
    while model_cls.objects.filter(**{field_name: candidate}).exclude(pk=instance.pk).exists():
        candidate = f"{trimmed_base}-{counter}"
        counter += 1
    return candidate


class Profil(models.Model):
    JENIS_CHOICES = [
        ("PRM", "PRM"),
        ("AUM pendidikan", "AUM pendidikan"),
        ("AUM kesehatan", "AUM kesehatan"),
        ("AUM sosial", "AUM sosial"),
        ("AUM ekonomi", "AUM ekonomi"),
        ("AUM lainnya", "AUM lainnya"),
    ]

    nama = models.CharField(max_length=200)
    nama_singkat = models.CharField(max_length=100)
    jenis = models.CharField(max_length=50, choices=JENIS_CHOICES, default="AUM pendidikan")
    organisasi_induk = models.CharField(max_length=255)
    tagline = models.CharField(max_length=255, blank=True)
    tentang = models.TextField()
    sejarah = models.TextField()
    visi = models.TextField()
    misi = models.TextField(help_text="Satu misi per baris")
    alamat = models.TextField()
    telepon = models.CharField(max_length=50)
    email = models.EmailField()
    jam_layanan = models.CharField(max_length=150, blank=True)
    gambar_utama = models.ImageField(upload_to="profil/", blank=True, null=True)

    label_angka_1 = models.CharField(max_length=80)
    nilai_angka_1 = models.CharField(max_length=80)
    label_angka_2 = models.CharField(max_length=80)
    nilai_angka_2 = models.CharField(max_length=80)
    label_angka_3 = models.CharField(max_length=80)
    nilai_angka_3 = models.CharField(max_length=80)

    jumlah_guru = models.PositiveIntegerField(null=True, blank=True)
    jumlah_siswa = models.PositiveIntegerField(null=True, blank=True)
    jumlah_rombel = models.PositiveIntegerField(null=True, blank=True)
    jumlah_ruang_kelas = models.PositiveIntegerField(null=True, blank=True)
    jumlah_laboratorium = models.PositiveIntegerField(null=True, blank=True)
    jumlah_perpustakaan = models.PositiveIntegerField(null=True, blank=True)

    class Meta:
        verbose_name = "Profil Sekolah"
        verbose_name_plural = "Profil Sekolah"

    def clean(self):
        if not self.pk and Profil.objects.exists():
            raise ValidationError("Profil sekolah hanya boleh berjumlah satu (singleton).")

    def save(self, *args, **kwargs):
        self.full_clean()
        super().save(*args, **kwargs)

    def delete(self, *args, **kwargs):
        raise ValidationError("Profil sekolah tidak dapat dihapus.")

    def __str__(self) -> str:
        return self.nama


class Pengurus(models.Model):
    nama = models.CharField(max_length=200)
    jabatan = models.CharField(max_length=150)
    periode = models.CharField(max_length=50, blank=True)
    foto = models.ImageField(upload_to="pengurus/", blank=True, null=True)
    urutan = models.PositiveIntegerField(default=1)

    class Meta:
        ordering = ["urutan", "id"]
        verbose_name = "Pengurus"
        verbose_name_plural = "Pengurus"

    def __str__(self) -> str:
        return f"{self.nama} ({self.jabatan})"


class Layanan(models.Model):
    nama = models.CharField(max_length=200)
    slug = models.SlugField(max_length=220, unique=True, blank=True)
    ringkasan = models.TextField()
    deskripsi = models.TextField()
    gambar = models.ImageField(upload_to="layanan/", blank=True, null=True)
    urutan = models.PositiveIntegerField(default=1)

    class Meta:
        ordering = ["urutan", "id"]
        verbose_name = "Layanan"
        verbose_name_plural = "Layanan"

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = generate_unique_slug(self, self.nama)
        super().save(*args, **kwargs)

    def __str__(self) -> str:
        return self.nama


class BeritaQuerySet(models.QuerySet):
    def terbit(self):
        return self.filter(
            status_terbit="terbit",
            tanggal_terbit__lte=timezone.now(),
        )


class BeritaManager(models.Manager):
    def get_queryset(self):
        return BeritaQuerySet(self.model, using=self._db)

    def terbit(self):
        return self.get_queryset().terbit()


class Berita(models.Model):
    STATUS_CHOICES = [
        ("draf", "Draf"),
        ("terbit", "Terbit"),
    ]

    judul = models.CharField(max_length=220)
    slug = models.SlugField(max_length=240, unique=True, blank=True)
    ringkasan = models.TextField()
    isi = models.TextField()
    gambar_sampul = models.ImageField(upload_to="berita/", blank=True, null=True)
    tanggal_terbit = models.DateTimeField(default=timezone.now)
    status_terbit = models.CharField(max_length=10, choices=STATUS_CHOICES, default="draf")

    objects = BeritaManager()

    class Meta:
        ordering = ["-tanggal_terbit", "-id"]
        verbose_name = "Berita"
        verbose_name_plural = "Berita"

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = generate_unique_slug(self, self.judul)
        super().save(*args, **kwargs)

    def __str__(self) -> str:
        return self.judul


class Agenda(models.Model):
    nama_kegiatan = models.CharField(max_length=220)
    waktu_mulai = models.DateTimeField()
    tempat = models.CharField(max_length=200)
    keterangan = models.TextField(blank=True)

    class Meta:
        ordering = ["waktu_mulai", "id"]
        verbose_name = "Agenda"
        verbose_name_plural = "Agenda"

    def __str__(self) -> str:
        return self.nama_kegiatan


class PesanMasuk(models.Model):
    nama = models.CharField(max_length=150)
    email = models.EmailField()
    subjek = models.CharField(max_length=200)
    pesan = models.TextField()
    waktu_kirim = models.DateTimeField(auto_now_add=True)
    sudah_dibaca = models.BooleanField(default=False)

    class Meta:
        ordering = ["-waktu_kirim", "-id"]
        verbose_name = "Pesan Masuk"
        verbose_name_plural = "Pesan Masuk"

    def __str__(self) -> str:
        return f"{self.subjek} - {self.nama}"


class TautanTerkait(models.Model):
    nama = models.CharField(max_length=150)
    url = models.URLField()
    urutan = models.PositiveIntegerField(default=1)

    class Meta:
        ordering = ["urutan", "id"]
        verbose_name = "Tautan Terkait"
        verbose_name_plural = "Tautan Terkait"

    def __str__(self) -> str:
        return self.nama
