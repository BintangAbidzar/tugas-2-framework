import { createContext, useContext } from "react";
import type { Profil, TautanTerkait } from "../types/api";

export interface SchoolContextValue {
  profil: Profil | null;
  tautan: TautanTerkait[];
  loading: boolean;
  linksFailed: boolean;
  error: string | null;
  reload: () => void;
}

export const SchoolContext = createContext<SchoolContextValue | undefined>(undefined);

export function useSchool(): SchoolContextValue {
  const ctx = useContext(SchoolContext);
  if (!ctx) {
    throw new Error("useSchool harus dipakai di dalam SchoolProvider.");
  }
  return ctx;
}
