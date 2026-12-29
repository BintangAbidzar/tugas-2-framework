"""Import the documented public dataset. Only an explicit migration can change school."""
import json
from collections import Counter
from datetime import date, datetime, time

from django.conf import settings
from django.core.exceptions import ValidationError
from django.core.management.base import BaseCommand, CommandError
from django.db import transaction
from django.utils import timezone
from django.utils.text import slugify

from sekolah.models import Agenda, Berita, Fasilitas, Galeri, Layanan, Pengurus, Profil, TautanTerkait
from sekolah.serializers import ART_FILES


DATA_DIR = settings.BASE_DIR / "data" / "smamdakra"
DATASETS = (
    ("staff", Pengurus, "nama"),
    ("programs", Layanan, "nama"),
    ("news", Berita, "sumber_url"),
    ("agendas", Agenda, "nama_kegiatan"),
    ("facilities", Fasilitas, "nama"),
    ("gallery", Galeri, "nama"),
    ("links", TautanTerkait, "url"),
)
# This is the archived object's identifier, used only to guard conversion.
LEGACY_NPSN = "20328179"
SCHOOL_NPSN = "69978623"


def read_dataset(name):
    path = DATA_DIR / f"{name}.json"
    try:
        return json.loads(path.read_text(encoding="utf-8-sig"))
    except (OSError, ValueError) as exc:
        raise CommandError(f"Dataset {path.name} tidak dapat dibaca: {exc}") from exc


def prepare_values(raw):
    values = dict(raw)
    if "ilustrasi" in values and values["ilustrasi"] not in ("", *ART_FILES):
        raise CommandError(f"Ilustrasi tidak terdaftar: {values['ilustrasi']}")
    if isinstance(values.get("misi"), list):
        values["misi"] = "\n".join(values["misi"])
    for key in ("waktu_mulai", "tanggal_terbit"):
        if key in values and len(values[key]) == 10:
            day = date.fromisoformat(values[key])
            values[key] = timezone.make_aware(datetime.combine(day, time.min))
            if key == "waktu_mulai":
                values["tanpa_jam"] = True
    return values


class Command(BaseCommand):
    help = "Mengisi dataset SMAMDAKRA; akun, pesan masuk, dan media lama dipertahankan."

    def add_arguments(self, parser):
        parser.add_argument("--dry-run", action="store_true", help="Validasi dan hitung perubahan tanpa menyimpannya.")
        parser.add_argument("--if-empty", action="store_true", help="Hanya inisialisasi bila profil belum ada.")
        parser.add_argument("--update", action="store_true", help="Terapkan ulang isi dataset ke rekaman seed yang sudah ada.")
        parser.add_argument(
            "--replace-legacy", action="store_true",
            help="Sesudah membuat backup, ganti profil lama dan arsipkan konten dari objek sebelumnya.",
        )

    @transaction.atomic
    def handle(self, *args, **options):
        profil = Profil.objects.select_for_update().first()
        if profil and options["if_empty"]:
            self.stdout.write("Profil sudah ada. Data CMS dipertahankan.")
            return
        profile_data = prepare_values(read_dataset("profile"))
        if profile_data.get("npsn") != SCHOOL_NPSN:
            raise CommandError("NPSN dalam dataset profil tidak sesuai.")

        existing_school = profil and profil.npsn == SCHOOL_NPSN
        if profil and not existing_school:
            identifiers = (profil.npsn, profil.nilai_angka_2)
            if LEGACY_NPSN not in identifiers and LEGACY_NPSN not in profil.tentang:
                raise CommandError("Objek lama tidak dikenali. Profil dan konten tetap utuh.")
            if not options["replace_legacy"] and not options["dry_run"]:
                raise CommandError("Buat backup database dan media, lalu jalankan dengan --replace-legacy.")

        summary = Counter()
        if profil and not existing_school:
            for _, model, _ in DATASETS:
                summary["diarsipkan"] += model.objects.update(arsip_objek=True)

        if not existing_school:
            # A fresh instance resets fields omitted by the new school (old uploads, counts, etc.).
            replacement = Profil(**profile_data)
            if profil:
                for field in Profil._meta.concrete_fields:
                    if not field.primary_key:
                        setattr(profil, field.attname, getattr(replacement, field.attname))
                profil.save()
            else:
                replacement.save()
            summary["profil"] += 1
        elif options["update"]:
            for field, value in profile_data.items():
                setattr(profil, field, value)
            profil.save()
            summary["profil"] += 1

        for dataset, model, identity in DATASETS:
            seen = set()
            rows = read_dataset(dataset)
            if not isinstance(rows, list):
                raise CommandError(f"{dataset}.json harus memuat daftar.")
            for row in rows:
                try:
                    values = prepare_values(row)
                    key = values.pop("kode_seed", None) or slugify(values[identity])
                    if not key or key in seen:
                        raise CommandError(f"{dataset}: kunci seed kosong/ganda: {key}.")
                    seen.add(key)
                    item = model.objects.filter(kode_seed=key).first()
                    if item and not options["update"]:
                        summary["dipertahankan"] += 1
                        continue
                    new = item is None
                    if new:
                        item = model(kode_seed=key)
                    for field, value in values.items():
                        # Check field names so a typo cannot silently disappear.
                        model._meta.get_field(field)
                        setattr(item, field, value)
                    item.full_clean()
                    item.save()
                    summary["dibuat" if new else "diperbarui"] += 1
                except (ValidationError, ValueError, KeyError) as exc:
                    raise CommandError(f"{dataset} ({row.get(identity, '?')}): {exc}") from exc
        if options["dry_run"]:
            transaction.set_rollback(True)
        label = "Simulasi, tidak disimpan" if options["dry_run"] else "Seed selesai"
        self.stdout.write(self.style.SUCCESS(f"{label}. " + ", ".join(f"{k}: {v}" for k, v in summary.items())))
