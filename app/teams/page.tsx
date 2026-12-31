import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import Link from "next/link";
import { GridLight } from "../GridLight";
import { Mark, Masthead } from "../Masthead";
import type { TeamMember } from "../lib/api/types";
import { readTeam, readTenures } from "../lib/chapter-api";
import { nameKey, roleLabel, safeHref, teamOfRole } from "../lib/chapter-content";
import { currentCoreTeam } from "./current-core-team";
import { pastCoreTeam } from "./past-core-team";
import { type CardMember, type Roster, Rosters } from "./Rosters";
import { SiteFooter } from "../SiteFooter";
import styles from "./teams.module.css";

export const metadata: Metadata = {
  title: "Teams | GDGOC LASU",
  description: "Meet the current GDGOC LASU team and discover past core team members.",
};

const builtIn = (members: readonly Omit<CardMember, "team">[]): CardMember[] => members.map((member) => ({ ...member, team: teamOfRole(member.role) }));

const builtInPortraits = new Map(pastCoreTeam.flatMap((member) => "portrait" in member && member.portrait ? [[nameKey(member.name), member.portrait] as const] : []));

function card(member: TeamMember): CardMember {
  const { twitter, ...socials } = member.socials;
  const links = { x: twitter, ...socials };
  return {
    id: member.id,
    name: member.name,
    role: roleLabel(member),
    team: member.category,
    // Older API records name files that only the previous site served; this site ships lighter copies of them.
    portrait: member.image?.startsWith("https://res.cloudinary.com/") ? member.image : builtInPortraits.get(nameKey(member.name)),
    socials: Object.fromEntries(Object.entries(links).map(([platform, href]) => [platform, safeHref(href)])),
  };
}

async function TeamDirectory() {
  await connection();
  const [team, tenures] = await Promise.all([readTeam(), readTenures()]);
  const earlier = tenures?.tenures.map(({ tenure }) => tenure).filter((tenure) => tenure < tenures.current) ?? [];
  const past = await Promise.all(earlier.map(async (heading) => ({ heading, members: await readTeam(heading) })));
  // The built-in rosters still show when the API cannot be read.
  const pastRosters: Roster[] = past.length && past.every(({ members }) => members)
    ? past.map(({ heading, members }) => ({ heading, members: members!.map(card) }))
    : [{ members: builtIn(pastCoreTeam) }];
  return (
    <fieldset className={styles.directory}>
      <legend className="sr-only">Choose a team roster</legend>
      <input className={`${styles.currentInput} sr-only`} id="current-roster" name="team-roster" type="radio" defaultChecked />
      <label className={`${styles.tab} ${styles.currentTab}`} htmlFor="current-roster">Current team</label>
      <input className={`${styles.pastInput} sr-only`} id="past-roster" name="team-roster" type="radio" />
      <label className={`${styles.tab} ${styles.pastTab}`} htmlFor="past-roster">Past core teams</label>
      <Rosters current={[{ members: team?.length ? team.map(card) : builtIn(currentCoreTeam) }]} past={pastRosters} />
    </fieldset>
  );
}

export default function TeamsPage() {
  return (
    <div className={styles.page}>
      <GridLight />
      <Masthead page="teams" />
      <main id="main" className={styles.main}>
        <header className={styles.hero}>
          <div className={styles.mark}><Mark /></div>
          <h1 className="title-in">Meet the team</h1>
          <p>The students behind GDGOC LASU.</p>
        </header>
        <Suspense fallback={<p className="text-center" role="status">Loading team rosters…</p>}><TeamDirectory /></Suspense>
        <p className="mt-10 text-center">On the committee and not listed? <Link className="font-bold underline underline-offset-4" href="/teams/submit">Add your profile</Link></p>
      </main>
      <SiteFooter />
    </div>
  );
}
