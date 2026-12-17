/**
 * Formats integer/decimal counts with locale thousand separators.
 */
export function formatNumber(value) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) {
    return '--';
  }
  return new Intl.NumberFormat('en-US').format(Math.round(Number(value)));
}

/**
 * Formats dwell duration given in minutes into "Xm Ys" or "Xh Ym" (e.g., "4m 32s", "1h 12m").
 * Returns "Inside" or fallback when null/undefined if requested, or "--" by default.
 */
export function formatDwellMinutes(minutes, nullFallback = '--') {
  if (minutes === null || minutes === undefined || Number.isNaN(Number(minutes))) {
    return nullFallback;
  }
  const totalSeconds = Math.max(0, Math.round(Number(minutes) * 60));
  const hours = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;

  if (hours > 0) {
    return `${hours}h ${mins}m`;
  }
  if (mins > 0) {
    return `${mins}m ${secs}s`;
  }
  return `0m ${secs}s`;
}

/**
 * Computes percentage change between today's value and yesterday's comparison value.
 */
export function calculateComparison(
  todayValue,
  yesterdayValue,
  comparisonTarget = 'yesterday'
) {
  const today = Number(todayValue);
  const yesterday = Number(yesterdayValue);

  if (
    todayValue === null ||
    todayValue === undefined ||
    yesterdayValue === null ||
    yesterdayValue === undefined ||
    Number.isNaN(today) ||
    Number.isNaN(yesterday)
  ) {
    return {
      percent: 0,
      direction: 'flat',
      text: 'No comparison data',
    };
  }

  if (yesterday === 0) {
    if (today === 0) {
      return { percent: 0, direction: 'flat', text: `Same as ${comparisonTarget}` };
    }
    return { percent: 100, direction: 'up', text: `100% More than ${comparisonTarget}` };
  }

  const rawPct = ((today - yesterday) / yesterday) * 100;
  const absPct = Math.round(Math.abs(rawPct));

  if (absPct === 0) {
    return { percent: 0, direction: 'flat', text: `Same as ${comparisonTarget}` };
  }

  if (rawPct > 0) {
    return {
      percent: absPct,
      direction: 'up',
      text: `${absPct}% More than ${comparisonTarget}`,
    };
  }

  return {
    percent: absPct,
    direction: 'down',
    text: `${absPct}% Less than ${comparisonTarget}`,
  };
}

/**
 * Formats UTC epoch milliseconds in the browser's local time (or a specific IANA timezone if provided).
 */
export function formatLocalTime(utcMs, timeZone) {
  if (!utcMs) return '--';
  const options = {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  };
  if (timeZone) options.timeZone = timeZone;
  return new Intl.DateTimeFormat('en-US', options).format(new Date(utcMs));
}

export function formatAlertDateTime(utcMs, timeZone) {
  if (!utcMs) return { date: '--', time: '--' };
  const dateOpts = { month: 'long', day: '2-digit', year: 'numeric' };
  const timeOpts = { hour: '2-digit', minute: '2-digit', hour12: false };
  if (timeZone) {
    dateOpts.timeZone = timeZone;
    timeOpts.timeZone = timeZone;
  }
  const d = new Date(utcMs);
  return {
    date: new Intl.DateTimeFormat('en-US', dateOpts).format(d),
    time: new Intl.DateTimeFormat('en-GB', timeOpts).format(d),
  };
}
