import { AlertCircle, Loader2 } from "lucide-react";

export function LoadingState({ label = "Memuat data..." }: { label?: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex items-center justify-center gap-3 rounded-sm border border-stone-300 bg-white px-6 py-10 text-sm text-[#57534E]"
    >
      <Loader2 aria-hidden className="h-4 w-4 animate-spin text-[#0B4F3A] [animation-iteration-count:4]" />
      <span>{label}</span>
    </div>
  );
}

export function ErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="flex flex-col items-start justify-between gap-4 rounded-sm border border-red-300 bg-red-50 px-6 py-5 text-red-950 sm:flex-row sm:items-center"
    >
      <div className="flex items-start gap-3">
        <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-700" />
        <div>
          <p className="font-semibold">Gagal memuat informasi</p>
          <p className="mt-0.5 text-sm text-red-800">{message}</p>
        </div>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="min-h-10 shrink-0 rounded-sm border border-red-300 bg-white px-4 py-2 text-sm font-medium text-red-900 transition hover:bg-red-100"
        >
          Coba Lagi
        </button>
      )}
    </div>
  );
}

export function EmptyState({
  title = "Belum tersedia",
  description = "Informasi ini akan diperbarui setelah data resmi sekolah terverifikasi.",
}: {
  title?: string;
  description?: string;
}) {
  return (
    <div role="status" className="rounded-lg bg-soft-green px-6 py-9 sm:px-10 sm:py-12">
      <p className="font-serif text-xl font-semibold text-deep-green">{title}</p>
      <p className="mt-1 max-w-xl text-sm leading-relaxed text-[#57534E]">{description}</p>
    </div>
  );
}
