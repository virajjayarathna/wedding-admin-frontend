/**
 * Wedding dates travel as local-midnight ISO strings: the editor's
 * <input type="date"> value (yyyy-mm-dd) is sent as midnight in the admin's
 * own time zone, and the guest site renders it in the guest's time zone.
 * Reading it back must therefore use local time too — slicing the UTC ISO
 * string instead shifted the date a day earlier on every save east of UTC.
 */

function pad(n: number): string {
  return String(n).padStart(2, '0');
}

/** A Date as the yyyy-mm-dd value an <input type="date"> expects, in local time. */
export function toDateInputValue(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Stored ISO datetime → yyyy-mm-dd in local time ('' when unset/invalid). */
export function isoToDateInput(iso: string | null | undefined): string {
  if (!iso) return '';
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? '' : toDateInputValue(date);
}

/** yyyy-mm-dd → ISO datetime at local midnight (undefined when blank). */
export function dateInputToIso(value: string | null | undefined): string | undefined {
  if (!value) return undefined;
  return new Date(`${value}T00:00:00`).toISOString();
}

/** Today's date as yyyy-mm-dd in local time. */
export function todayDateInput(now: Date = new Date()): string {
  return toDateInputValue(now);
}
