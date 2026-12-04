const TWITTER_EPOCH = BigInt(1_288_834_974_657);

export function snowflakeTimestamp(id: string): number | null {
  try {
    if (!/^\d+$/.test(id)) return null;
    return Number((BigInt(id) >> BigInt(22)) + TWITTER_EPOCH);
  } catch {
    return null;
  }
}

export function snowflakeDate(id: string): Date | null {
  const timestamp = snowflakeTimestamp(id);
  if (timestamp === null || !Number.isFinite(timestamp)) return null;
  const date = new Date(timestamp);
  return Number.isNaN(date.getTime()) ? null : date;
}
