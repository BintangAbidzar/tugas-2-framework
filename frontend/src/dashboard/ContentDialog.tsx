import { Fragment, useEffect, useRef, useState, type FormEvent } from "react";
import { X, Eye, Pencil, Save, MailCheck, Trash2 } from "lucide-react";
import { formatTanggalWaktu } from "../lib/format";
import { ApiError, authFetch } from "../lib/api";
import {
  sections,
  jakartaInput,
  type RecordData,
  type Field,
} from "./resources";

export type ModalState = {
  section: string;
  mode: "edit" | "create" | "delete" | "read";
  record?: RecordData;
};
type Props = {
  modal: ModalState;
  close: () => void;
  changed: (message: string) => void;
  authError: (error: unknown) => boolean;
};
const profileGroups: Record<string, string> = {
  nama: "Identitas",
  tagline: "Profil dan sambutan",
  alamat: "Kontak dan lokasi",
  label_angka_1: "Statistik beranda",
  jumlah_guru: "Data sekolah",
  gambar_utama: "Gambar dan sumber",
};
export function ContentDialog({ modal, close, changed, authError }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const section = sections[modal.section];
  const row = modal.record;
  const [initialValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      section.fields.map((f) => {
        const existing = row?.[f.key];
        if (f.type === "datetime-local")
          return [f.key, jakartaInput(existing ? String(existing) : undefined)];
        if (f.type === "checkbox") return [f.key, String(Boolean(existing))];
        const initial =
          f.key === "urutan"
            ? 1
            : modal.section === "ekstrakurikuler" && f.key === "kategori"
              ? "Ekstrakurikuler"
              : f.choices?.[0];
        return [f.key, String(existing ?? initial ?? "")];
      }),
    ),
  );
  const [values, setValues] = useState(initialValues);
  const [upload, setUpload] = useState<File>();
  const [previewUrl, setPreviewUrl] = useState("");
  const [preview, setPreview] = useState(false);
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [notice, setNotice] = useState("");
  const [saving, setSaving] = useState(false);
  const fileField = section.fields.find((f) => f.type === "file");
  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);
  useEffect(() => {
    if (previewUrl) return () => URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);
  useEffect(() => {
    if (notice) {
      const invalid = ref.current?.querySelector<HTMLElement>(
        '[aria-invalid="true"]',
      );
      if (invalid) invalid.focus();
      else
        ref.current
          ?.querySelector(".cm-alert")
          ?.scrollIntoView({ block: "nearest" });
    }
  }, [notice, errors]);
  const title = String(row?.[section.title] ?? section.label);
  async function save(event: FormEvent) {
    event.preventDefault();
    if (saving || preview) return;
    const isMessage = modal.mode === "read",
      deleting = modal.mode === "delete";
    if (upload && fileField && upload.size > 4 * 1024 * 1024) {
      setErrors({ [fileField.key]: ["Ukuran gambar maksimal 4 MB."] });
      setNotice("Pilih gambar yang lebih kecil.");
      return;
    }
    setSaving(true);
    setErrors({});
    setNotice("");
    const body = new FormData();
    if (!deleting && !isMessage) {
      for (const f of section.fields) {
        if (f.type === "file") {
          if (upload) body.append(f.key, upload);
          continue;
        }
        const val = values[f.key];
        if (row && val === initialValues[f.key]) continue;
        if (!row && val === "") continue;
        body.append(
          f.key,
          f.type === "datetime-local" && val ? val + "+07:00" : val,
        );
      }
    }
    const endpoint = "/api/kelola/" + section.endpoint + "/";
    const single = modal.section === "profil";
    const url = isMessage
      ? endpoint + row!.id + "/tandai-dibaca/"
      : row && !single
        ? endpoint + row.id + "/"
        : endpoint;
    try {
      await authFetch(url, {
        method: deleting ? "DELETE" : row ? "PATCH" : "POST",
        body: deleting || isMessage ? undefined : body,
      });
      changed(
        isMessage
          ? "Pesan ditandai sudah dibaca."
          : deleting
            ? "Konten dihapus."
            : "Perubahan tersimpan.",
      );
    } catch (error) {
      if (authError(error)) return;
      if (error instanceof ApiError) setErrors(error.fieldErrors);
      setNotice(
        error instanceof Error ? error.message : "Perubahan gagal disimpan.",
      );
    } finally {
      setSaving(false);
    }
  }
  function input(f: Field) {
    const id = "cm-" + f.key;
    const props = {
      id,
      name: f.key,
      required: f.required,
      value: values[f.key],
      "aria-invalid": Boolean(errors[f.key]),
      "aria-describedby": errors[f.key] ? id + "-error" : undefined,
      onChange: (
        e: React.ChangeEvent<
          HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
        >,
      ) => setValues({ ...values, [f.key]: e.target.value }),
    };
    if (f.type === "file")
      return (
        <>
          <input
            id={id}
            name={f.key}
            aria-invalid={Boolean(errors[f.key])}
            aria-describedby={errors[f.key] ? id + "-error" : undefined}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            onChange={(e) => {
              const file = e.target.files?.[0];
              setUpload(file);
              setPreviewUrl(file ? URL.createObjectURL(file) : "");
            }}
          />
          <small>JPEG, PNG, WebP atau AVIF hingga 4 MB.</small>
          {(previewUrl || row?.[f.key]) && (
            <img
              className="cm-image-preview"
              src={String(previewUrl || row?.[f.key])}
              alt="Pratinjau gambar"
            />
          )}
        </>
      );
    if (f.type === "checkbox")
      return (
        <input
          id={id}
          type="checkbox"
          checked={values[f.key] === "true"}
          onChange={(e) =>
            setValues({ ...values, [f.key]: String(e.target.checked) })
          }
        />
      );
    if (f.type === "textarea")
      return <textarea {...props} rows={f.key === "isi" ? 8 : 3} />;
    if (f.type === "select")
      return (
        <select {...props}>
          {f.choices?.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      );
    return (
      <input
        {...props}
        type={f.type}
        min={f.type === "number" ? 0 : undefined}
      />
    );
  }
  const articleImage = previewUrl || (fileField && row?.[fileField.key]);
  return (
    <dialog
      className="cm-dialog"
      ref={ref}
      aria-labelledby="cm-dialog-title"
      onCancel={(e) => {
        if (saving) e.preventDefault();
        else close();
      }}
    >
      <form onSubmit={save}>
        <header>
          <div>
            <small>{section.label}</small>
            <h2 id="cm-dialog-title">
              {modal.mode === "delete"
                ? "Hapus konten?"
                : modal.mode === "read"
                  ? "Baca pesan"
                  : modal.mode === "edit"
                    ? "Sunting konten"
                    : "Tambah konten"}
            </h2>
          </div>
          <button
            className="cm-icon"
            type="button"
            disabled={saving}
            aria-label="Tutup"
            onClick={close}
          >
            <X size={20} />
          </button>
        </header>
        <div className="cm-dialog-scroll">
          {modal.mode === "delete" ? (
            <p>
              Hapus <strong>{title}</strong> dari portal sekolah?
            </p>
          ) : modal.mode === "read" ? (
            <article>
              <h3>{title}</h3>
              <p>
                {String(row?.nama)} · {String(row?.email)}
              </p>
              <time>{formatTanggalWaktu(String(row?.waktu_kirim))} WIB</time>
              <p className="cm-pre">{String(row?.pesan)}</p>
            </article>
          ) : (
            <>
              {modal.section === "berita" && (
                <button
                  type="button"
                  className="cm-quiet"
                  onClick={() => setPreview(!preview)}
                >
                  {preview ? <Pencil size={16} /> : <Eye size={16} />}{" "}
                  {preview ? "Kembali ke formulir" : "Pratinjau berita"}
                </button>
              )}
              {preview && (
                <article className="cm-preview">
                  {articleImage && (
                    <img src={String(articleImage)} alt="Sampul berita" />
                  )}
                  <h2>{values.judul || "Judul berita"}</h2>
                  <strong>{values.ringkasan}</strong>
                  <p className="cm-pre">{values.isi}</p>
                </article>
              )}
              <div className="cm-fields" hidden={preview}>
                {section.fields.map((f) => (
                  <Fragment key={f.key}>
                    {modal.section === "profil" && profileGroups[f.key] && (
                      <h3 className="cm-field-group">{profileGroups[f.key]}</h3>
                    )}
                    <div
                      className={
                        "cm-field " +
                        (["textarea", "file"].includes(f.type) ? "cm-wide" : "")
                      }
                    >
                      <label htmlFor={"cm-" + f.key}>
                        {f.label}
                        {f.required && " *"}
                      </label>
                      {input(f)}
                      {errors[f.key] && (
                        <small role="alert" id={"cm-" + f.key + "-error"}>
                          {errors[f.key].join(" ")}
                        </small>
                      )}
                    </div>
                  </Fragment>
                ))}
              </div>
            </>
          )}
          {notice && (
            <p className="cm-alert" role="alert">
              {notice} {errors.non_field_errors?.join(" ")}
            </p>
          )}
        </div>
        <footer>
          <button
            className="cm-quiet"
            type="button"
            disabled={saving}
            onClick={close}
          >
            Tutup
          </button>
          {!(modal.mode === "read" && row?.sudah_dibaca) && (
            <button
              type="submit"
              className={modal.mode === "delete" ? "cm-danger" : "cm-primary"}
              disabled={saving || preview}
            >
              {modal.mode === "delete" ? (
                <Trash2 size={16} />
              ) : modal.mode === "read" ? (
                <MailCheck size={16} />
              ) : (
                <Save size={16} />
              )}
              {saving
                ? "Menyimpan…"
                : modal.mode === "delete"
                  ? "Hapus konten"
                  : modal.mode === "read"
                    ? "Tandai sudah dibaca"
                    : "Simpan"}
            </button>
          )}
        </footer>
      </form>
    </dialog>
  );
}
