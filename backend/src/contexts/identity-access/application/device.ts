// #165: a session's device as "Browser · System", read from the user agent.
// Only this label is stored, never the full user agent or the IP address.
// The order matters: Edge, Opera and Samsung Internet also name Chrome, and
// Chrome also names Safari.
const BROWSERS: [RegExp, string][] = [
  [/\bEdg(e|A|iOS)?\//, "Edge"],
  [/\b(OPR|Opera)\//, "Opera"],
  [/\bSamsungBrowser\//, "Samsung Internet"],
  [/\b(Firefox|FxiOS)\//, "Firefox"],
  [/\b(Chrome|CriOS|Chromium)\//, "Chrome"],
  [/\bVersion\/[\d.]+.*\bSafari\//, "Safari"],
];

// iOS before macOS: an iPhone says "like Mac OS X"; Android before Linux
const SYSTEMS: [RegExp, string][] = [
  [/\b(iPhone|iPad|iPod)\b/, "iOS"],
  [/\bAndroid\b/, "Android"],
  [/\bCrOS\b/, "ChromeOS"],
  [/\bWindows\b/, "Windows"],
  [/\bMac OS X\b|\bMacintosh\b/, "macOS"],
  [/\bLinux\b/, "Linux"],
];

const first = (userAgent: string, list: [RegExp, string][]) =>
  list.find(([pattern]) => pattern.test(userAgent))?.[1];

/** "Firefox · Linux", only the known part, or null when nothing is known. */
export function deviceOf(userAgent: unknown): string | null {
  if (typeof userAgent !== "string") {
    return null;
  }
  const parts = [first(userAgent, BROWSERS), first(userAgent, SYSTEMS)];
  const known = parts.filter((part) => part !== undefined);
  return known.length > 0 ? known.join(" · ") : null;
}
