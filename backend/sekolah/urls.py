from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import (
    AgendaListView,
    BeritaDetailView,
    BeritaKelolaViewSet,
    BeritaListView,
    LayananDetailView,
    LayananListView,
    PengurusListView,
    PesanMasukCreateView,
    PesanMasukKelolaViewSet,
    ProfilDetailView,
    TautanTerkaitListView,
)

router = DefaultRouter()
router.register(r"kelola/berita", BeritaKelolaViewSet, basename="kelola-berita")
router.register(r"kelola/pesan", PesanMasukKelolaViewSet, basename="kelola-pesan")

urlpatterns = [
    path("profil/", ProfilDetailView.as_view(), name="profil-detail"),
    path("pengurus/", PengurusListView.as_view(), name="pengurus-list"),
    path("layanan/", LayananListView.as_view(), name="layanan-list"),
    path("layanan/<slug:slug>/", LayananDetailView.as_view(), name="layanan-detail"),
    path("berita/", BeritaListView.as_view(), name="berita-list"),
    path("berita/<slug:slug>/", BeritaDetailView.as_view(), name="berita-detail"),
    path("agenda/", AgendaListView.as_view(), name="agenda-list"),
    path("tautan/", TautanTerkaitListView.as_view(), name="tautan-list"),
    path("pesan/", PesanMasukCreateView.as_view(), name="pesan-create"),
    path("", include(router.urls)),
]
