const partsFormatterCache = new Map();

function getPartsFormatter(timeZone) {
  if (!partsFormatterCache.has(timeZone)) {
    partsFormatterCache.set(
      timeZone,
      new Intl.DateTimeFormat('en-CA', {
        timeZone,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
      })
    );
  }
  return partsFormatterCache.get(timeZone);
}

export function getZonedParts(utcMs, timeZone = 'UTC') {
  const parts = getPartsFormatter(timeZone || 'UTC').formatToParts(new Date(utcMs));
  const map = {};
  for (const p of parts) {
    if (p.type !== 'literal') {
      map[p.type] = Number(p.value);
    }
  }
  const hour = map.hour === 24 ? 0 : map.hour;
  return {
    year: map.year,
    month: map.month,
    day: map.day,
    hour,
    minute: map.minute,
    second: map.second,
  };
}

export function formatDateKey({ year, month, day }) {
  return `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export function parseDateKey(dateKey) {
  if (!dateKey || typeof dateKey !== 'string') return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateKey);
  if (!match) return null;
  return {
    year: Number(match[1]),
    month: Number(match[2]),
    day: Number(match[3]),
  };
}

/**
 * Converts a wall-clock date/time in a target IANA timezone into UTC epoch ms.
 */
export function zonedWallTimeToUtcMs(
  { year, month, day, hour = 0, minute = 0, second = 0, ms = 0 },
  timeZone = 'UTC'
) {
  const targetAsUtc = Date.UTC(year, month - 1, day, hour, minute, second, ms);
  let guess = targetAsUtc;

  for (let i = 0; i < 3; i += 1) {
    const p = getZonedParts(guess, timeZone);
    const guessAsUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second, ms);
    const diff = targetAsUtc - guessAsUtc;
    if (diff === 0) break;
    guess += diff;
  }

  return guess;
}

/**
 * Computes UTC bounds for a selected date (or Today when selectedDateKey is null)
 * and its previous-day comparison window, all in the site's IANA timezone.
 */
export function getSiteDateBounds(timeZone = 'UTC', selectedDateKey = null, nowMs = Date.now()) {
  const tz = timeZone || 'UTC';
  const nowParts = getZonedParts(nowMs, tz);
  const todayKey = formatDateKey(nowParts);

  const parsed = parseDateKey(selectedDateKey);
  const isToday = !parsed || selectedDateKey >= todayKey;
  const target = isToday
    ? { year: nowParts.year, month: nowParts.month, day: nowParts.day }
    : parsed;
  const resolvedKey = formatDateKey(target);

  const rangeStartUtc = zonedWallTimeToUtcMs(
    { ...target, hour: 0, minute: 0, second: 0, ms: 0 },
    tz
  );

  const rangeEndUtc = isToday
    ? nowMs
    : zonedWallTimeToUtcMs(
        { ...target, hour: 23, minute: 59, second: 59, ms: 999 },
        tz
      );

  // Previous day in calendar terms
  const prevCalendar = new Date(Date.UTC(target.year, target.month - 1, target.day) - 86400000);
  const prevParts = {
    year: prevCalendar.getUTCFullYear(),
    month: prevCalendar.getUTCMonth() + 1,
    day: prevCalendar.getUTCDate(),
  };

  const prevStartUtc = zonedWallTimeToUtcMs(
    { ...prevParts, hour: 0, minute: 0, second: 0, ms: 0 },
    tz
  );

  const prevEndUtc = isToday
    ? zonedWallTimeToUtcMs(
        {
          ...prevParts,
          hour: nowParts.hour,
          minute: nowParts.minute,
          second: nowParts.second,
          ms: nowMs % 1000,
        },
        tz
      )
    : zonedWallTimeToUtcMs(
        { ...prevParts, hour: 23, minute: 59, second: 59, ms: 999 },
        tz
      );

  return {
    isToday,
    todayKey,
    selectedDateKey: resolvedKey,
    rangeStartUtc,
    rangeEndUtc,
    prevStartUtc,
    prevEndUtc,
  };
}

/**
 * Formats a YYYY-MM-DD date key for display on the date picker button.
 */
export function formatDateKeyLabel(dateKey, todayKey) {
  if (!dateKey || dateKey >= todayKey) return 'Today';
  const parsed = parseDateKey(dateKey);
  if (!parsed) return 'Today';
  const utcDate = new Date(Date.UTC(parsed.year, parsed.month - 1, parsed.day));
  return new Intl.DateTimeFormat('en-US', {
    timeZone: 'UTC',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(utcDate);
}

/**
 * Formats a UTC timestamp as HH:mm in the given site timezone for chart axes.
 */
export function formatSiteClock(utcMs, timeZone = 'UTC') {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: timeZone || 'UTC',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(new Date(utcMs));
}
