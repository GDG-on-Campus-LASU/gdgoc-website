import type { Metadata } from "next";
import { connection } from "next/server";
import { type ComponentProps, Suspense } from "react";
import Link from "next/link";
import { GridLight } from "../GridLight";
import { Mark, Masthead } from "../Masthead";
import type { TeamMember } from "../lib/api/types";
import { readTeam, readTenures } from "../lib/chapter-api";
import { nameKey, roleLabel, safeHref } from "../lib/chapter-content";
import { currentCoreTeam } from "./current-core-team";
import { pastCoreTeam } from "./past-core-team";
import { Portrait } from "./Portrait";
import { SocialLinks } from "./SocialLinks";
import { SiteFooter } from "../SiteFooter";
import styles from "./teams.module.css";

export const metadata: Metadata = {
  title: "Teams | GDGOC LASU",
  description: "Meet the current GDGOC LASU team and discover past core team members.",
};

type CardMember = { id: string; name: string; role: string; portrait?: string } & Pick<ComponentProps<typeof SocialLinks>, "socials">;

const builtInPortraits = new Map(pastCoreTeam.flatMap((member) => "portrait" in member && member.portrait ? [[nameKey(member.name), member.portrait] as const] : []));

function card(member: TeamMember): CardMember {
  const { twitter, ...socials } = member.socials;
  const links = { x: twitter, ...socials };
  return {
    id: member.id,
    name: member.name,
    role: roleLabel(member),
    // Older API records name files that only the previous site served; this site ships lighter copies of them.
    portrait: member.image?.startsWith("https://res.cloudinary.com/") ? member.image : builtInPortraits.get(nameKey(member.name)),
    socials: Object.fromEntries(Object.entries(links).map(([platform, href]) => [platform, safeHref(href)])),
  };
}

function MemberCards({ members, past }: { members: CardMember[]; past?: boolean }) {
  const Name = past ? "h4" : "h3";
  return <ul className={styles.roster}>
    {members.map(({ id, name, role, portrait, socials }) => (
      <li className={styles.card} key={id}>
        <Portrait portrait={portrait} initials={name.trim().split(/\s+/).slice(0, 2).map((word) => Array.from(word)[0]).join("")} />
        <div className={styles.details}>
          <div className={styles.person}><Name>{name}</Name><p>{role}</p></div>
          <SocialLinks name={name} socials={socials} />
        </div>
      </li>
    ))}
  </ul>;
}

type Roster = { heading?: string; members: CardMember[] };

function RosterPanel({ view, rosters }: { view: "current" | "past"; rosters: Roster[] }) {
  const current = view === "current";
  return (
    <section className={`${styles.panel} ${current ? styles.currentPanel : styles.pastPanel}`} aria-labelledby={`${view}-title`}>
      <div className={styles.panelHeading}><h2 id={`${view}-title`}>{current ? "Current team" : "Past core teams"}</h2></div>
      <div className="grid gap-8">
        {rosters.map(({ heading, members }) => heading
          ? <section key={heading} aria-labelledby={`roster-${heading}`}>
            <h3 id={`roster-${heading}`} className="mb-3 text-2xl font-black">{heading}</h3>
            <MemberCards members={members} past />
          </section>
          : <MemberCards key="roster" members={members} past={!current} />)}
      </div>
    </section>
  );
}

async function TeamDirectory() {
  await connection();
  const [team, tenures] = await Promise.all([readTeam(), readTenures()]);
  const earlier = tenures?.tenures.map(({ tenure }) => tenure).filter((tenure) => tenure < tenures.current) ?? [];
  const past = await Promise.all(earlier.map(async (heading) => ({ heading, members: await readTeam(heading) })));
  // The built-in rosters still show when the API cannot be read.
  const pastRosters: Roster[] = past.length && past.every(({ members }) => members)
    ? past.map(({ heading, members }) => ({ heading, members: members!.map(card) }))
    : [{ members: pastCoreTeam }];
  return (
    <fieldset className={styles.directory}>
      <legend className="sr-only">Choose a team roster</legend>
      <input className={`${styles.currentInput} sr-only`} id="current-roster" name="team-roster" type="radio" defaultChecked />
      <label className={`${styles.tab} ${styles.currentTab}`} htmlFor="current-roster">Current team</label>
      <input className={`${styles.pastInput} sr-only`} id="past-roster" name="team-roster" type="radio" />
      <label className={`${styles.tab} ${styles.pastTab}`} htmlFor="past-roster">Past core teams</label>
      <RosterPanel view="current" rosters={[{ members: team?.length ? team.map(card) : currentCoreTeam }]} />
      <RosterPanel view="past" rosters={pastRosters} />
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
