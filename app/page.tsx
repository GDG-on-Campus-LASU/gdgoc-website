import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { type CSSProperties, Suspense } from "react";
import { Decode } from "./Decode";
import { Greeting } from "./Greeting";
import { GridLight } from "./GridLight";
import { FooterStickers } from "./FooterStickers";
import { chapter, Mark, Masthead } from "./Masthead";
import { Arches, Sticker } from "./Sticker";
import { Terminal } from "./Terminal";
import { TopicRail } from "./TopicRail";
import { conductSections } from "./lib/content-input";
import { eventGroups, lagosToday } from "./lib/chapter-content";
import { readAllEvents } from "./lib/synced-content";
import { readCodeOfConduct } from "./lib/content-store";
import { FooterLinks, FooterSites, FooterWord } from "./SiteFooter";

const calendar = `${chapter}#data-block-for-upcomingEvents-Z6QAvnSeCT`;
const eventDay = new Intl.DateTimeFormat("en-NG", { day: "2-digit", timeZone: "UTC" });
const eventMonth = new Intl.DateTimeFormat("en-NG", { month: "short", timeZone: "UTC" });

const topics = [
  {
    name: "Web Development",
    icon: "code",
    copy: "Build websites, apps and useful things for the web.",
  },
  {
    name: "Mobile Development",
    icon: "phone",
    copy: "Create experiences that fit in your pocket.",
  },
  {
    name: "Cloud & DevOps",
    icon: "cloud",
    copy: "Learn how an idea gets deployed and stays online.",
  },
  {
    name: "AI & Machine Learning",
    icon: "star",
    copy: "Experiment with models and turn a small idea into a working demo.",
  },
  {
    name: "Open Source",
    icon: "orbit",
    copy: "Read real code, collaborate in public and make your first contribution.",
  },
  {
    name: "UI & UX Design",
    icon: "design",
    copy: "Shape an interface around what people actually need.",
  },
] as const;

function Arrow({ long = false }: { long?: boolean }) {
  return long ? (
    <svg
      className="long-arrow"
      viewBox="0 0 130 42"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M1 21h126m0 0c-15-3-23-9-26-19m26 19c-15 3-23 9-26 19"
        stroke="currentColor"
        strokeWidth="2"
      />
    </svg>
  ) : (
    <svg className="arrow" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M4 12h15m-6-6 6 6-6 6"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

async function UpcomingPreview() {
  await connection();
  const { events, failed } = await readAllEvents();
  const { upcoming, open } = eventGroups(events, lagosToday());
  const next = [...upcoming, ...open].slice(0, 3);
  if (failed && !next.length) return <p className="intro" role="alert">Couldn’t load upcoming events. <Link className="underline" href="/events">Try the events page</Link>.</p>;
  if (!next.length) return <p className="intro">No upcoming events are listed right now. <a className="font-bold underline! underline-offset-4" href={chapter}>Join the chapter</a> to hear about the next one.</p>;
  const icons = ["star", "code", "orbit"] as const;
  const terminal = [
    { text: "gdgoc events --next", kind: "command" as const },
    ...next.map(({ title, startDate }) => ({ text: `→ ${title} (${startDate ? `${eventDay.format(new Date(startDate))} ${eventMonth.format(new Date(startDate))}` : "open now"})` })),
    { text: `✓ ${next.length} to join`, kind: "done" as const },
    { text: "gdgoc tracks --list", kind: "command" as const },
    ...topics.map(({ name }) => ({ text: `→ ${name}` })),
    { text: "gdgoc build --with friends", kind: "command" as const },
  ];
  return <ul className="event-list">
    {next.map((event, index) => {
      const start = event.startDate ? new Date(event.startDate) : null;
      return <li key={event.id}>
        <Link href={`/events#event-${event.id}`}>
          <div className="event-poster">
            {start ? <time dateTime={event.startDate}><strong>{eventDay.format(start)}</strong>{eventMonth.format(start)}</time> : <p className="event-open"><strong>Open</strong>now</p>}
            <Sticker type={icons[index]} />
            <span aria-hidden="true">GDGOC LASU</span>
          </div>
          <div className="event-body [overflow-wrap:anywhere]"><h3>{event.title}</h3><span>Event details <Arrow /></span></div>
        </Link>
      </li>;
    })}
    {next.length < 3 && <li className="event-terminal" data-events={next.length} style={{ "--spare": 3 - next.length } as CSSProperties} aria-hidden="true"><Terminal title="gdgoc-lasu" lines={terminal} /></li>}
  </ul>;
}

async function ConductPreview() {
  await connection();
  const conduct = await readCodeOfConduct();
  const titles = conductSections(conduct.body).sections.slice(0, 4).map(({ heading }) => heading);
  const icons = ["people", "star", "code", "orbit"] as const;
  return <section className="conduct section" id="conduct" aria-labelledby="conduct-title">
    <div className="section-inner conduct-inner">
      <div>
        <p className="code-tag" aria-hidden="true"><Decode>{"<conduct>"}</Decode></p>
        <h2 id="conduct-title">Look out for each other.</h2>
        <p className="intro">Everyone should feel welcome here. Our code of conduct covers how we treat each other across the chapter.</p>
        <Link className="button" href="/code-of-conduct">Read the code of conduct <Arrow /></Link>
      </div>
      {titles.length > 0 && <ul className="conduct-slips" aria-label="From the code of conduct">
        {titles.map((title, index) => <li key={index}><span>{title}</span><Sticker type={icons[index]} /></li>)}
      </ul>}
    </div>
  </section>;
}

export default function Home() {
  return (
    <>
      <Masthead page="home" />
      <main id="main">
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero-inner">
            <div className="hero-copy">
              <Mark className="hero-mark" />
              <div className="greeting" aria-hidden="true">
                <Greeting />
                <Arrow long />
              </div>
              <h1 id="hero-title">
                <span className="hero-first">
                  <Arches /> Learn, build
                </span>{" "}
                and ship <span className="hero-mark-under">together.</span>
              </h1>
              <p>
                GDGOC LASU is where students at Lagos State University learn new
                tech, build real projects and share what they know.
              </p>
              <div className="hero-actions">
                <a className="button" href={chapter}>
                  Join our community
                </a>
                <span className="dots" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </span>
              </div>
            </div>
            <div className="collage" aria-hidden="true">
              <div className="plate plate-a">
                <div className="plate-art">
                  <Image src="/lasu/tech-x-3-group.webp" alt="" fill sizes="(max-width: 760px) 45vw, (max-width: 1600px) 23vw, 350px" />
                </div>
                <span className="plate-mark"><Mark /></span>
                <span className="plate-corner"><Sticker type="star" /></span>
              </div>
              <div className="plate plate-b">
                <div className="plate-art">
                  <Image src="/lasu/tech-x-3-students.webp" alt="" fill sizes="(max-width: 760px) 40vw, (max-width: 1600px) 21vw, 310px" />
                </div>
                <span className="plate-mark"><Mark /></span>
                <span className="plate-corner slashes">{"//"}</span>
              </div>
              <div className="plate plate-c">
                <div className="plate-art">
                  <Image src="/lasu/tech-x-3-crowd.webp" alt="" fill sizes="(max-width: 760px) 42vw, (max-width: 1600px) 22vw, 330px" />
                </div>
                <span className="plate-mark"><Mark /></span>
                <span className="plate-corner"><Sticker type="orbit" /></span>
              </div>
            </div>
          </div>
        </section>
        <div className="campus-strip">
          <div className="campus-track">
            {Array.from({ length: 8 }, (_, copy) => (
              <div className={copy ? "campus-item campus-copy" : "campus-item"} key={copy} aria-hidden={copy > 0 || undefined}>
                <Mark /> <span>Built for students at Lagos State University</span>
              </div>
            ))}
          </div>
        </div>
        <section
          className="activities section"
          id="community"
          aria-labelledby="community-title"
        >
          <div className="section-inner">
            <p className="code-tag" aria-hidden="true"><Decode>{"<community>"}</Decode></p>
            <div className="community-heading">
              <h2 id="community-title">
                Learn it. Build it.
                <br /> Share it.
              </h2>
              <div className="community-lead">
                <p className="intro">
                  Start where you are. Bring a question, an idea or something
                  you’ve been working on.
                </p>
                <Sticker type="star" />
              </div>
            </div>
            <div className="activity-grid">
              <article>
                <div className="activity-corner">
                  <Arches />
                </div>
                <h3>Learn</h3>
                <p>
                  Get hands-on with new tools and learn alongside other
                  students.
                </p>
              </article>
              <article>
                <div className="activity-corner">
                  <Sticker type="code" />
                </div>
                <h3>Build</h3>
                <p>
                  Find teammates, turn ideas into demos and learn by shipping.
                </p>
              </article>
              <article>
                <div className="activity-corner">
                  <Arrow long />
                </div>
                <h3>Share</h3>
                <p>
                  Show what you made and talk through what you learned along the
                  way.
                </p>
              </article>
              <article>
                <div className="activity-corner">
                  <Sticker type="orbit" />
                </div>
                <h3>Connect</h3>
                <p>
                  Meet other builders on campus and find people to build with.
                </p>
              </article>
            </div>
          </div>
        </section>
        <section
          className="tracks section"
          id="tracks"
          aria-labelledby="tracks-title"
        >
          <div className="section-inner"><p className="code-tag" aria-hidden="true"><Decode>{"<tracks>"}</Decode></p></div>
          <div className="section-inner tracks-heading">
            <h2 id="tracks-title">
              Pick a track.
              <br /> Find your people.
            </h2>
            <p className="intro">
              Not sure where to start? Browse a few things you can explore, then
              check the chapter calendar for a session that interests you.
            </p>
          </div>
          <TopicRail chapter={chapter}>
            {topics.map((topic) => (
              <li className="topic-card" key={topic.name}>
                <div className="topic-art">
                  <Sticker type={topic.icon} />
                </div>
                <h3>{topic.name}</h3>
                <p>{topic.copy}</p>
              </li>
            ))}
          </TopicRail>
        </section>
        <section className="events section" id="events">
          <GridLight />
          <div className="section-inner">
            <p className="code-tag" aria-hidden="true"><Decode>{"<events>"}</Decode></p>
            <div className="section-heading">
              <h2>Come to the next one.</h2>
              <Sticker type="star" />
            </div>
            <Suspense fallback={<p className="intro" role="status">Loading upcoming events…</p>}><UpcomingPreview /></Suspense>
            <div className="calendar-action flex-wrap">
              <Arrow long />
              <Link className="button button-yellow" href="/events">View all events</Link>
              <a className="font-bold underline underline-offset-4" href={calendar}>Official GDG calendar</a>
            </div>
          </div>
        </section>
        <Suspense fallback={null}><ConductPreview /></Suspense>
        <section className="featured section" id="featured">
          <div className="section-inner">
            <p className="code-tag" aria-hidden="true"><Decode>{"<ship it>"}</Decode></p>
            <div className="section-heading">
              <h2>
                Built at LASU.
                <br /> Shared with others.
              </h2>
              <Sticker type="star" />
            </div>
            <article className="feature-card">
              <div className="feature-art" aria-hidden="true">
                <div className="feature-plate">
                  <Mark />
                  <span>
                    BUILD
                    <br />
                    AT
                    <br />
                    LASU<span className="feature-period">.</span>
                  </span>
                  <Sticker type="star" />
                </div>
              </div>
              <div className="feature-copy">
                <h3>Build with the chapter</h3>
                <p>Learn alongside other LASU students, try new tools and share what you build. Start at the official chapter page.</p>
                <ul aria-label="Chapter activities">
                  <li>Learn</li>
                  <li>Build</li>
                  <li>Share</li>
                </ul>
                <a className="button" href={chapter}>Explore the chapter <Arrow /></a>
              </div>
            </article>
          </div>
        </section>
        <div id="footer-reveal" aria-hidden="true" />
      </main>
      <footer className="footer section" id="join">
        <GridLight />
        <div className="section-inner">
          <FooterStickers>
            <div className="footer-sticker">
              <Sticker type="star" />
            </div>
            <div className="footer-sticker">
              <Sticker type="orbit" />
            </div>
            <div className="footer-sticker">
              <Mark />
            </div>
            <div className="footer-sticker">Ship it!</div>
            <div className="footer-sticker">
              <Sticker type="code" />
            </div>
            <div className="footer-sticker">
              <Sticker type="cloud" />
            </div>
            <div className="footer-sticker">
              <Sticker type="phone" />
            </div>
            <div className="footer-sticker">
              <Sticker type="people" />
            </div>
            <div className="footer-sticker">
              <Arches />
            </div>
            <div className="footer-sticker">
              <Sticker type="design" />
            </div>
          </FooterStickers>
          <h2>Come build with us.</h2>
          <p className="intro">
            Pick a topic, come to a session and make something with other LASU
            students.
          </p>
          <div className="footer-actions">
            <a className="button button-yellow" href={chapter}>
              Join our community
            </a>
            <a className="button button-outline" href={calendar}>
              View the calendar
            </a>
          </div>
          <FooterLinks />
          <FooterWord />
          <FooterSites />
          <p className="footer-caption">
            Google Developer Groups on Campus, Lagos State University
          </p>
        </div>
      </footer>
    </>
  );
}
