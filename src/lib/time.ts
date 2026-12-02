/**
 * Timezone-correct wall-clock helpers, built on Intl so no dependency is needed.
 *
 * Why this exists: slot generation used `Date#setHours`, which interprets the hour in the
 * *server's* zone. On Vercel that is UTC, so a "9:00am" slot was stored as 09:00Z — 8:00pm
 * in Melbourne. Every time shown to a visitor must be a wall-clock time in the business's
 * own zone, and every instant stored must be the UTC instant that corresponds to it.
 */

export type WallTime = {
  year: number;
  month: number; // 1-12
  day: number; // 1-31
  hour: number; // 0-23
  minute: number;
};

const partsFormatter = (timeZone: string) =>
  new Intl.DateTimeFormat("en-GB", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    weekday: "short",
  });

const WEEKDAY_INDEX: Record<string, number> = {
  Sun: 0,
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
};

/** The wall-clock fields, plus day-of-week, that `instant` has in `timeZone`. */
export function zoneParts(
  instant: Date,
  timeZone: string,
): WallTime & { second: number; weekday: number } {
  const map: Record<string, string> = {};
  for (const p of partsFormatter(timeZone).formatToParts(instant)) {
    if (p.type !== "literal") map[p.type] = p.value;
  }
  return {
    year: Number(map.year),
    month: Number(map.month),
    day: Number(map.day),
    hour: Number(map.hour),
    minute: Number(map.minute),
    second: Number(map.second),
    weekday: WEEKDAY_INDEX[map.weekday] ?? 0,
  };
}

/** Milliseconds that `timeZone` is ahead of UTC at `instant` (DST-aware). */
function zoneOffset(instant: Date, timeZone: string): number {
  const p = zoneParts(instant, timeZone);
  const asIfUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
  // Intl drops sub-second precision, so compare against a floored instant.
  return asIfUtc - Math.floor(instant.getTime() / 1000) * 1000;
}

/**
 * The UTC instant at which the clock in `timeZone` reads `wall`.
 *
 * Offsets depend on the instant, and the instant is what we are solving for, so this guesses
 * once and refines. The second pass is what makes DST transitions come out right: on the
 * October forward jump in Melbourne the first guess lands in the wrong offset.
 */
export function wallTimeToInstant(wall: WallTime, timeZone: string): Date {
  const guess = Date.UTC(wall.year, wall.month - 1, wall.day, wall.hour, wall.minute);
  const firstOffset = zoneOffset(new Date(guess), timeZone);
  let ts = guess - firstOffset;
  const secondOffset = zoneOffset(new Date(ts), timeZone);
  if (secondOffset !== firstOffset) ts = guess - secondOffset;
  return new Date(ts);
}

/** Advance a wall-clock calendar date by whole days, ignoring clock time. */
export function addDays(wall: WallTime, days: number): WallTime {
  const d = new Date(Date.UTC(wall.year, wall.month - 1, wall.day));
  d.setUTCDate(d.getUTCDate() + days);
  return {
    year: d.getUTCFullYear(),
    month: d.getUTCMonth() + 1,
    day: d.getUTCDate(),
    hour: wall.hour,
    minute: wall.minute,
  };
}

/** Day-of-week (0 = Sunday) for a wall-clock calendar date. */
export function weekdayOf(wall: WallTime): number {
  return new Date(Date.UTC(wall.year, wall.month - 1, wall.day)).getUTCDay();
}

/** A stable per-day key in the business's zone, e.g. "2026-12-05". */
export function dayKeyOf(wall: WallTime): string {
  return `${wall.year}-${String(wall.month).padStart(2, "0")}-${String(wall.day).padStart(2, "0")}`;
}

const timeFormatter = (timeZone: string) =>
  new Intl.DateTimeFormat("en-AU", {
    timeZone,
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });

/**
 * "9:00am" / "2:30pm" — a wall-clock time in `timeZone`.
 *
 * Replaces a hand-rolled `.replace(":00", ":00am").replace(":30", ":30")` that rendered
 * "14:00am" and left every half-hour slot with no meridiem at all.
 */
export function formatTimeInZone(instant: Date, timeZone: string): string {
  return timeFormatter(timeZone)
    .format(instant)
    .replace(/\s/g, "")
    .replace(/ /g, "")
    .toLowerCase();
}

export function formatDayNameInZone(instant: Date, timeZone: string): string {
  return new Intl.DateTimeFormat("en-AU", { timeZone, weekday: "long" }).format(instant);
}

/** "5 Dec" */
export function formatDayMonthInZone(instant: Date, timeZone: string): string {
  return new Intl.DateTimeFormat("en-AU", {
    timeZone,
    day: "numeric",
    month: "short",
  }).format(instant);
}

export function formatDateInZone(instant: Date, timeZone: string): string {
  return new Intl.DateTimeFormat("en-AU", {
    timeZone,
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(instant);
}

/** 0-23 wall-clock hour in the zone — used to pick a morning/midday/afternoon label. */
export function hourInZone(instant: Date, timeZone: string): number {
  return zoneParts(instant, timeZone).hour;
}

/**
 * Greeting that matches the business's local clock rather than the server's.
 * The chat used to open with "Good morning" at any hour, including 9pm.
 */
export function greetingForZone(timeZone: string, now: Date = new Date()): string {
  const hour = hourInZone(now, timeZone);
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}
