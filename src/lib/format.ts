const dateFormatter = new Intl.DateTimeFormat("es-ES", {
  dateStyle: "medium",
});

const dateTimeFormatter = new Intl.DateTimeFormat("es-ES", {
  dateStyle: "medium",
  timeStyle: "short",
});

/** Formata una fecha ISO de forma segura (devuelve "—" si no es válida). */
export function formatDate(iso: string): string {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return dateFormatter.format(date);
}

export function formatDateTime(iso: string): string {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return dateTimeFormatter.format(date);
}

/** Cuenta cuántos registros caen dentro de los últimos `days` días. */
export function countSince(isoDates: string[], days: number): number {
  const now = Date.now();
  const cutoff = now - days * 24 * 60 * 60 * 1000;
  let count = 0;
  for (const iso of isoDates) {
    const time = new Date(iso).getTime();
    if (!Number.isNaN(time) && time >= cutoff) count += 1;
  }
  return count;
}
