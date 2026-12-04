"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { calculateStats } from "../lib/stats";
import type { ArchiveData, WrappedStats } from "../lib/types";

interface AppStateValue {
  archive: ArchiveData | null;
  username: string;
  stats: WrappedStats | null;
  setArchive: (archive: ArchiveData) => void;
  setUsername: (username: string) => void;
  clearData: () => void;
}

const AppStateContext = createContext<AppStateValue | null>(null);

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const [archive, updateArchive] = useState<ArchiveData | null>(null);
  const [username, updateUsername] = useState("");
  const [stats, updateStats] = useState<WrappedStats | null>(null);

  const setArchive = useCallback((next: ArchiveData) => {
    const nextUsername = next.account?.username ?? "";
    updateArchive(next);
    updateUsername(nextUsername);
    updateStats(nextUsername ? calculateStats(next.tweets, { username: nextUsername, accountId: next.account?.accountId }, next.likes) : null);
  }, []);

  const setUsername = useCallback((value: string) => {
    const clean = value.trim().replace(/^@/, "");
    updateUsername(clean);
    updateStats(archive ? calculateStats(archive.tweets, { username: clean, accountId: archive.account?.accountId }, archive.likes) : null);
  }, [archive]);

  const clearData = useCallback(() => {
    updateArchive(null);
    updateUsername("");
    updateStats(null);
  }, []);

  const value = useMemo(() => ({ archive, username, stats, setArchive, setUsername, clearData }), [archive, username, stats, setArchive, setUsername, clearData]);
  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
}

export function useAppState() {
  const context = useContext(AppStateContext);
  if (!context) throw new Error("useAppState, AppStateProvider içinde kullanılmalı.");
  return context;
}
