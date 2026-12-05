"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { summarizeMedia, type MediaSummary } from "../lib/media";
import { calculateStats } from "../lib/stats";
import type { ArchiveData, WrappedStats } from "../lib/types";

interface AppStateValue {
  archive: ArchiveData | null;
  username: string;
  stats: WrappedStats | null;
  setArchive: (archive: ArchiveData) => void;
  setUsername: (username: string) => void;
  clearData: () => void;
  /** Tweet kimliği → arşivdeki tweets_media dosyaları. Sadece bellekte tutulur. */
  media: Map<string, File[]>;
  addMedia: (files: File[]) => number;
  mediaSummary: MediaSummary | null;
  /** Profil fotoğrafı, veri URL'i olarak (paylaşım kartına da çizilebilsin diye). */
  avatar: string | null;
  setAvatarFile: (file: File) => void;
}

/** X arşivindeki tweets_media dosya adı: <tweetId>-<anahtar>.<uzantı> */
export const MEDIA_FILE = /^(\d{5,25})-[\w-]+\.(?:jpe?g|png|gif|webp|mp4)$/i;

const AppStateContext = createContext<AppStateValue | null>(null);

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const [archive, updateArchive] = useState<ArchiveData | null>(null);
  const [username, updateUsername] = useState("");
  const [stats, updateStats] = useState<WrappedStats | null>(null);
  const [media, updateMedia] = useState<Map<string, File[]>>(() => new Map());

  const [mediaSummary, updateMediaSummary] = useState<MediaSummary | null>(null);
  const [avatar, updateAvatar] = useState<string | null>(null);
  const setAvatarFile = useCallback((file: File) => {
    const reader = new FileReader();
    reader.onload = () => { if (typeof reader.result === "string") updateAvatar(reader.result); };
    reader.readAsDataURL(file);
  }, []);
  useEffect(() => {
    if (!media.size) return;
    let cancelled = false;
    summarizeMedia(media).then((summary) => { if (!cancelled) updateMediaSummary(summary); }).catch(() => { if (!cancelled) updateMediaSummary(null); });
    return () => { cancelled = true; };
  }, [media]);

  // Arşiv medya klasörüyle birlikte gelen profil fotoğrafını (hesap kimliğiyle başlayan dosya) bul.
  useEffect(() => {
    const accountId = archive?.account?.accountId;
    const own = accountId ? media.get(accountId) : undefined;
    if (!own?.length || avatar) return;
    setAvatarFile([...own].sort((a, b) => a.size - b.size)[0]);
  }, [archive, media, avatar, setAvatarFile]);

  const addMedia = useCallback((files: File[]) => {
    const next = new Map<string, File[]>();
    let added = 0;
    const accountId = archive?.account?.accountId;
    const profileFiles = files.filter((file) => accountId && MEDIA_FILE.exec(file.name)?.[1] === accountId).sort((a, b) => a.size - b.size);
    if (profileFiles[0]) setAvatarFile(profileFiles[0]);
    for (const file of files) {
      const id = MEDIA_FILE.exec(file.name)?.[1];
      if (!id || id === accountId) continue;
      next.set(id, [...(next.get(id) ?? []), file].sort((a, b) => Number(/\.mp4$/i.test(a.name)) - Number(/\.mp4$/i.test(b.name)) || a.name.localeCompare(b.name)));
      added++;
    }
    updateMedia((current) => new Map([...current, ...next]));
    return added;
  }, [archive, setAvatarFile]);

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
    updateMedia(new Map());
    updateMediaSummary(null);
    updateAvatar(null);
  }, []);

  const value = useMemo(() => ({ archive, username, stats, setArchive, setUsername, clearData, media, addMedia, mediaSummary, avatar, setAvatarFile }), [archive, username, stats, setArchive, setUsername, clearData, media, addMedia, mediaSummary, avatar, setAvatarFile]);
  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
}

export function useAppState() {
  const context = useContext(AppStateContext);
  if (!context) throw new Error("useAppState, AppStateProvider içinde kullanılmalı.");
  return context;
}
