from django.urls import include, path
from rest_framework.routers import DefaultRouter

from . import views

router = DefaultRouter()
router.register("layanan", views.LayananViewSet, basename="layanan")
router.register("berita", views.BeritaViewSet, basename="berita")
router.register("kelola/berita", views.BeritaKelolaViewSet, basename="kelola-berita")
router.register("kelola/pesan", views.PesanMasukKelolaViewSet, basename="kelola-pesan")
router.register("kelola/pengurus", views.PengurusKelolaViewSet, basename="kelola-pengurus")
router.register("kelola/agenda", views.AgendaKelolaViewSet, basename="kelola-agenda")
router.register("kelola/layanan", views.LayananKelolaViewSet, basename="kelola-layanan")
router.register("kelola/tautan", views.TautanKelolaViewSet, basename="kelola-tautan")
router.register("kelola/galeri", views.GaleriKelolaViewSet, basename="kelola-galeri")
router.register("kelola/fasilitas", views.FasilitasKelolaViewSet, basename="kelola-fasilitas")

urlpatterns = [
    path("profil/", views.ProfilDetailView.as_view(), name="profil-detail"),
    path("pengurus/", views.PengurusListView.as_view(), name="pengurus-list"),
    path("agenda/", views.AgendaListView.as_view(), name="agenda-list"),
    path("tautan/", views.TautanTerkaitListView.as_view(), name="tautan-list"),
    path("galeri/", views.GaleriListView.as_view(), name="galeri-list"),
    path("fasilitas/", views.FasilitasListView.as_view(), name="fasilitas-list"),
    path("pesan/", views.PesanMasukCreateView.as_view(), name="pesan-create"),
    path("kelola/profil/", views.ProfilKelolaView.as_view(), name="kelola-profil"),
    path("kelola/saya/", views.StaffDetailView.as_view(), name="kelola-saya"),
    path("", include(router.urls)),
]
