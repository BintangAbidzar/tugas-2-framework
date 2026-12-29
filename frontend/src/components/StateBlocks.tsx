import { AlertCircle, CalendarDays } from "lucide-react";
import type { ReactNode } from "react";

export function LoadingState({
  label = "Memuat informasi…",
}: {
  label?: string;
}) {
  return (
    <div className="pub-loading" role="status">
      <span aria-hidden />
      <span aria-hidden />
      <b>{label}</b>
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
    <div className="pub-error" role="alert">
      <AlertCircle size={19} />
      <div>
        <strong>Informasi gagal dimuat.</strong>
        <p>{message}</p>
        {onRetry && (
          <button type="button" onClick={onRetry}>
            Coba lagi
          </button>
        )}
      </div>
    </div>
  );
}
export function EmptyState({
  title = "Informasi belum tersedia.",
  description,
}: {
  title?: string;
  description?: string;
}) {
  return (
    <div className="pub-empty" role="status">
      <CalendarDays aria-hidden size={22} />
      <div>
        <strong>{title}</strong>
        {description && <p>{description}</p>}
      </div>
    </div>
  );
}
interface Result<T> {
  data?: T;
  loading: boolean;
  error?: Error;
  retry: () => void;
}
export function ResultBlock<T>({
  result,
  children,
}: {
  result: Result<T>;
  children: (data: T) => ReactNode;
}) {
  if (result.loading) return <LoadingState />;
  if (result.error || result.data === undefined)
    return (
      <ErrorState
        message="Periksa koneksi Anda dan muat kembali bagian ini."
        onRetry={result.retry}
      />
    );
  return children(result.data);
}
