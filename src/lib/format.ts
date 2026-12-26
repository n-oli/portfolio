export function formatDate(date: Date): string {
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

export function readingTime(text: string | undefined): string {
  const words = (text ?? "").trim().split(/\s+/).length;
  return `${Math.max(1, Math.round(words / 220))} min read`;
}
