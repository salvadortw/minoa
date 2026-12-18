import { formatDistanceToNow } from "date-fns";
import { es } from "date-fns/locale";

const dateTimeFormatter = new Intl.DateTimeFormat("es", {
  dateStyle: "medium",
  timeStyle: "short",
});

export function formatNoteUpdatedAt(value: string | number | Date): string {
  const date = value instanceof Date ? value : new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return formatDistanceToNow(date, { addSuffix: true, locale: es });
}

export function formatNoteDateTime(value: string | number | Date): string {
  const date = value instanceof Date ? value : new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return dateTimeFormatter.format(date);
}
