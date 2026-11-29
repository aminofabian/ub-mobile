/**
 * The day so far, as one sentence and a row of bars.
 *
 * A table of figures makes the owner do the comparing. This does it for them: how today's takings stand against the
 * same weekday last week *by this hour* (a whole day against half a day would always look bad), and which hour has
 * been busiest. It only chooses words from figures the server sent. When there is nothing fair to compare with, it
 * says what it can and compares nothing.
 *
 * No imports, so node can test it directly.
 */
export type HourTakings = { hour: number; revenueCents: number | null; saleCount: number | null };

export type DayStory = {
  /** The lead sentence. */
  line: string;
  /** A second, quieter remark (the busiest hour), or null. */
  aside: string | null;
  /** Takings for each hour from the first sale of the day to now, in cents, for the bars. Empty with no sales. */
  bars: number[];
  /** The clock hour the first bar stands for, so the ends can be labelled. Null with no bars. */
  firstHour: number | null;
};

/** "7am", "12pm", "3pm". */
export function hourWords(hour: number): string {
  const h = ((hour % 24) + 24) % 24;
  return `${h % 12 === 0 ? 12 : h % 12}${h < 12 ? 'am' : 'pm'}`;
}

function upTo(hours: readonly HourTakings[], lastHour: number): number {
  return hours.reduce((sum, row) => (row.hour <= lastHour && row.revenueCents !== null ? sum + row.revenueCents : sum), 0);
}

/** Within this share of each other, two days are called the same: nobody wants "ahead" over a few shillings. */
const SAME_WITHIN = 0.1;

export function dayStory(input: {
  /** The clock hour now, 0 to 23, in the shop's time. */
  hourNow: number;
  /** Today's hours. Null when they could not be read. */
  today: readonly HourTakings[] | null;
  /** The same weekday last week. Null when it could not be read. */
  lastWeek: readonly HourTakings[] | null;
  /** "Sunday": the name of that weekday, for the sentence. */
  weekday: string;
}): DayStory | null {
  const { hourNow, today, lastWeek, weekday } = input;
  if (today === null) return null;

  const sold = today.filter((row) => (row.revenueCents ?? 0) > 0 && row.hour <= hourNow);
  const first = sold.length > 0 ? Math.min(...sold.map((row) => row.hour)) : null;
  const bars: number[] = [];
  if (first !== null) {
    for (let hour = first; hour <= hourNow; hour += 1) bars.push(today.find((row) => row.hour === hour)?.revenueCents ?? 0);
  }

  const soFar = upTo(today, hourNow);
  const before = lastWeek === null ? null : upTo(lastWeek, hourNow);
  const day = weekday ? `last ${weekday}` : 'this day last week';

  let line: string;
  if (soFar === 0) {
    line = before !== null && before > 0 ? `No sales yet. By this time ${day} the till had started.` : 'No sales yet today.';
  } else if (before === null || before === 0) {
    // Nothing fair to compare with: last week could not be read, or had nothing by now.
    line = before === 0 ? `Already ahead of ${day}, which had no sales by this time.` : 'Sales are coming in.';
  } else {
    const change = (soFar - before) / before;
    if (Math.abs(change) <= SAME_WITHIN) line = `About the same as ${day} by this time.`;
    else if (change > 0) line = `Ahead of ${day} by this time, up ${Math.round(change * 100)}%.`;
    else line = `Quieter than ${day} by this time, down ${Math.round(-change * 100)}%.`;
  }

  // The busiest hour is worth saying only once there is more than one hour to choose between.
  let aside: string | null = null;
  if (sold.length > 1) {
    const peak = sold.reduce((best, row) => ((row.revenueCents ?? 0) > (best.revenueCents ?? 0) ? row : best));
    aside = `Busiest so far: ${hourWords(peak.hour)} to ${hourWords(peak.hour + 1)}`;
  }

  return { line, aside, bars, firstHour: first };
}
