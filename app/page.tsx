import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { FooterStickers } from "./FooterStickers";
import { chapter, Mark, Masthead } from "./Masthead";
import { TopicRail } from "./TopicRail";
import { readEventSchedule } from "./lib/content-store";

const calendar = `${chapter}#data-block-for-upcomingEvents-Z6QAvnSeCT`;
const eventDay = new Intl.DateTimeFormat("en-NG", { day: "2-digit", timeZone: "Africa/Lagos" });
const eventMonth = new Intl.DateTimeFormat("en-NG", { month: "short", timeZone: "Africa/Lagos" });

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

function Arches() {
  return (
    <svg className="arches" viewBox="0 0 130 28" fill="none" aria-hidden="true">
      <path
        d="M1 3c0 27 32 27 32 0 0 27 32 27 32 0 0 27 32 27 32 0 0 27 32 27 32 0"
        stroke="currentColor"
        strokeWidth="2.3"
      />
    </svg>
  );
}

function Sticker({
  type,
}: {
  type: "star" | "code" | "orbit" | "people" | "phone" | "cloud" | "design";
}) {
  const paths = {
    star: "M32 3v58M3 32h58M11 11l42 42m0-42L11 53",
    code: "M21 14 4 32l17 18m22-36 17 18-17 18M39 7 25 57",
    orbit:
      "M32 4a28 28 0 1 0 0 56 28 28 0 0 0 0-56Zm0 0c-18 0-18 56 0 56s18-56 0-56ZM6 23h52M6 41h52",
    people:
      "M24 14a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm-18 40v-4a18 18 0 0 1 36 0v4Zm38-39a8 8 0 0 1 0 16m2 8a14 14 0 0 1 12 13v2",
    phone:
      "M23 5h18a6 6 0 0 1 6 6v42a6 6 0 0 1-6 6H23a6 6 0 0 1-6-6V11a6 6 0 0 1 6-6Zm6 8h6m-5 38h4",
    cloud: "M18 50a12 12 0 1 1 0-24 15 15 0 0 1 29-2h2a13 13 0 1 1 0 26Z",
    design: "M8 9h48v46H8Zm0 13h48M20 36h24m-24 9h13",
  };
  return (
    <svg className="sticker" viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <path
        d={paths[type]}
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

async function UpcomingPreview() {
  await connection();
  const schedule = await readEventSchedule();
  if (schedule === null) return <p className="intro" role="alert">Couldn’t load upcoming events. <Link className="underline" href="/events">Try the events page</Link>.</p>;
  const { upcoming } = schedule;
  if (!upcoming.length) return <p className="intro">No upcoming events are listed right now.</p>;
  const icons = ["star", "code", "orbit"] as const;
  return <ul className="event-list">
    {upcoming.slice(0, 3).map((event, index) => {
      const start = new Date(event.startsAt);
      return <li key={event.id}>
        <Link href={`/events#event-${event.id}`}>
          <div className="event-poster">
            <time dateTime={event.startsAt}><strong>{eventDay.format(start)}</strong>{eventMonth.format(start)}</time>
            <Sticker type={icons[index]} />
            <span aria-hidden="true">GDGOC LASU</span>
          </div>
          <div className="event-body [overflow-wrap:anywhere]"><h3>{event.title}</h3><span>Event details <Arrow /></span></div>
        </Link>
      </li>;
    })}
  </ul>;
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
                <span>
                  <i>H</i>
                  <i>e</i>
                  <i>l</i>
                  <i>l</i>
                  <i>o</i>
                </span>
                <Arrow long />
              </div>
              <h1 id="hero-title">
                <span className="hero-first">
                  <Arches /> Learn, build
                </span>{" "}
                and ship together.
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
                  <span>GDGOC LASU</span>
                  <b>
                    LASU
                    <br />
                    TECH<span className="tech-x">X</span>
                  </b>
                  <small>BUILD TOGETHER</small>
                </div>
                <span className="plate-mark">
                  <Mark />
                </span>
                <span className="plate-corner">
                  <Sticker type="star" />
                </span>
              </div>
              <div className="plate plate-b">
                <div className="plate-art">
                  <Sticker type="code" />
                  <b>
                    Build
                    <br />
                    with AI.
                  </b>
                </div>
                <span className="plate-mark">
                  <Mark />
                </span>
                <span className="plate-corner slashes">{"//"}</span>
              </div>
              <div className="plate plate-c">
                <div className="plate-art">
                  <span>GDGOC LASU</span>
                  <b>
                    Build with
                    <br />
                    Gemma.
                  </b>
                  <small>COMMUNITY AI HACKATHON</small>
                </div>
                <span className="plate-mark">
                  <Mark />
                </span>
                <span className="plate-corner">
                  <Sticker type="orbit" />
                </span>
              </div>
            </div>
          </div>
        </section>
        <div className="campus-strip">
          <Mark /> <span>Built for students at Lagos State University</span>
        </div>
        <section
          className="activities section"
          id="community"
          aria-labelledby="community-title"
        >
          <div className="section-inner">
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
          <div className="section-inner">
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
        <section className="featured section" id="featured">
          <div className="section-inner">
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
          <nav className="footer-bottom" aria-label="Footer navigation">
            <a href="#home">Home</a>
            <a href="#community">Community</a>
            <Link href="/events">Events</Link>
            <a href="#featured">Featured</a>
            <a href={chapter}>Join us</a>
          </nav>
          <div className="footer-word" aria-hidden="true">
            GDGOC LASU
          </div>
          <p className="footer-caption">
            Google Developer Groups on Campus, Lagos State University
          </p>
        </div>
      </footer>
    </>
  );
}
