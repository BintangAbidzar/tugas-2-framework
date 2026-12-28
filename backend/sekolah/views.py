from django.db.models import Q
from django.http import Http404
from django.utils import timezone
from drf_spectacular.utils import OpenApiParameter, extend_schema
from rest_framework import filters, generics, mixins, viewsets
from rest_framework.decorators import action
from rest_framework.pagination import PageNumberPagination
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle

from .models import Agenda, Berita, Fasilitas, Galeri, Layanan, Pengurus, PesanMasuk, Profil, TautanTerkait
from .permissions import IsStaffUser
from .serializers import (
    AgendaSerializer, BeritaSerializer, FasilitasSerializer, GaleriSerializer, LayananSerializer,
    PengurusSerializer, PesanMasukKelolaSerializer, PesanMasukSerializer, ProfilSerializer,
    StaffSerializer, TautanTerkaitSerializer,
)


class BeritaPagination(PageNumberPagination):
    page_size = 6


class ProfilDetailView(generics.RetrieveAPIView):
    permission_classes = [AllowAny]
    serializer_class = ProfilSerializer

    def get_object(self):
        profil = Profil.objects.first()
        if profil is None:
            raise Http404("Profil sekolah belum tersedia.")
        return profil


class ProfilKelolaView(ProfilDetailView, generics.UpdateAPIView):
    permission_classes = [IsStaffUser]


class LayananViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = LayananSerializer
    queryset = Layanan.objects.all()
    lookup_field = "slug"
    filter_backends = [filters.SearchFilter]
    search_fields = ["nama", "ringkasan", "deskripsi"]

    def get_queryset(self):
        rows = super().get_queryset()
        if self.action == "list" and self.request.query_params.get("kategori"):
            rows = rows.filter(kategori=self.request.query_params["kategori"])
        return rows


class BeritaViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = BeritaSerializer
    queryset = Berita.objects.terbit()
    lookup_field = "slug"
    pagination_class = BeritaPagination
    filter_backends = [filters.SearchFilter]
    search_fields = ["judul", "isi"]

    def get_queryset(self):
        # Recompute the publication cutoff on every request, including long-lived workers.
        return Berita.objects.terbit()


class PengurusListView(generics.ListAPIView):
    serializer_class = PengurusSerializer
    queryset = Pengurus.objects.all()


class AgendaListView(generics.ListAPIView):
    serializer_class = AgendaSerializer
    queryset = Agenda.objects.all()

    @extend_schema(parameters=[OpenApiParameter("waktu", str, enum=["akan-datang", "selesai"])])
    def get(self, request, *args, **kwargs):
        return super().get(request, *args, **kwargs)

    def get_queryset(self):
        waktu = self.request.query_params.get("waktu")
        now = timezone.now()
        hari_ini = timezone.localdate(now)
        # Events whose source lists only a date stay current throughout that local day.
        mendatang = Q(tanpa_jam=True, waktu_mulai__date__gte=hari_ini) | Q(tanpa_jam=False, waktu_mulai__gte=now)
        if waktu == "akan-datang":
            return self.queryset.filter(mendatang)
        if waktu == "selesai":
            return self.queryset.exclude(mendatang).order_by("-waktu_mulai", "-id")
        return self.queryset.all()


class TautanTerkaitListView(generics.ListAPIView):
    serializer_class = TautanTerkaitSerializer
    queryset = TautanTerkait.objects.all()


class GaleriListView(generics.ListAPIView):
    serializer_class = GaleriSerializer
    queryset = Galeri.objects.all()


class FasilitasListView(generics.ListAPIView):
    serializer_class = FasilitasSerializer
    queryset = Fasilitas.objects.all()


class PesanMasukCreateView(generics.CreateAPIView):
    permission_classes = [AllowAny]
    serializer_class = PesanMasukSerializer
    queryset = PesanMasuk.objects.all()
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "pesan"


class StaffDetailView(generics.RetrieveAPIView):
    permission_classes = [IsStaffUser]
    serializer_class = StaffSerializer

    def get_object(self):
        return self.request.user


class KelolaViewSet(viewsets.ModelViewSet):
    permission_classes = [IsStaffUser]


class BeritaKelolaViewSet(KelolaViewSet):
    serializer_class = BeritaSerializer
    queryset = Berita.objects.all()


class PengurusKelolaViewSet(KelolaViewSet):
    serializer_class = PengurusSerializer
    queryset = Pengurus.objects.all()


class LayananKelolaViewSet(KelolaViewSet):
    serializer_class = LayananSerializer
    queryset = Layanan.objects.all()


class AgendaKelolaViewSet(KelolaViewSet):
    serializer_class = AgendaSerializer
    queryset = Agenda.objects.all()


class GaleriKelolaViewSet(KelolaViewSet):
    serializer_class = GaleriSerializer
    queryset = Galeri.objects.all()


class FasilitasKelolaViewSet(KelolaViewSet):
    serializer_class = FasilitasSerializer
    queryset = Fasilitas.objects.all()


class TautanKelolaViewSet(KelolaViewSet):
    serializer_class = TautanTerkaitSerializer
    queryset = TautanTerkait.objects.all()


class PesanMasukKelolaViewSet(
    mixins.ListModelMixin, mixins.RetrieveModelMixin, mixins.UpdateModelMixin,
    viewsets.GenericViewSet,
):
    permission_classes = [IsStaffUser]
    serializer_class = PesanMasukKelolaSerializer
    queryset = PesanMasuk.objects.all()
    http_method_names = ["get", "patch", "head", "options"]

    @action(detail=True, methods=["patch"], url_path="tandai-dibaca")
    def tandai_dibaca(self, request, pk=None):
        pesan = self.get_object()
        pesan.sudah_dibaca = True
        pesan.save(update_fields=["sudah_dibaca"])
        return Response(self.get_serializer(pesan).data)
