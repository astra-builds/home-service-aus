import {
  addDays,
  dayKeyOf,
  formatDayMonthInZone,
  formatDayNameInZone,
  formatTimeInZone,
  hourInZone,
  wallTimeToInstant,
  weekdayOf,
  zoneParts,
  type WallTime,
} from "./time";

/**
 * Availability is generated, never stored: a weekly pattern of wall-clock times in the
 * business's own timezone, projected forward over a rolling window.
 *
 * Every time here is a wall-clock time *in the business's zone*. Converting to a UTC instant
 * is `wallTimeToInstant`'s job — never `Date#setHours`, which silently uses the server's zone
 * and on Vercel (UTC) shifted every Melbourne slot by 11 hours.
 *
 * `VisitSchedule` is shaped to be lifted into the tenant pack in Phase 1.
 */
export type VisitSchedule = {
  /** Wall-clock times per day of week, 0 = Sunday. */
  dayPlan: Record<number, string[]>;
  /** Hours of notice required before the earliest offered slot. */
  leadTimeHours: number;
  /** How far ahead to offer slots. */
  weeks: number;
  durationMinutes: number;
};

export const DEFAULT_VISIT_SCHEDULE: VisitSchedule = {
  dayPlan: {
    2: ["09:00", "11:00", "14:00"], // Tuesday
    4: ["09:30", "11:30", "14:30"], // Thursday
    6: ["09:00", "10:30"], // Saturday
  },
  leadTimeHours: 36,
  weeks: 4,
  durationMinutes: 90,
};

export type Slot = {
  /** UTC instant, the canonical stored value. */
  iso: string;
  /** Stable per-day key in the business's zone, e.g. "2026-12-05". */
  dayKey: string;
  dayName: string;
  dayNumber: string;
  month: string;
  /** e.g. "9:00am", "2:30pm" — wall-clock in the business's zone. */
  timeLabel: string;
  period: "Morning" | "Midday" | "Afternoon";
  kind: "Site visit" | "Video call" | "Cost plan review";
  busy: boolean;
};

function periodOf(hour: number): Slot["period"] {
  if (hour < 11) return "Morning";
  if (hour < 14) return "Midday";
  return "Afternoon";
}

function kindOf(weekday: number, hour: number): Slot["kind"] {
  if (weekday === 6) return "Site visit";
  return hour < 12 ? "Site visit" : "Video call";
}

export type GenerateSlotsOptions = {
  /** IANA zone of the business, e.g. "Australia/Melbourne". */
  timeZone: string;
  /** ISO instants already booked. */
  taken?: string[];
  schedule?: VisitSchedule;
  /** Injectable for tests. */
  now?: Date;
};

export function generateSlots({
  timeZone,
  taken = [],
  schedule = DEFAULT_VISIT_SCHEDULE,
  now = new Date(),
}: GenerateSlotsOptions): Slot[] {
  const takenSet = new Set(
    taken.map((t) => {
      const d = new Date(t);
      return Number.isNaN(d.getTime()) ? t : d.toISOString();
    }),
  );

  const earliest = now.getTime() + schedule.leadTimeHours * 3600_000;
  const latest = now.getTime() + schedule.weeks * 7 * 24 * 3600_000;

  // Walk calendar days in the business's zone, not the server's.
  const startParts = zoneParts(new Date(earliest), timeZone);
  let cursor: WallTime = {
    year: startParts.year,
    month: startParts.month,
    day: startParts.day,
    hour: 0,
    minute: 0,
  };

  const out: Slot[] = [];

  // +1 day of slack so a slot late on the final day is not dropped by rounding.
  for (let i = 0; i <= schedule.weeks * 7 + 1; i++) {
    const times = schedule.dayPlan[weekdayOf(cursor)];
    if (times) {
      for (const t of times) {
        const [hour, minute] = t.split(":").map(Number);
        const instant = wallTimeToInstant({ ...cursor, hour, minute }, timeZone);
        const ts = instant.getTime();
        if (ts < earliest || ts > latest) continue;

        // Read the hour back from the instant so DST shifts can't desync label and value.
        const localHour = hourInZone(instant, timeZone);
        const iso = instant.toISOString();

        out.push({
          iso,
          dayKey: dayKeyOf(cursor),
          dayName: formatDayNameInZone(instant, timeZone),
          dayNumber: String(cursor.day).padStart(2, "0"),
          month: formatDayMonthInZone(instant, timeZone).split(" ")[1] ?? "",
          timeLabel: formatTimeInZone(instant, timeZone),
          period: periodOf(localHour),
          kind: kindOf(weekdayOf(cursor), localHour),
          busy: takenSet.has(iso),
        });
      }
    }
    cursor = addDays(cursor, 1);
  }

  return out.sort((a, b) => a.iso.localeCompare(b.iso));
}

export function groupByDay(slots: Slot[]) {
  const map = new Map<string, Slot[]>();
  for (const s of slots) {
    const arr = map.get(s.dayKey) ?? [];
    arr.push(s);
    map.set(s.dayKey, arr);
  }
  return [...map.entries()].map(([dayKey, list]) => ({ dayKey, list }));
}

/** Human-readable parts of a stored instant, in the business's zone. */
export function formatSlot(iso: string, timeZone: string) {
  const d = new Date(iso);
  return {
    day: formatDayNameInZone(d, timeZone),
    date: formatDayMonthInZone(d, timeZone),
    time: formatTimeInZone(d, timeZone),
  };
}
