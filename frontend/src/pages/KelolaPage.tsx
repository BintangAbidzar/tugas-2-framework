import {
  Check,
  Edit3,
  LogOut,
  Mail,
  Newspaper,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { EmptyState, ErrorState, LoadingState } from "../components/StateBlocks";
import { useDocumentMeta } from "../hooks/useDocumentMeta";
import { ApiError, authFetch, clearTokens, getAccessToken } from "../lib/api";
import { formatTanggal, formatTanggalWaktu, toDatetimeLocalValue } from "../lib/format";
import type { Berita, PesanMasuk } from "../types/api";

const MAX_FILE_BYTES = 4 * 1024 * 1024;

interface BeritaFormState {
  judul: string;
  ringkasan: string;
  isi: string;
  tanggal_terbit: string;
  status_terbit: "draf" | "terbit";
}

interface KelolaDataState {
  loadedTick: number;
  beritaList: Berita[];
  pesanList: PesanMasuk[];
  error: string | null;
}

function emptyBeritaForm(): BeritaFormState {
  return {
    judul: "",
    ringkasan: "",
    isi: "",
    tanggal_terbit: toDatetimeLocalValue(),
    status_terbit: "draf",
  };
}

export function KelolaPage() {
  const navigate = useNavigate();
  const hasToken = Boolean(getAccessToken());

  const [tab, setTab] = useState<"berita" | "pesan">("berita");
  const [tick, setTick] = useState(0);
  const [dataState, setDataState] = useState<KelolaDataState>({
    loadedTick: -1,
    beritaList: [],
    pesanList: [],
    error: null,
  });

  const [modalOpen, setModalOpen] = useState(false);
  const editor = useRef<HTMLDialogElement>(null);
  const [editingBerita, setEditingBerita] = useState<Berita | null>(null);
  const [form, setForm] = useState<BeritaFormState>(emptyBeritaForm());
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useDocumentMeta(
    "Ruang Staf | SD Muhammadiyah 19 Kemlayan",
    "Dashboard pengurus untuk mengelola berita dan pesan masuk.",
  );

  const handleUnauthorized = useCallback(
    (err: unknown) => {
      if (err instanceof ApiError && err.status === 401) {
        clearTokens();
        navigate("/masuk", { replace: true });
        return true;
      }
      return false;
    },
    [navigate],
  );

  useEffect(() => {
    if (!hasToken) return;

    let active = true;

    Promise.all([
      authFetch<Berita[]>("/api/kelola/berita/"),
      authFetch<PesanMasuk[]>("/api/kelola/pesan/"),
    ])
      .then(([beritaRes, pesanRes]) => {
        if (!active) return;
        setDataState({
          loadedTick: tick,
          beritaList: beritaRes,
          pesanList: pesanRes,
          error: null,
        });
      })
      .catch((err) => {
        if (!active) return;
        if (handleUnauthorized(err)) return;
        setDataState({
          loadedTick: tick,
          beritaList: [],
          pesanList: [],
          error: err instanceof Error ? err.message : "Gagal memuat data dashboard.",
        });
      });

    return () => {
      active = false;
    };
  }, [hasToken, tick, handleUnauthorized]);

  useEffect(() => {
    const dialog = editor.current;
    if (!modalOpen || !dialog) return;
    dialog.showModal();
    return () => dialog.close();
  }, [modalOpen]);

  if (!hasToken) {
    return <Navigate to="/masuk" replace />;
  }

  const loading = dataState.loadedTick !== tick;

  const handleLogout = () => {
    clearTokens();
    navigate("/masuk", { replace: true });
  };

  const openCreateModal = () => {
    setEditingBerita(null);
    setForm(emptyBeritaForm());
    setSelectedFile(null);
    setFileError(null);
    setFormError(null);
    setModalOpen(true);
  };

  const openEditModal = (item: Berita) => {
    setEditingBerita(item);
    setForm({
      judul: item.judul,
      ringkasan: item.ringkasan,
      isi: item.isi,
      tanggal_terbit: toDatetimeLocalValue(item.tanggal_terbit),
      status_terbit: item.status_terbit,
    });
    setSelectedFile(null);
    setFileError(null);
    setFormError(null);
    setModalOpen(true);
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    setFileError(null);
    const file = e.target.files?.[0] || null;
    if (file && file.size > MAX_FILE_BYTES) {
      setFileError("Ukuran file gambar melebihi batas maksimal 4 MB.");
      setSelectedFile(null);
      e.target.value = "";
      return;
    }
    setSelectedFile(file);
  };

  const handleSaveBerita = async (e: FormEvent) => {
    e.preventDefault();
    if (fileError) return;

    setSaving(true);
    setFormError(null);

    const payload = new FormData();
    payload.append("judul", form.judul);
    payload.append("ringkasan", form.ringkasan);
    payload.append("isi", form.isi);
    payload.append("status_terbit", form.status_terbit);
    if (form.tanggal_terbit) {
      payload.append("tanggal_terbit", new Date(form.tanggal_terbit).toISOString());
    }
    if (selectedFile) {
      payload.append("gambar_sampul", selectedFile);
    }

    try {
      if (editingBerita) {
        await authFetch<Berita>(`/api/kelola/berita/${editingBerita.id}/`, {
          method: "PATCH",
          body: payload,
        });
      } else {
        await authFetch<Berita>("/api/kelola/berita/", {
          method: "POST",
          body: payload,
        });
      }
      setModalOpen(false);
      setTick((t) => t + 1);
    } catch (err) {
      if (handleUnauthorized(err)) return;
      if (err instanceof ApiError && Object.keys(err.fieldErrors).length > 0) {
        const summary = Object.entries(err.fieldErrors)
          .map(([k, v]) => `${k}: ${v.join(" ")}`)
          .join(" | ");
        setFormError(summary);
      } else {
        setFormError(err instanceof Error ? err.message : "Gagal menyimpan berita.");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteBerita = async (item: Berita) => {
    if (!window.confirm(`Hapus berita "${item.judul}"?`)) return;
    try {
      await authFetch<void>(`/api/kelola/berita/${item.id}/`, {
        method: "DELETE",
      });
      setTick((t) => t + 1);
    } catch (err) {
      if (handleUnauthorized(err)) return;
      setDataState((prev) => ({
        ...prev,
        error: err instanceof Error ? err.message : "Gagal menghapus berita.",
      }));
    }
  };

  const handleMarkRead = async (pesan: PesanMasuk) => {
    try {
      const updated = await authFetch<PesanMasuk>(
        `/api/kelola/pesan/${pesan.id}/tandai-dibaca/`,
        {
          method: "PATCH",
          body: JSON.stringify({}),
        },
      );
      setDataState((prev) => ({
        ...prev,
        pesanList: prev.pesanList.map((item) => (item.id === updated.id ? updated : item)),
      }));
    } catch (err) {
      if (handleUnauthorized(err)) return;
      setDataState((prev) => ({
        ...prev,
        error: err instanceof Error ? err.message : "Gagal memperbarui status pesan.",
      }));
    }
  };

  const unreadCount = dataState.pesanList.filter((p) => !p.sudah_dibaca).length;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <header className="mb-8 flex flex-col justify-between gap-4 border-b border-stone-300 pb-6 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-serif text-3xl font-bold tracking-tight text-[#1C1917]">
            Ruang Staf
          </h1>
          <p className="mt-1 text-sm text-[#57534E]">
            Kelola berita, draf, dan pesan masuk SD Muhammadiyah 19 Kemlayan.
          </p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex min-h-10 items-center gap-2 self-start rounded-sm border border-stone-300 bg-white px-4 py-2 text-sm font-semibold text-[#1C1917] transition hover:bg-[#F3EFEA]"
        >
          <LogOut className="h-4 w-4" />
          <span>Keluar</span>
        </button>
      </header>

      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div
          role="group"
          aria-label="Bagian dashboard"
          className="inline-flex rounded-sm border border-stone-300 bg-white p-1"
        >
          <button
            type="button"
            aria-pressed={tab === "berita"}
            onClick={() => setTab("berita")}
            className={`inline-flex min-h-10 items-center gap-2 rounded-sm px-4 py-2 text-sm font-semibold tabular-nums transition ${
              tab === "berita" ? "bg-[#0B4F3A] text-[#FAF8F5]" : "text-[#57534E] hover:text-[#1C1917]"
            }`}
          >
            <Newspaper className="h-4 w-4" />
            <span>Berita ({dataState.beritaList.length})</span>
          </button>
          <button
            type="button"
            aria-pressed={tab === "pesan"}
            onClick={() => setTab("pesan")}
            className={`inline-flex min-h-10 items-center gap-2 rounded-sm px-4 py-2 text-sm font-semibold tabular-nums transition ${
              tab === "pesan" ? "bg-[#0B4F3A] text-[#FAF8F5]" : "text-[#57534E] hover:text-[#1C1917]"
            }`}
          >
            <Mail className="h-4 w-4" />
            <span>
              Pesan Masuk ({dataState.pesanList.length}
              {unreadCount > 0 ? ` · ${unreadCount} baru` : ""})
            </span>
          </button>
        </div>

        {tab === "berita" && (
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex min-h-11 items-center gap-2 rounded-sm bg-[#0B4F3A] px-4 py-2.5 text-sm font-semibold text-[#FAF8F5] transition hover:bg-[#083D2D]"
          >
            <Plus className="h-4 w-4" />
            <span>Tambah Berita</span>
          </button>
        )}
      </div>

      {loading ? (
        <LoadingState label="Memuat data dashboard..." />
      ) : dataState.error ? (
        <ErrorState message={dataState.error} onRetry={() => setTick((t) => t + 1)} />
      ) : tab === "berita" ? (
        dataState.beritaList.length === 0 ? (
          <EmptyState
            title="Belum ada berita"
            description="Klik tombol Tambah Berita untuk membuat draf atau menerbitkan berita baru."
          />
        ) : (
          <div className="overflow-x-auto rounded-sm border border-stone-300 bg-white">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-stone-300 bg-[#F3EFEA] text-[11px] font-medium tracking-wider text-[#57534E] uppercase">
                  <th className="px-5 py-3">Judul</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Tanggal Terbit</th>
                  <th className="px-5 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200">
                {dataState.beritaList.map((item) => (
                  <tr key={item.id} className="hover:bg-[#FAF8F5]">
                    <td className="px-5 py-4">
                      <p className="font-serif text-base font-bold text-[#1C1917]">{item.judul}</p>
                      <p className="mt-1 line-clamp-1 text-xs text-[#57534E]">
                        {item.ringkasan}
                      </p>
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-sm border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                          item.status_terbit === "terbit"
                            ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                            : "border-amber-200 bg-amber-50 text-amber-900"
                        }`}
                      >
                        {item.status_terbit === "terbit" ? "Terbit" : "Draf"}
                      </span>
                    </td>
                    <td className="px-5 py-4 font-mono text-xs text-[#57534E] tabular-nums">
                      {formatTanggal(item.tanggal_terbit)}
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => openEditModal(item)}
                          className="inline-flex min-h-9 items-center gap-1 rounded-sm border border-stone-300 px-3 py-1.5 text-xs font-medium text-[#1C1917] hover:bg-[#F3EFEA]"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteBerita(item)}
                          className="inline-flex min-h-9 items-center gap-1 rounded-sm border border-red-200 px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Hapus</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      ) : dataState.pesanList.length === 0 ? (
        <EmptyState
          title="Belum ada pesan masuk"
          description="Pesan yang dikirim melalui halaman Kontak akan tampil di sini."
        />
      ) : (
        <div className="space-y-6">
          {dataState.pesanList.map((item) => (
            <div
              key={item.id}
              className="rounded-sm border border-stone-300 bg-white p-6"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-3">
                    <span
                      className={`inline-flex rounded-sm border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                        item.sudah_dibaca
                          ? "border-stone-200 bg-stone-50 text-stone-600"
                          : "border-amber-200 bg-amber-50 text-amber-900"
                      }`}
                    >
                      {item.sudah_dibaca ? "Sudah Dibaca" : "Belum Dibaca"}
                    </span>
                    <span className="font-mono text-xs text-[#57534E] tabular-nums">
                      {formatTanggalWaktu(item.waktu_kirim)}
                    </span>
                  </div>
                  <h2 className="mt-3 font-serif text-xl font-bold text-[#1C1917]">
                    {item.subjek}
                  </h2>
                  <p className="mt-1 text-xs text-[#57534E]">
                    Dari: <strong className="text-[#1C1917]">{item.nama}</strong> ({item.email})
                  </p>
                </div>

                {!item.sudah_dibaca && (
                  <button
                    type="button"
                    onClick={() => handleMarkRead(item)}
                    className="inline-flex min-h-10 items-center gap-1.5 rounded-sm bg-[#0B4F3A] px-4 py-2 text-xs font-semibold text-[#FAF8F5] transition hover:bg-[#083D2D]"
                  >
                    <Check className="h-3.5 w-3.5" />
                    <span>Tandai Sudah Dibaca</span>
                  </button>
                )}
              </div>
              <p className="mt-5 whitespace-pre-line border-t border-stone-200 pt-5 text-sm leading-relaxed text-[#1C1917]">
                {item.pesan}
              </p>
            </div>
          ))}
        </div>
      )}

      <dialog
          ref={editor}
          onCancel={() => setModalOpen(false)}
          aria-labelledby="modal-berita-title"
          className="m-auto w-[calc(100%-2rem)] max-w-2xl rounded-lg backdrop:bg-black/60"
        >
        {modalOpen && (
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-sm border border-stone-300 bg-white p-6 sm:p-8">
            <div className="flex items-center justify-between border-b border-stone-200 pb-4">
              <h2 id="modal-berita-title" className="font-serif text-2xl font-bold text-[#1C1917]">
                {editingBerita ? "Edit Berita" : "Tambah Berita Baru"}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-sm text-[#57534E] transition hover:bg-[#F3EFEA] hover:text-[#1C1917]"
                aria-label="Tutup modal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {formError && (
              <div
                role="alert"
                className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
              >
                {formError}
              </div>
            )}

            <form onSubmit={handleSaveBerita} className="mt-5 space-y-4">
              <div>
                <label htmlFor="berita-judul" className="block text-sm font-semibold text-[#1A2421]">
                  Judul
                </label>
                <input
                  id="berita-judul"
                  type="text"
                  required
                  value={form.judul}
                  onChange={(e) => setForm((f) => ({ ...f, judul: e.target.value }))}
                  className="mt-1 min-h-11 w-full rounded-lg border border-[#CBD4CE] px-3.5 py-2 text-sm text-[#1A2421] focus:border-[#0B4F3A]"
                />
              </div>

              <div>
                <label
                  htmlFor="berita-ringkasan"
                  className="block text-sm font-semibold text-[#1A2421]"
                >
                  Ringkasan
                </label>
                <textarea
                  id="berita-ringkasan"
                  rows={2}
                  required
                  value={form.ringkasan}
                  onChange={(e) => setForm((f) => ({ ...f, ringkasan: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-[#CBD4CE] px-3.5 py-2 text-sm text-[#1A2421] focus:border-[#0B4F3A]"
                />
              </div>

              <div>
                <label htmlFor="berita-isi" className="block text-sm font-semibold text-[#1A2421]">
                  Isi Berita
                </label>
                <textarea
                  id="berita-isi"
                  rows={5}
                  required
                  value={form.isi}
                  onChange={(e) => setForm((f) => ({ ...f, isi: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-[#CBD4CE] px-3.5 py-2 text-sm text-[#1A2421] focus:border-[#0B4F3A]"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="berita-tanggal"
                    className="block text-sm font-semibold text-[#1A2421]"
                  >
                    Tanggal Terbit
                  </label>
                  <input
                    id="berita-tanggal"
                    type="datetime-local"
                    required
                    value={form.tanggal_terbit}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, tanggal_terbit: e.target.value }))
                    }
                    className="mt-1 min-h-11 w-full rounded-lg border border-[#CBD4CE] px-3.5 py-2 text-sm text-[#1A2421] focus:border-[#0B4F3A]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="berita-status"
                    className="block text-sm font-semibold text-[#1A2421]"
                  >
                    Status
                  </label>
                  <select
                    id="berita-status"
                    value={form.status_terbit}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        status_terbit: e.target.value as "draf" | "terbit",
                      }))
                    }
                    className="mt-1 min-h-11 w-full rounded-lg border border-[#CBD4CE] px-3.5 py-2 text-sm text-[#1A2421] focus:border-[#0B4F3A]"
                  >
                    <option value="draf">Draf</option>
                    <option value="terbit">Terbit</option>
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="berita-gambar"
                  className="block text-sm font-semibold text-[#1A2421]"
                >
                  Gambar Sampul (Opsional, maks. 4 MB)
                </label>
                <input
                  id="berita-gambar"
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="mt-1 block w-full text-sm text-[#4A5853] file:mr-3 file:min-h-10 file:rounded-lg file:border-0 file:bg-[#0B4F3A]/10 file:px-3.5 file:py-2 file:text-xs file:font-semibold file:text-[#0B4F3A]"
                />
                {fileError && (
                  <p className="mt-1.5 text-xs font-medium text-red-700">{fileError}</p>
                )}
              </div>

              <div className="flex justify-end gap-3 border-t border-[#E2E6E3] pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="min-h-10 rounded-lg border border-[#CBD4CE] px-4 py-2 text-sm font-semibold text-[#1A2421] hover:bg-[#F0F2F0]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving || Boolean(fileError)}
                  className="min-h-10 rounded-lg bg-[#0B4F3A] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#063526] disabled:opacity-60"
                >
                  {saving ? "Menyimpan..." : "Simpan"}
                </button>
              </div>
            </form>
          </div>
        )}
      </dialog>
    </div>
  );
}
