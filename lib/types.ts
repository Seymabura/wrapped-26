import type { Insights } from "./insights";
import type { Karne, Persona } from "./persona";
export interface ArchiveTweet {
  id: string;
  createdAt: string;
  text: string;
  favoriteCount: number;
  retweetCount: number;
  replyToStatusId?: string;
  replyToUserId?: string;
  replyToScreenName?: string;
  hashtags: string[];
  mentions: Array<{ screenName: string; id?: string }>;
  urls: string[];
  mediaTypes: string[];
  editGroupId?: string;
  views?: number;
  isRetweet: boolean;
}

export interface ArchiveAccount {
  username?: string;
  accountId?: string;
  displayName?: string;
}

export interface ArchiveData {
  tweets: ArchiveTweet[];
  account: ArchiveAccount | null;
  likes: Array<{ tweetId: string; text?: string; url?: string }> | null;
  filesRead: string[];
}

export interface StatsSettings {
  username?: string;
  accountId?: string;
}

export interface RankedTweet {
  id: string;
  text: string;
  likes: number;
  retweets: number;
  date: string;
  url: string;
  mediaType?: "photo" | "video" | "gif";
}

export interface DaySpan { days: number; start: string | null; end: string | null }

export interface WrappedStats {
  totals: { tweets: number; mainTweets: number; replies: number; selfReplies: number; retweets: number; likes: number; mainLikes: number; retweetsReceived: number; averageLikes: number; averageRetweets: number };
  time: { activeDays: number; elapsedDays: number; onlyRetweetDays: number; inactiveDays: number; longestStreak: DaySpan; longestBreak: DaySpan; activeMonth: string | null; activeWeekday: string | null; activeHour: number | null; hours: number[]; dayParts: Array<{ label: string; adverb: string; startHour: number; endHour: number; count: number; percent: number }>; months: number[]; nightRatio: number };
  popularity: { topTweets: RankedTweet[]; mostLiked: RankedTweet | null; mostRetweeted: RankedTweet | null; mediaTweets: RankedTweet[]; firstTweet: RankedTweet | null };
  liked: { count: number; topics: Array<{ key: string; label: string; count: number }>; repliesToYou: number; laughShare: number } | null;
  topics: { words: Array<{ value: string; count: number }>; hashtags: Array<{ value: string; count: number }>; emojis: Array<{ value: string; count: number }> };
  social: { distinctPeople: number; topTenShare: number; repliedTo: Array<{ username: string; count: number }>; friend: { username: string; count: number; share: number; firstDate: string; tweets: RankedTweet[] } | null };
  mentions: { liked: number; answered: number } | null;
  persona: Persona | null;
  karne: Karne | null;
  formats: Array<{ type: "text" | "photo" | "video" | "gif" | "quote"; count: number; percent: number }>;
  achievements: { longestFlood: number; likedTweets: number | null };
  views: number | null;
  style: string[];
  insights: Insights;
}
