import { useEffect, useState, type ReactNode } from "react";
import { apiFetch } from "../lib/api";
import type { Profil, TautanTerkait } from "../types/api";
import { SchoolContext } from "./useSchool";

interface SchoolFetchState {
  loadedTick: number;
  profil: Profil | null;
  tautan: TautanTerkait[];
  linksFailed: boolean;
  error: string | null;
}

export function SchoolProvider({ children }: { children: ReactNode }) {
  const [tick, setTick] = useState(0);
  const [state, setState] = useState<SchoolFetchState>({
    loadedTick: -1,
    profil: null,
    tautan: [],
    linksFailed: false,
    error: null,
  });

  useEffect(() => {
    let active = true;

    Promise.all([
      apiFetch<Profil>("/api/profil/").catch(() => null),
      apiFetch<TautanTerkait[]>("/api/tautan/").catch(() => null),
    ])
      .then(([profilData, tautanData]) => {
        if (!active) return;
        setState({
          loadedTick: tick,
          profil: profilData,
          tautan: Array.isArray(tautanData) ? tautanData : [],
          linksFailed: tautanData === null,
          error: profilData ? null : "Gagal memuat profil sekolah.",
        });
      });

    return () => {
      active = false;
    };
  }, [tick]);

  const loading = state.loadedTick !== tick;

  return (
    <SchoolContext.Provider
      value={{
        profil: state.profil,
        tautan: state.tautan,
        linksFailed: state.linksFailed,
        loading,
        error: state.error,
        reload: () => setTick((t) => t + 1),
      }}
    >
      {children}
    </SchoolContext.Provider>
  );
}
