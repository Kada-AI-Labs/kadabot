// Formatting rules are reusable across dates. Never cache a zone's current offset.
export function zoneFormatter(options: Intl.DateTimeFormatOptions) {
  const clocks = new Map<string, Intl.DateTimeFormat>();
  return (timeZone: string) => {
    let clock = clocks.get(timeZone);
    if (!clock) {
      clock = new Intl.DateTimeFormat('en', { ...options, timeZone });
      if (clocks.size >= 32) clocks.delete(clocks.keys().next().value!);
      clocks.set(timeZone, clock);
    }
    return clock;
  };
}

const calendar = zoneFormatter({ year: 'numeric', month: '2-digit', day: '2-digit' });

export function localCalendarDay(instant: number, timeZone: string) {
  const parts = calendar(timeZone).formatToParts(instant);
  const field = (type: 'year' | 'month' | 'day') => parts.find(part => part.type === type)!.value;
  return `${field('year').padStart(4, '0')}-${field('month')}-${field('day')}`;
}
