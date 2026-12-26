from django.utils import timezone
from rest_framework import filters, generics, mixins, status, viewsets
from rest_framework.decorators import action
from rest_framework.pagination import PageNumberPagination
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.views import APIView

from .models import Agenda, Berita, Layanan, Pengurus, PesanMasuk, Profil, TautanTerkait
from .permissions import IsStaffUser
from .serializers import (
    AgendaSerializer,
    BeritaKelolaSerializer,
    BeritaPublikSerializer,
    LayananSerializer,
    PengurusSerializer,
    PesanMasukKelolaSerializer,
    PesanMasukSerializer,
    ProfilSerializer,
    TautanTerkaitSerializer,
)


class BeritaPagination(PageNumberPagination):
    page_size = 6


class ProfilDetailView(APIView):
    permission_classes = [AllowAny]
    serializer_class = ProfilSerializer

    def get(self, request):
        profil = Profil.objects.first()
        if profil is None:
            return Response(
                {"detail": "Profil sekolah belum tersedia."},
                status=status.HTTP_404_NOT_FOUND,
            )
        serializer = ProfilSerializer(profil, context={"request": request})
        return Response(serializer.data)


class PengurusListView(generics.ListAPIView):
    permission_classes = [AllowAny]
    serializer_class = PengurusSerializer
    queryset = Pengurus.objects.all().order_by("urutan", "id")


class LayananListView(generics.ListAPIView):
    permission_classes = [AllowAny]
    serializer_class = LayananSerializer
    queryset = Layanan.objects.all().order_by("urutan", "id")


class LayananDetailView(generics.RetrieveAPIView):
    permission_classes = [AllowAny]
    serializer_class = LayananSerializer
    queryset = Layanan.objects.all()
    lookup_field = "slug"


class BeritaListView(generics.ListAPIView):
    permission_classes = [AllowAny]
    serializer_class = BeritaPublikSerializer
    pagination_class = BeritaPagination
    filter_backends = [filters.SearchFilter]
    search_fields = ["judul", "isi"]

    def get_queryset(self):
        return Berita.objects.terbit().order_by("-tanggal_terbit", "-id")


class BeritaDetailView(generics.RetrieveAPIView):
    permission_classes = [AllowAny]
    serializer_class = BeritaPublikSerializer
    lookup_field = "slug"

    def get_queryset(self):
        return Berita.objects.terbit()


class AgendaListView(generics.ListAPIView):
    permission_classes = [AllowAny]
    serializer_class = AgendaSerializer

    def get_queryset(self):
        waktu = self.request.query_params.get("waktu")
        now = timezone.now()
        if waktu == "akan-datang":
            return Agenda.objects.filter(waktu_mulai__gte=now).order_by("waktu_mulai", "id")
        if waktu == "selesai":
            return Agenda.objects.filter(waktu_mulai__lt=now).order_by("-waktu_mulai", "-id")
        return Agenda.objects.all().order_by("waktu_mulai", "id")


class TautanTerkaitListView(generics.ListAPIView):
    permission_classes = [AllowAny]
    serializer_class = TautanTerkaitSerializer
    queryset = TautanTerkait.objects.all().order_by("urutan", "id")


class PesanMasukCreateView(generics.CreateAPIView):
    permission_classes = [AllowAny]
    serializer_class = PesanMasukSerializer
    queryset = PesanMasuk.objects.all()
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "pesan"


class BeritaKelolaViewSet(viewsets.ModelViewSet):
    permission_classes = [IsStaffUser]
    serializer_class = BeritaKelolaSerializer
    queryset = Berita.objects.all().order_by("-tanggal_terbit", "-id")
    parser_classes = [MultiPartParser, FormParser, JSONParser]


class PesanMasukKelolaViewSet(
    mixins.ListModelMixin,
    mixins.RetrieveModelMixin,
    mixins.UpdateModelMixin,
    viewsets.GenericViewSet,
):
    permission_classes = [IsStaffUser]
    serializer_class = PesanMasukKelolaSerializer
    queryset = PesanMasuk.objects.all().order_by("-waktu_kirim", "-id")
    http_method_names = ["get", "patch", "head", "options"]

    @action(detail=True, methods=["patch"], url_path="tandai-dibaca")
    def tandai_dibaca(self, request, pk=None):
        pesan = self.get_object()
        pesan.sudah_dibaca = True
        pesan.save(update_fields=["sudah_dibaca"])
        serializer = self.get_serializer(pesan)
        return Response(serializer.data)
