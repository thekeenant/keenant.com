/** The day in a photo's name: "2025-04-12" or "2025-04-12-2" as "April 12, 2025".
 * No time of day, since the camera's clock is often wrong. */
export function dayOf(name: string): string {
  return new Date(`${name.slice(0, 10)}T00:00:00Z`).toLocaleDateString("en-US", {
    timeZone: "UTC", year: "numeric", month: "long", day: "numeric",
  });
}
