import type { ArchiveAccount, ArchiveData, ArchiveTweet } from "./types";

type AnyRecord = Record<string, unknown>;
const record = (value: unknown): AnyRecord => (value && typeof value === "object" ? value as AnyRecord : {});
const string = (value: unknown): string => typeof value === "string" || typeof value === "number" ? String(value) : "";
const numeric = (value: unknown): number => {
  const parsed = Number(value ?? 0);
  return Number.isFinite(parsed) ? parsed : 0;
};

export function parseArchiveJs(source: string): unknown[] {
  const clean = source.replace(/^\uFEFF/, "");
  if (!clean.startsWith("window.YTD.")) {
    throw new Error("Bu bir X arşiv dosyası değil gibi görünüyor. Dosya window.YTD. ile başlamalı.");
  }
  const equals = clean.indexOf("=");
  if (equals < 0) throw new Error("Bu bir X arşiv dosyası değil gibi görünüyor. Beklenen dosyada '=' işaretli arşiv başlığı bulunamadı.");
  let parsed: unknown;
  try {
    parsed = JSON.parse(clean.slice(equals + 1).trim().replace(/;\s*$/, ""));
  } catch {
    throw new Error("Dosya okunamadı. X arşivindeki .js dosyasını seçtiğinden emin ol.");
  }
  if (!Array.isArray(parsed)) throw new Error("Arşiv dosyasının içeriği beklenen liste biçiminde değil.");
  return parsed;
}

export function normalizeTweet(item: unknown): ArchiveTweet | null {
  const tweet = record(record(item).tweet ?? item);
  const id = string(tweet.id_str ?? tweet.id);
  if (!id) return null;
  const entities = record(tweet.entities);
  const extended = record(tweet.extended_entities);
  const edit = record(tweet.edit_info);
  const initial = record(edit.initial);
  const editIds = Array.isArray(initial.editTweetIds) ? initial.editTweetIds.map(string).filter(Boolean) : [];
  const viewValue = tweet.impression_count ?? tweet.impression ?? tweet.view ?? tweet.views;
  const viewRecord = record(viewValue);
  const views = numeric(viewRecord.count ?? viewValue);
  return {
    id,
    createdAt: string(tweet.created_at),
    text: string(tweet.full_text ?? tweet.text),
    favoriteCount: numeric(tweet.favorite_count),
    retweetCount: numeric(tweet.retweet_count),
    replyToStatusId: string(tweet.in_reply_to_status_id_str) || undefined,
    replyToUserId: string(tweet.in_reply_to_user_id_str) || undefined,
    replyToScreenName: string(tweet.in_reply_to_screen_name) || undefined,
    hashtags: Array.isArray(entities.hashtags) ? entities.hashtags.map((h) => string(record(h).text)).filter(Boolean) : [],
    mentions: Array.isArray(entities.user_mentions) ? entities.user_mentions.map((m) => ({ screenName: string(record(m).screen_name), id: string(record(m).id_str) || undefined })).filter((m) => m.screenName) : [],
    urls: Array.isArray(entities.urls) ? entities.urls.map((u) => string(record(u).expanded_url)).filter(Boolean) : [],
    mediaTypes: Array.isArray(extended.media) ? extended.media.map((m) => string(record(m).type)).filter(Boolean) : [],
    editGroupId: editIds.length ? editIds[0] : undefined,
    views: viewValue === undefined ? undefined : views,
    isRetweet: string(tweet.full_text ?? tweet.text).startsWith("RT @"),
  };
}

export function normalizeAccount(raw: unknown): ArchiveAccount | null {
  const first = Array.isArray(raw) ? record(raw[0]) : record(raw);
  const account = record(first.account ?? first);
  const result = {
    username: string(account.username) || undefined,
    accountId: string(account.accountId ?? account.account_id) || undefined,
    displayName: string(account.accountDisplayName ?? account.account_display_name) || undefined,
  };
  return Object.values(result).some(Boolean) ? result : null;
}

export function normalizeLikes(raw: unknown): ArchiveData["likes"] {
  if (!Array.isArray(raw)) return null;
  return raw.map((entry) => {
    const like = record(record(entry).like ?? entry);
    return { tweetId: string(like.tweetId ?? like.tweet_id), text: string(like.fullText ?? like.full_text) || undefined, url: string(like.expandedUrl ?? like.expanded_url) || undefined };
  }).filter((like) => like.tweetId);
}

export function isAcceptedArchiveFileName(name: string): boolean {
  return /^(?:tweets(?:-part\d+)?|account|like)\.js$/i.test(name);
}

export function buildArchiveData(inputs: Array<{ name: string; text: string }>): ArchiveData {
  const tweetFiles = inputs.filter(({ name }) => /(?:^|\/)tweets(?:-part\d+)?\.js$/i.test(name)).sort((a, b) => {
    const baseA = /(?:^|\/)tweets\.js$/i.test(a.name), baseB = /(?:^|\/)tweets\.js$/i.test(b.name);
    if (baseA !== baseB) return baseA ? -1 : 1;
    return a.name.localeCompare(b.name, undefined, { numeric: true });
  });
  if (!tweetFiles.some(({ name }) => /(?:^|\/)tweets\.js$/i.test(name))) {
    throw new Error("tweets.js dosyasını seçmedin. Arşivi açtıktan sonra data klasörünün içinde.");
  }
  const tweets = tweetFiles.flatMap(({ text }) => parseArchiveJs(text).map(normalizeTweet).filter((tweet): tweet is ArchiveTweet => tweet !== null));
  const accountFile = inputs.find(({ name }) => /(?:^|\/)account\.js$/i.test(name));
  const likesFile = inputs.find(({ name }) => /(?:^|\/)like\.js$/i.test(name));
  return {
    tweets,
    account: accountFile ? normalizeAccount(parseArchiveJs(accountFile.text)) : null,
    likes: likesFile ? normalizeLikes(parseArchiveJs(likesFile.text)) : null,
    filesRead: [...tweetFiles.map((file) => file.name), ...(accountFile ? [accountFile.name] : []), ...(likesFile ? [likesFile.name] : [])],
  };
}
