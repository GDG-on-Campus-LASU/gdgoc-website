import type { Metadata } from "next";
import { connection } from "next/server";
import { type ComponentProps, Suspense } from "react";
import { Mark, Masthead } from "../Masthead";
import { RetryButton } from "../RetryButton";
import { listMembers } from "../lib/content-store";
import { pastCoreTeam } from "./past-core-team";
import { Portrait } from "./Portrait";
import { SocialLinks } from "./SocialLinks";
import styles from "./teams.module.css";

export const metadata: Metadata = {
  title: "Teams | GDGOC LASU",
  description: "Meet the current GDGOC LASU team and discover past core team members.",
};

type Members = NonNullable<Awaited<ReturnType<typeof listMembers>>>;
type CardMember = Pick<Members[number], "id" | "name" | "role"> & { portrait?: string } & Pick<ComponentProps<typeof SocialLinks>, "socials">;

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

function RosterPanel({ view, members }: { view: "current" | "past"; members: Members | null }) {
  const current = view === "current";
  const years = new Map<number, Members>();
  if (!current) for (const member of members ?? []) {
    const year = member.academicYearStart;
    if (year === null) continue;
    const group = years.get(year);
    if (group) group.push(member);
    else years.set(year, [member]);
  }
  return (
    <section className={`${styles.panel} ${current ? styles.currentPanel : styles.pastPanel}`} aria-labelledby={`${view}-title`}>
      <div className={styles.panelHeading}><h2 id={`${view}-title`}>{current ? "Current team" : "Past core teams"}</h2></div>
      {!current && <MemberCards members={pastCoreTeam} />}
      {current && members === null ? <div className={styles.empty} role="alert"><p>Couldn’t load the roster. <RetryButton />.</p></div>
        : current && !members?.length ? <div className={styles.empty}>
          <h3>Coming soon</h3>
          <p>We’ll share the current team here soon.</p>
        </div> : current && members ? <MemberCards members={members} /> : (
          <div className="grid gap-8 not-empty:mt-8">
            {[...years].map(([year, group]) => <section key={year} aria-labelledby={`roster-${year}`}>
              <h3 id={`roster-${year}`} className="mb-3 text-2xl font-black">{year}/{year + 1}</h3>
              <MemberCards members={group} past />
            </section>)}
          </div>
        )}
    </section>
  );
}

async function TeamDirectory() {
  await connection();
  const members = await listMembers();
  return (
    <fieldset className={styles.directory}>
      <legend className="sr-only">Choose a team roster</legend>
      <input className={`${styles.currentInput} sr-only`} id="current-roster" name="team-roster" type="radio" defaultChecked />
      <label className={`${styles.tab} ${styles.currentTab}`} htmlFor="current-roster">Current team</label>
      <input className={`${styles.pastInput} sr-only`} id="past-roster" name="team-roster" type="radio" />
      <label className={`${styles.tab} ${styles.pastTab}`} htmlFor="past-roster">Past core teams</label>
      <RosterPanel view="current" members={members?.filter((member) => member.academicYearStart === null) ?? null} />
      <RosterPanel view="past" members={members?.filter((member) => member.academicYearStart !== null) ?? null} />
    </fieldset>
  );
}

export default function TeamsPage() {
  return (
    <div className={styles.page}>
      <Masthead page="teams" />
      <main id="main" className={styles.main}>
        <header className={styles.hero}>
          <div className={styles.mark}><Mark /></div>
          <h1>Meet the team</h1>
          <p>The students behind GDGOC LASU.</p>
        </header>
        <Suspense fallback={<p className="text-center" role="status">Loading team rosters…</p>}><TeamDirectory /></Suspense>
      </main>
    </div>
  );
}
