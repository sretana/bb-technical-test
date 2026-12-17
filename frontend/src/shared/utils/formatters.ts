const dateFormatter = new Intl.DateTimeFormat("es-GT", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  timeZone: "America/Guatemala",
});

const timeFormatter = new Intl.DateTimeFormat("es-GT", {
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
  timeZone: "America/Guatemala",
});

export function formatDate(value: string): string {
  return dateFormatter.format(new Date(value));
}

export function formatDateTime(value: string): string {
  const date = new Date(value);

  return `${dateFormatter.format(date)} · ${timeFormatter.format(date)}`;
}

export function formatRequestId(id: number): string {
  return `#${String(id).padStart(3, "0")}`;
}