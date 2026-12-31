import type { Metadata } from 'next';
import { Suspense } from 'react';
import SplitHero from '../../components/SplitHero';
import { NoteCard } from '../../components/HeroArt';
import SignInGate from '../../components/SignInGate';
import WriteForm from './WriteForm';
import { WriterProvider } from '../../providers';
import { Masthead } from '../../Masthead';
import { SiteFooter } from '../../SiteFooter';
import styles from '../submissions.module.css';

export const metadata: Metadata = {
  title: 'Write for us | GDGOC LASU',
  description:
    'Write a post for the GDGOC LASU blog. A lead reviews every submission before it is published.',
  robots: { index: false, follow: false },
};

const WRITING_TIPS = [
  {
    lead: 'Write for someone a year behind you',
    text: 'Explain the step you found hard, not the ones everyone already knows.',
  },
  { lead: 'Break it up', text: 'A heading every few paragraphs, and code in code blocks.' },
  { lead: 'Show what you made', text: 'Add pictures, and link the repo, the demo or the slides.' },
  { lead: 'Keep it focused', text: 'One idea per post. Most good ones run 600 to 1,500 words.' },
];

const PUBLISHING_STEPS = [
  { value: '01', label: 'Write your draft' },
  { value: '02', label: 'Send it for review' },
  { value: '03', label: 'A lead reads it' },
  { value: '04', label: 'Published with your name' },
];

export default function WritePage() {
  return (
    <>
    <Masthead page="blog" />
    <main id="main" className={styles.main}>
      <SplitHero
        eyebrow="Write for us"
        titleStart="Got something worth"
        highlight="sharing"
        titleEnd="?"
        subtitle="Save a draft, send it for review, and a lead will publish it or tell you what to change."
        visual={
          <NoteCard
            kicker="Before you send it"
            title="Four things that make a post land"
            items={WRITING_TIPS}
            sticker="A lead reads every post"
          />
        }
        strip={PUBLISHING_STEPS}
        stripKind="steps"
      />
      <section className={styles.section}>
        <div className="container">
          <div className={styles.panel}>
            <WriterProvider><SignInGate>
              <Suspense fallback={null}>
                <WriteForm />
              </Suspense>
            </SignInGate></WriterProvider>
          </div>
        </div>
      </section>
    </main>
    <SiteFooter />
    </>
  );
}
