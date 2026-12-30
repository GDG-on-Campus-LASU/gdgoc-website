import type { Metadata } from "next";
import { connection } from "next/server";
import { type ReactNode, Suspense } from "react";
import { Mark, Masthead } from "../Masthead";
import { RetryButton } from "../RetryButton";
import { Arches, Sticker } from "../Sticker";
import { conductSections } from "../lib/content-input";
import { readCodeOfConduct } from "../lib/content-store";
import styles from "./conduct.module.css";

export const metadata: Metadata = {
  title: "Code of conduct | GDGOC LASU",
  description: "How GDGOC LASU expects members and guests to treat each other.",
};

const date = new Intl.DateTimeFormat("en-NG", { dateStyle: "long", timeZone: "Africa/Lagos" });

const seamIcons = ["people", "star", "code", "orbit"] as const;
const marginIcons = ["cloud", "star", "phone", "code", "design", "orbit"] as const;

function Paragraphs({ items }: { items: string[] }) {
  return items.map((paragraph, index) => <p key={index}>{paragraph}</p>);
}

function Layout({ intro, children }: { intro?: ReactNode; children: ReactNode }) {
  return <>
    <header className={styles.hero}>
      <div className={styles.shell}><h1 className={styles.title}>Code of conduct</h1>{intro}</div>
      <Mark className={styles.mark} />
      <span className={`${styles.badge} ${styles.star}`}><Sticker type="star" /></span>
      <span className={`${styles.badge} ${styles.people}`}><Sticker type="people" /></span>
      <span className={`${styles.badge} ${styles.code}`}><Sticker type="code" /></span>
      <span className={styles.arches}><Arches /></span>
    </header>
    <div className={styles.body}>
      <div className={styles.margins}>{marginIcons.map((type) => <Sticker key={type} type={type} />)}</div>
      <div className={styles.shell}>
        {children}
        <aside className={styles.google}>
          <p>Google also publishes community guidelines for its events.</p>
          <a className="button button-yellow" href="https://www.google.com/events/policy/anti-harassmentpolicy.html">Read Google’s guidelines</a>
        </aside>
      </div>
    </div>
  </>;
}

async function Conduct() {
  await connection();
  const conduct = await readCodeOfConduct();
  if (conduct.status === "unavailable") return <Layout><p role="alert" className={styles.note}>Couldn’t load the code of conduct. <RetryButton />.</p></Layout>;
  if (conduct.status === "not-found") return <Layout><p className={styles.note}>Our chapter’s code of conduct isn’t available yet.</p></Layout>;
  const { intro, sections } = conductSections(conduct.body);
  const opening = <div className={sections.length ? styles.intro : styles.plain}><Paragraphs items={intro} /></div>;
  return <Layout intro={sections.length > 0 && intro.length > 0 && opening}>
    {!sections.length && opening}
    {sections.map(({ heading, paragraphs }, index) => <section key={index} className={styles.rule}>
      {index % 2 === 1 && <span className={`${styles.badge} ${styles.seam}`}><Sticker type={seamIcons[(index >> 1) % seamIcons.length]} /></span>}
      <h2>{heading}</h2>
      <div className={styles.text}><Paragraphs items={paragraphs} /></div>
    </section>)}
    <p className={styles.updated}>Last updated <time dateTime={conduct.updatedAt}>{date.format(new Date(conduct.updatedAt))}</time></p>
  </Layout>;
}

export default function CodeOfConductPage() {
  return <>
    <Masthead />
    <main id="main" className={styles.page}>
      <Suspense fallback={<Layout><p role="status">Loading code of conduct…</p></Layout>}><Conduct /></Suspense>
    </main>
  </>;
}
