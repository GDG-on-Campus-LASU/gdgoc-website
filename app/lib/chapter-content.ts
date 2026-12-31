import type { GdgEvent, TeamMember } from "./api/types";

const teamNames: Record<string, string> = {
  programs: "Programs Team",
  technical: "Technical Team",
  community: "Community Management Team",
  content: "Content Team",
  mentorship: "Mentorship Team",
  design: "Design Team",
};

/** The API stores some roles as just "Lead" or "Member"; the team name lives in the category. */
export function roleLabel({ role, category }: Pick<TeamMember, "role" | "category">) {
  const team = teamNames[category];
  const short = role.trim().toLowerCase().replace(/[\s-]+/g, "-");
  if (team && short === "member") return team;
  if (team && short === "lead") return `${team} Lead`;
  if (short === "co-lead") return team ? `${team} Co-Lead` : "Co-Lead";
  return role.trim();
}

/** Same person, whichever order their names were typed in. */
export function nameKey(name: string) {
  return name.toLowerCase().replace(/-/g, " ").replace(/[^a-z ]/g, "").split(/\s+/).filter(Boolean).sort().join(" ");
}

/** Only links a page may safely render: this site's own paths, or HTTPS. */
export function safeHref(value: string | undefined) {
  if (!value) return undefined;
  if (/^\/(?![\/\\])/.test(value)) return value;
  try {
    return new URL(value).protocol === "https:" ? value : undefined;
  } catch {
    return undefined;
  }
}

const lagosDay = new Intl.DateTimeFormat("sv-SE", { timeZone: "Africa/Lagos", dateStyle: "short" });

export function lagosToday(now = Date.now()) {
  return lagosDay.format(now);
}

/** An event stays upcoming through its last day. Programmes without a date are always open. */
export function eventGroups(events: readonly GdgEvent[], today: string) {
  const dated = events.filter((event) => event.startDate)
    .sort((a, b) => a.startDate!.localeCompare(b.startDate!) || a.id.localeCompare(b.id));
  const isPast = (event: GdgEvent) => (event.endDate ?? event.startDate!) < today;
  return {
    upcoming: dated.filter((event) => !isPast(event)),
    open: events.filter((event) => !event.startDate),
    past: dated.filter(isPast).reverse(),
  };
}
