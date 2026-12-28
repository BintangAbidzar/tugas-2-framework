from django.core.exceptions import ValidationError
from django.core.validators import RegexValidator
from django.db import IntegrityError, models, transaction
from django.utils import timezone
from django.utils.text import slugify


class ActiveContentManager(models.Manager):
    def get_queryset(self):
        return super().get_queryset().filter(arsip_objek=False)


class SchoolContent(models.Model):
    """Rows from an earlier school stay in the database during a change of object."""

    arsip_objek = models.BooleanField(default=False, editable=False)
    kode_seed = models.CharField(max_length=250, unique=True, blank=True, null=True, editable=False)
    objects = ActiveContentManager()

    class Meta:
        abstract = True


class IllustratedContent(models.Model):
    ilustrasi = models.CharField(max_length=100, blank=True, editable=False)
    kredit_gambar = models.CharField(max_length=255, blank=True)

    class Meta:
        abstract = True


class SlugContent(models.Model):
    slug_source = None

    class Meta:
        abstract = True

    def save(self, *args, **kwargs):
        if self.slug:
            return super().save(*args, **kwargs)

        # Include archived rows and retry if another request took the same slug.
        manager = type(self)._base_manager
        base = slugify(getattr(self, self.slug_source)) or "item"
        max_length = self._meta.get_field("slug").max_length
        sequence = 1
        while True:
            suffix = f"-{sequence}" if sequence > 1 else ""
            self.slug = base[:max_length - len(suffix)] + suffix
            if not manager.filter(slug=self.slug).exists():
                try:
                    with transaction.atomic():
                        return super().save(*args, **kwargs)
                except IntegrityError:
                    if not manager.filter(slug=self.slug).exists():
                        raise
            sequence += 1


class Profil(IllustratedContent):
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
    npsn = models.CharField(max_length=8, blank=True, validators=[RegexValidator(r"^\d{8}$", "NPSN harus delapan digit.")])
    status_sekolah = models.CharField(max_length=50, blank=True)
    akreditasi = models.CharField(max_length=50, blank=True)
    nomor_sk_operasional = models.CharField(max_length=100, blank=True)
    tanggal_izin_operasional = models.DateField(null=True, blank=True)
    tagline = models.CharField(max_length=255, blank=True)
    tentang = models.TextField()
    sejarah = models.TextField(blank=True)
    visi = models.TextField(blank=True)
    misi = models.TextField(blank=True, help_text="Satu misi per baris")
    alamat = models.TextField()
    telepon = models.CharField(max_length=50, blank=True)
    email = models.EmailField(blank=True)
    jam_layanan = models.CharField(max_length=150, blank=True)
    gambar_utama = models.ImageField(upload_to="profil/", blank=True, null=True)
    sumber_url = models.URLField(blank=True, max_length=700)
    sumber_statistik = models.TextField(blank=True)
    sambutan = models.TextField(blank=True)
    sumber_sambutan = models.URLField(blank=True, max_length=700)
    maps_url = models.URLField(blank=True, max_length=1000)
    spmb_url = models.URLField(blank=True, max_length=700)

    label_angka_1 = models.CharField(max_length=80, blank=True)
    nilai_angka_1 = models.CharField(max_length=80, blank=True)
    label_angka_2 = models.CharField(max_length=80, blank=True)
    nilai_angka_2 = models.CharField(max_length=80, blank=True)
    label_angka_3 = models.CharField(max_length=80, blank=True)
    nilai_angka_3 = models.CharField(max_length=80, blank=True)

    jumlah_guru = models.PositiveIntegerField(null=True, blank=True)
    jumlah_siswa = models.PositiveIntegerField(null=True, blank=True)
    jumlah_rombel = models.PositiveIntegerField(null=True, blank=True)
    jumlah_ruang_kelas = models.PositiveIntegerField(null=True, blank=True)
    jumlah_laboratorium = models.PositiveIntegerField(null=True, blank=True)
    jumlah_perpustakaan = models.PositiveIntegerField(null=True, blank=True)

    class Meta:
        verbose_name = verbose_name_plural = "Profil Sekolah"
        constraints = [models.UniqueConstraint(models.Value(1), name="sekolah_satu_profil")]

    def clean(self):
        if Profil.objects.exclude(pk=self.pk).exists():
            raise ValidationError("Hanya boleh ada satu profil sekolah.")

    def save(self, *args, **kwargs):
        self.full_clean()
        super().save(*args, **kwargs)

    def delete(self, *args, **kwargs):
        raise ValidationError("Profil sekolah tidak dapat dihapus.")

    def __str__(self):
        return self.nama


class Pengurus(SchoolContent):
    nama = models.CharField(max_length=200)
    jabatan = models.CharField(max_length=150)
    periode = models.CharField(max_length=50, blank=True)
    foto = models.ImageField(upload_to="pengurus/", blank=True, null=True)
    urutan = models.PositiveIntegerField(default=1)
    sumber_url = models.URLField(blank=True, max_length=700)

    class Meta:
        ordering = ["urutan", "id"]
        verbose_name = verbose_name_plural = "Pengurus"

    def __str__(self):
        return f"{self.nama} ({self.jabatan})"


class Layanan(SchoolContent, IllustratedContent, SlugContent):
    slug_source = "nama"
    KATEGORI = ["Program Pendidikan", "Program Keislaman", "Ekstrakurikuler", "Pengembangan Karakter"]
    nama = models.CharField(max_length=200)
    slug = models.SlugField(max_length=220, unique=True, blank=True)
    kategori = models.CharField(max_length=50, choices=[(v, v) for v in KATEGORI], default="Program Pendidikan")
    bidang = models.CharField(max_length=100, blank=True)
    ringkasan = models.TextField()
    deskripsi = models.TextField()
    gambar = models.ImageField(upload_to="layanan/", blank=True, null=True)
    urutan = models.PositiveIntegerField(default=1)
    sumber_url = models.URLField(blank=True, max_length=700)

    class Meta:
        ordering = ["urutan", "id"]
        verbose_name = verbose_name_plural = "Program"

    def __str__(self):
        return self.nama


class BeritaQuerySet(models.QuerySet):
    def terbit(self):
        return self.filter(status_terbit="terbit", tanggal_terbit__lte=timezone.now())


class Berita(SchoolContent, IllustratedContent, SlugContent):
    slug_source = "judul"
    STATUS_CHOICES = [("draf", "Draf"), ("terbit", "Terbit")]
    judul = models.CharField(max_length=220)
    slug = models.SlugField(max_length=240, unique=True, blank=True)
    ringkasan = models.TextField()
    isi = models.TextField()
    gambar_sampul = models.ImageField(upload_to="berita/", blank=True, null=True)
    tanggal_terbit = models.DateTimeField(default=timezone.now)
    status_terbit = models.CharField(max_length=10, choices=STATUS_CHOICES, default="draf")
    sumber_url = models.URLField(blank=True, max_length=700)
    kredit_sumber = models.CharField(blank=True, max_length=200)
    objects = ActiveContentManager.from_queryset(BeritaQuerySet)()

    class Meta:
        ordering = ["-tanggal_terbit", "-id"]
        verbose_name = verbose_name_plural = "Berita"

    def __str__(self):
        return self.judul


class Agenda(SchoolContent):
    nama_kegiatan = models.CharField(max_length=220)
    waktu_mulai = models.DateTimeField()
    tanpa_jam = models.BooleanField(default=False, help_text="Sumber hanya mencantumkan tanggal.")
    tempat = models.CharField(max_length=200, blank=True)
    keterangan = models.TextField(blank=True)
    sumber_url = models.URLField(blank=True, max_length=700)

    class Meta:
        ordering = ["waktu_mulai", "id"]
        verbose_name = verbose_name_plural = "Agenda"

    def __str__(self):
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
        verbose_name = verbose_name_plural = "Pesan Masuk"

    def __str__(self):
        return f"{self.subjek} - {self.nama}"


class TautanTerkait(SchoolContent):
    nama = models.CharField(max_length=150)
    url = models.URLField(max_length=700)
    jenis = models.CharField(max_length=20, choices=[(v, v) for v in ["umum", "organisasi", "sosial", "spmb"]], default="umum")
    urutan = models.PositiveIntegerField(default=1)

    class Meta:
        ordering = ["urutan", "id"]
        verbose_name = verbose_name_plural = "Tautan Terkait"

    def __str__(self):
        return self.nama


class MediaSekolah(SchoolContent, IllustratedContent):
    nama = models.CharField(max_length=200)
    deskripsi = models.TextField(blank=True)
    gambar = models.ImageField(upload_to="koleksi/", blank=True, null=True)
    sumber_url = models.URLField(blank=True, max_length=700)
    urutan = models.PositiveIntegerField(default=1)

    class Meta:
        abstract = True
        ordering = ["urutan", "id"]

    def __str__(self):
        return self.nama


class Galeri(MediaSekolah):
    class Meta(MediaSekolah.Meta):
        verbose_name = verbose_name_plural = "Galeri"


class Fasilitas(MediaSekolah):
    class Meta(MediaSekolah.Meta):
        verbose_name = verbose_name_plural = "Fasilitas"

