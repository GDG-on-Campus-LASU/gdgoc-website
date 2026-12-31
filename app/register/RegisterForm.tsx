'use client';

import { FormEvent, useMemo, useState } from 'react';
import styles from './page.module.css';

type RegisterState =
  | { status: 'idle'; message: '' }
  | { status: 'loading'; message: '' }
  | { status: 'success'; message: string }
  | { status: 'error'; message: string };

const trackOptions = [
  'Software Development & Engineering',
  'Infrastructure & Security',
  'Data & AI',
  'Design & Management',
];

const levelOptions = ['100L', '200L', '300L', '400L', '500L', 'Postgraduate', 'Other'];
const experienceOptions = ['Beginner', 'Intermediate', 'Advanced'];

export default function RegisterForm() {
  const [state, setState] = useState<RegisterState>({ status: 'idle', message: '' });
  const [formVersion, setFormVersion] = useState(0);
  const [level, setLevel] = useState('');
  const [track, setTrack] = useState('');
  const [experience, setExperience] = useState('Beginner');

  const isLoading = state.status === 'loading';

  const successClassName = useMemo(() => {
    if (state.status === 'success') return styles.feedbackSuccess;
    if (state.status === 'error') return styles.feedbackError;
    return '';
  }, [state.status]);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!level) {
      setState({ status: 'error', message: 'Please select your level.' });
      return;
    }

    if (!track) {
      setState({ status: 'error', message: 'Please select your preferred track.' });
      return;
    }

    setState({ status: 'loading', message: '' });

    const form = event.currentTarget;
    const formData = new FormData(form);
    const payload = {
      fullName: String(formData.get('fullName') ?? ''),
      email: String(formData.get('email') ?? ''),
      phone: String(formData.get('phone') ?? ''),
      department: String(formData.get('department') ?? ''),
      level,
      track,
      experience,
      expectations: String(formData.get('expectations') ?? ''),
      website: String(formData.get('website') ?? ''),
      consent: formData.get('consent') === 'on',
    };

    try {
      const response = await fetch('/api/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const data = (await response.json()) as { message?: string };

      if (!response.ok) {
        setState({
          status: 'error',
          message: data.message ?? 'Unable to submit your registration right now. Please try again.',
        });
        return;
      }

      setState({
        status: 'success',
        message: data.message ?? 'Registration received successfully. We will contact you with next steps.',
      });
      form.reset();
      setLevel('');
      setTrack('');
      setExperience('Beginner');
      setFormVersion((current) => current + 1);
    } catch {
      setState({
        status: 'error',
        message: 'Network error while submitting. Please check your connection and try again.',
      });
    }
  };

  return (
    <main id="main" className={styles.main}>
      <section className={styles.registerSection}>
        <div className="container">
          <div className={styles.heroHeader}>
            <p className={styles.heroEyebrow}>Bootcamp Registration</p>
            <h1 className={`title-in ${styles.heroTitle}`}>Register for the GDGOC LASU Bootcamp</h1>
            <p className={styles.heroSubtitle}>
              Reserve your seat for our intensive learning experience. Once submitted, your details
              are securely captured and reviewed by our core team.
            </p>
          </div>

          <div className={styles.formShell}>
            <form key={formVersion} className={styles.formGrid} onSubmit={onSubmit} noValidate>
              <div className={styles.fieldGroup}>
                <label htmlFor="fullName">Full name</label>
                <input id="fullName" name="fullName" type="text" placeholder="e.g. Jane Doe" required minLength={2} maxLength={80} />
              </div>

              <div className={styles.fieldGroup}>
                <label htmlFor="email">Email address</label>
                <input id="email" name="email" type="email" placeholder="you@example.com" required maxLength={120} />
              </div>

              <div className={styles.fieldGroup}>
                <label htmlFor="phone">Phone number</label>
                <input id="phone" name="phone" type="tel" placeholder="e.g. +2348012345678" required minLength={7} maxLength={20} />
              </div>

              <div className={styles.fieldGroup}>
                <label htmlFor="department">Department / Faculty</label>
                <input id="department" name="department" type="text" placeholder="e.g. Computer Science" required minLength={2} maxLength={80} />
              </div>

              <div className={styles.fieldGroup}>
                <label htmlFor="level">Level</label>
                <select id="level" name="level" value={level} required onChange={(event) => setLevel(event.target.value)}>
                  <option value="" disabled>Select your level</option>
                  {levelOptions.map((option) => <option key={option} value={option}>{option}</option>)}
                </select>
              </div>

              <div className={styles.fieldGroup}>
                <label htmlFor="track">Preferred track</label>
                <select id="track" name="track" value={track} required onChange={(event) => setTrack(event.target.value)}>
                  <option value="" disabled>Select a learning track</option>
                  {trackOptions.map((option) => <option key={option} value={option}>{option}</option>)}
                </select>
              </div>

              <div className={styles.fieldGroup}>
                <label htmlFor="experience">Experience level</label>
                <select id="experience" name="experience" value={experience} required onChange={(event) => setExperience(event.target.value)}>
                  <option value="" disabled>Select your experience</option>
                  {experienceOptions.map((option) => <option key={option} value={option}>{option}</option>)}
                </select>
              </div>

              <div className={`${styles.fieldGroup} ${styles.fullWidth}`}>
                <label htmlFor="expectations">What do you want to gain from this bootcamp?</label>
                <textarea
                  id="expectations"
                  name="expectations"
                  rows={5}
                  placeholder="Share your goals in 1-3 short sentences"
                  required
                  minLength={10}
                  maxLength={500}
                />
              </div>

              <div className={styles.honeypot} aria-hidden="true">
                <label htmlFor="website">Website</label>
                <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
              </div>

              <div className={`${styles.fullWidth} ${styles.actionsRow}`}>
                <label className={styles.consentWrap}>
                  <input name="consent" type="checkbox" required />
                  <span>
                    I confirm that my details can be used for bootcamp communication and attendance updates.
                  </span>
                </label>

                <button type="submit" className="btn-primary" disabled={isLoading}>
                  {isLoading ? 'Submitting...' : 'Complete Registration'}
                </button>
              </div>

              {state.status !== 'idle' && (
                <p className={`${styles.feedback} ${successClassName}`} role="status" aria-live="polite">
                  {state.message}
                </p>
              )}
            </form>
          </div>
        </div>
      </section>
    </main>
  );
}
