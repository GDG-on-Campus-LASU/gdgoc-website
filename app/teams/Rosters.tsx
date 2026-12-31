"use client";

import { type ComponentProps, useState } from "react";
import { teamLabel } from "../lib/chapter-content";
import { Portrait } from "./Portrait";
import { SocialLinks } from "./SocialLinks";
import styles from "./teams.module.css";

export type CardMember = { id: string; name: string; role: string; team: string; portrait?: string } & Pick<ComponentProps<typeof SocialLinks>, "socials">;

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

export type Roster = { heading?: string; members: CardMember[] };

function RosterPanel({ view, rosters, chosen, onChoose }: { view: "current" | "past"; rosters: Roster[]; chosen: string | null; onChoose: (team: string | null) => void }) {
  const current = view === "current";
  const everyone = rosters.flatMap(({ members }) => members);
  const count = (id: string) => everyone.filter(({ team }) => team === id).length;
  const choices = [...new Set(everyone.map(({ team }) => team))].flatMap((id) => teamLabel(id) ? [[id, teamLabel(id)] as const] : []);
  // The choice carries over between the tabs, unless nobody on this one was in that team.
  const team = choices.some(([id]) => id === chosen) ? chosen : null;
  const shown = rosters.map(({ heading, members }) => ({ heading, members: team ? members.filter((member) => member.team === team) : members })).filter(({ members }) => members.length);
  return (
    <section className={`${styles.panel} ${current ? styles.currentPanel : styles.pastPanel}`} aria-labelledby={`${view}-title`}>
      <div className={styles.panelHeading}><h2 id={`${view}-title`}>{current ? "Current team" : "Past core teams"}</h2></div>
      {choices.length > 1 && <div className={styles.filters} role="group" aria-label="Filter by team">
        {[[null, "All"] as const, ...choices].map(([id, label]) => <button key={label} type="button" aria-pressed={team === id} onClick={() => onChoose(id)}>
          {label} <span>{id ? count(id) : everyone.length}</span>
        </button>)}
      </div>}
      {/* A new key deals the photos again for each choice. */}
      <div key={team} className="grid gap-8">
        {shown.map(({ heading, members }) => heading
          ? <section key={heading} aria-labelledby={`roster-${heading}`}>
            <h3 id={`roster-${heading}`} className="mb-3 text-2xl font-black">{heading}</h3>
            <MemberCards members={members} past />
          </section>
          : <MemberCards key="roster" members={members} past={!current} />)}
      </div>
    </section>
  );
}

export function Rosters({ current, past }: { current: Roster[]; past: Roster[] }) {
  const [chosen, choose] = useState<string | null>(null);
  return <>
    <RosterPanel view="current" rosters={current} chosen={chosen} onChoose={choose} />
    <RosterPanel view="past" rosters={past} chosen={chosen} onChoose={choose} />
  </>;
}
