export const formatShortDate = (ts: number | string | Date) =>
  new Date(ts).toLocaleDateString("en-US", { month: "short", day: "numeric" });
