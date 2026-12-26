import type { Metadata } from "next";
import Link from "next/link";
import { MapPin } from "lucide-react";
import type { CSSProperties } from "react";
import SplitHero from "../components/SplitHero";
import { PhotoStack } from "../components/HeroArt";
import ScrollReveal from "../components/ScrollReveal";
import { tracks } from "../data/tracks";
import { campuses } from "../data/campuses";
import { fetchTeamMembers } from "../lib/api/resources";
import AboutPhotoCarousel from "./AboutPhotoCarousel";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "About Us | GDGOC LASU",
  description:
    "Who we are, what we do and how the chapter is organised — Google Developer Groups on Campus at Lagos State University, across the Ojo, Epe and Ikeja campuses.",
};

/* What the chapter is trying to achieve. */
const objectives = [
  {
    title: "Make the first step smaller",
    body: "The hardest part of learning to build is starting. We run beginner-first sessions so that showing up with no experience is normal rather than embarrassing.",
    color: "var(--google-blue)",
  },
  {
    title: "Turn learning into shipping",
    body: "Tutorials are easy to collect and easy to forget. Every track ends with something you built, deployed and can show to another person.",
    color: "var(--google-red)",
  },
  {
    title: "Build the network, not just the skill",
    body: "Most opportunities arrive through people. A chapter is a room full of students a year or two ahead of you, which is the most useful room you can be in.",
    color: "var(--google-green)",
  },
];

/* Departments. The counts are derived from the roles the API returns. */
const departments = [
  {
    name: "Technical",
    match: "Technical",
    body: "Builds and maintains the chapter platform, runs technical sessions and prepares demos for events.",
  },
  {
    name: "Mentorship",
    match: "Mentorship",
    body: "Pairs members with mentors, guides project work and keeps people unstuck between sessions.",
  },
  {
    name: "Programs",
    match: "Programs",
    body: "Plans the calendar — workshops, study jams, speaker sessions and the bootcamp — and makes the logistics work.",
  },
  {
    name: "Design",
    match: "Design",
    body: "Owns how the chapter looks and feels, from event artwork to the interfaces we build.",
  },
  {
    name: "Content",
    match: "Content",
    body: "Writes, films and publishes — announcements, session write-ups, recaps and everything on this blog.",
  },
  {
    name: "Community Management",
    match: "Community Management",
    body: "Looks after the members: onboarding, the group chats, answering questions and keeping the place welcoming.",
  },
];

/** Rebuilt every 5 minutes, so the counts follow the directory. */
export const revalidate = 300;

export default async function AboutPage() {
  /**
   * A server component, so it reads the API directly rather than through
   * React Query — there is no client-side cache to share here, and fetching
   * on the server keeps these counts in the HTML.
   *
   * An empty list on failure is deliberate: the page is mostly prose about
   * the chapter, and it is better to render it with a count of zero than to
   * fail the whole route because the API blinked.
   */
  const teamMembers = await fetchTeamMembers().catch(() => []);
  const memberCount = teamMembers.length;

  return (
    <main className={styles.main}>
      <SplitHero
        eyebrow="About us"
        titleStart="A student chapter that"
        highlight="builds things"
        subtitle="GDG on Campus LASU is part of Google Developer Groups — a global network of student communities. Ours runs at Lagos State University, across three campuses, entirely by volunteers."
        actions={
          <>
            <Link href="/join" className="btn-primary">
              Join the community
              <svg
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M3 8H13M13 8L9 4M13 8L9 12"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </Link>
            <Link href="/team" className="btn-outline">
              Meet the team
            </Link>
          </>
        }
        visual={
          <PhotoStack
            photos={["/HeroBg1.jpg", "/HeroBg2.jpg", "/HeroBg4.jpg"]}
            caption="Run by students, for students"
          />
        }
        strip={[
          { label: "Campuses", value: String(campuses.length) },
          { label: "Learning tracks", value: String(tracks.length) },
          { label: "Volunteers", value: memberCount ? String(memberCount) : "—" },
          { label: "To join", value: "Free" },
        ]}
      />

      {/* ── MISSION ── */}
      <section className={styles.missionSection}>
        <div className="container">
          <div className={styles.missionGrid}>
            <ScrollReveal>
              <div>
                <p className={styles.eyebrow}>Our mission</p>
                <h2 className={`${styles.sectionTitle} heading-font`}>
                  Give students the room, the people and the reason to build.
                </h2>
                <div className={styles.missionBody}>
                  <p>
                    Plenty of students at LASU want to work in tech. Far fewer
                    have somewhere to practise, someone slightly ahead of them
                    to ask, or a deadline that makes them finish anything. That
                    gap is what the chapter exists to close.
                  </p>
                  <p>
                    We are not a lecture series. Sessions are hands-on, projects
                    are the point, and the measure of a good term is how many
                    people finished something they can point at.
                  </p>
                  <p>
                    Everything we run is free, and everyone running it is a
                    student volunteer doing it alongside their own coursework.
                  </p>
                </div>
              </div>
            </ScrollReveal>

            <ScrollReveal delay={120}>
              <AboutPhotoCarousel />
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* ── OBJECTIVES ── */}
      <section className={`${styles.objectivesSection} section-dark`}>
        <div className="container">
          <ScrollReveal>
            <div className={styles.sectionHeader}>
              <p className={`${styles.eyebrow} ${styles.eyebrowLight}`}>
                What we&apos;re aiming at
              </p>
              <h2
                className={`${styles.sectionTitle} ${styles.titleLight} heading-font`}
              >
                Three objectives
              </h2>
            </div>
          </ScrollReveal>

          <div className={styles.objectiveGrid}>
            {objectives.map((objective, i) => (
              <ScrollReveal key={objective.title} delay={i * 90}>
                <div
                  className={styles.objectiveCard}
                  style={
                    { "--objective-color": objective.color } as CSSProperties
                  }
                >
                  <span className={styles.objectiveNumber}>
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h3 className={styles.objectiveTitle}>{objective.title}</h3>
                  <p className={styles.objectiveBody}>{objective.body}</p>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── WHAT WE DO ── */}
      <section className={styles.doSection}>
        <div className="container">
          <ScrollReveal>
            <div className={styles.sectionHeader}>
              <p className={styles.eyebrow}>What we actually do</p>
              <h2 className={`${styles.sectionTitle} heading-font`}>
                Four tracks, run all year
              </h2>
              <p className={styles.sectionSubtitle}>
                Members pick a track and work through it with mentors, alongside
                the workshops, study jams, speaker sessions and hackathons that
                run across the calendar.
              </p>
            </div>
          </ScrollReveal>

          <div className={styles.trackStrip}>
            {tracks.map((track, i) => (
              <ScrollReveal key={track.id} delay={i * 70}>
                <div
                  className={styles.trackChip}
                  style={{ "--chip-color": track.color } as CSSProperties}
                >
                  <span className={styles.trackIcon} aria-hidden="true">
                    {track.icon}
                  </span>
                  <div>
                    <p className={styles.trackName}>{track.shortTitle}</p>
                    <p className={styles.trackTags}>
                      {track.tags.slice(0, 3).join(" · ")}
                    </p>
                  </div>
                </div>
              </ScrollReveal>
            ))}
          </div>

          <ScrollReveal>
            <div className={styles.doActions}>
              <Link href="/tracks" className="btn-primary">
                Explore the learning paths
              </Link>
              <Link href="/events" className="btn-outline">
                See upcoming events
              </Link>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* ── STRUCTURE ── */}
      <section className={styles.structureSection}>
        <div className="container">
          <ScrollReveal>
            <div className={styles.sectionHeader}>
              <p className={styles.eyebrow}>How we&apos;re organised</p>
              <h2 className={`${styles.sectionTitle} heading-font`}>
                {memberCount} organizers, six departments
              </h2>
              <p className={styles.sectionSubtitle}>
                A campus lead and campus co-leads oversee the chapter. The
                day-to-day work sits with the departments below, each with its
                own lead.
              </p>
            </div>
          </ScrollReveal>

          <div className={styles.deptGrid}>
            {departments.map((dept, i) => {
              const count = teamMembers.filter((m) =>
                m.role.startsWith(dept.match),
              ).length;
              return (
                <ScrollReveal key={dept.name} delay={i * 60}>
                  <div className={styles.deptCard}>
                    <div className={styles.deptHead}>
                      <h3 className={styles.deptName}>{dept.name}</h3>
                      {count > 0 && (
                        <span className={styles.deptCount}>{count}</span>
                      )}
                    </div>
                    <p className={styles.deptBody}>{dept.body}</p>
                  </div>
                </ScrollReveal>
              );
            })}
          </div>

          <ScrollReveal>
            <div className={styles.campusStrip}>
              <p className={styles.campusStripLabel}>Running across</p>
              <div className={styles.campusPills}>
                {campuses.map((campus) => (
                  <span key={campus.id} className={styles.campusPill}>
                    <MapPin aria-hidden="true" size={16} />
                    {campus.name}
                  </span>
                ))}
              </div>
              <Link href="/team" className={styles.campusStripLink}>
                See who runs what →
              </Link>
            </div>
          </ScrollReveal>
        </div>
      </section>
    </main>
  );
}
