/** "2025-04-12T11:39", by the camera's clock, as "April 12, 2025, 11:39 AM",
 * with the time kept on one line. */
export function takenAt(taken: string): string {
  const time = new Date(`${taken}:00Z`);
  const date = time.toLocaleDateString("en-US", { timeZone: "UTC", year: "numeric", month: "long", day: "numeric" });
  const clock = time.toLocaleTimeString("en-US", { timeZone: "UTC", hour: "numeric", minute: "2-digit" });
  return `${date}, ${clock.replace(/\s/, "\u00a0")}`;
}
