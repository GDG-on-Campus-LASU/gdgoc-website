'use client';

import { FormEvent, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import AccountBar from '../AccountBar';
import RichTextEditor from './RichTextEditor';
import { htmlToMarkdown, markdownToHtml } from './markdown';
import {
  useCreateSubmission,
  useMySubmission,
  usePosts,
  useSendSubmissionForReview,
  useUpdateSubmission,
} from '../../lib/api/hooks';
import type { ApiError } from '../../lib/api/client';
import type { Submission } from '../../lib/api/types';
import styles from '../submissions.module.css';

interface FormValues {
  title: string;
  category: string;
  excerpt: string;
  tags: string;
  bodyHtml: string;
}

const EMPTY_VALUES: FormValues = { title: '', category: '', excerpt: '', tags: '', bodyHtml: '' };

const MAX_MARKDOWN_LENGTH = 200000;

type Outcome = { kind: 'draft' } | { kind: 'sent' } | null;

function toValues(submission: Submission): FormValues {
  return {
    title: submission.title,
    category: submission.category,
    excerpt: submission.excerpt,
    tags: submission.tags.join(', '),
    bodyHtml: markdownToHtml(submission.markdown ?? ''),
  };
}

function parseTags(value: string): string[] {
  return value
    .split(',')
    .map((tag) => tag.trim().replace(/^#/, ''))
    .filter(Boolean);
}

function canEdit(submission: Submission): boolean {
  return submission.status === 'draft' || submission.status === 'changes_requested';
}

export default function WriteForm() {
  const editingId = useSearchParams().get('id') ?? '';
  const existing = useMySubmission(editingId);

  if (editingId && existing.isPending) return <p className={styles.note}>Loading your post…</p>;

  if (editingId && existing.isError) {
    return (
      <p className={styles.error} role="alert">
        {existing.error.status === 404
          ? 'That post could not be found in your account.'
          : existing.error.message}
      </p>
    );
  }

  return <Editor key={editingId} editingId={editingId} existing={existing.data} />;
}

function Editor({ editingId, existing }: { editingId: string; existing: Submission | undefined }) {
  const posts = usePosts();
  const create = useCreateSubmission();
  const update = useUpdateSubmission();
  const send = useSendSubmissionForReview();

  const [values, setValues] = useState<FormValues>(existing ? toValues(existing) : EMPTY_VALUES);
  const [outcome, setOutcome] = useState<Outcome>(null);
  const [error, setError] = useState<ApiError | null>(null);
  const [activeId, setActiveId] = useState(editingId);
  const [bodyProblem, setBodyProblem] = useState('');

  const isBusy = create.isPending || update.isPending || send.isPending;
  const isLocked = existing !== undefined && !canEdit(existing);
  const categories = posts.data?.categories ?? [];

  function setField(field: keyof FormValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    setOutcome(null);
  }

  async function save(shouldSend: boolean) {
    setError(null);
    setOutcome(null);
    setBodyProblem('');

    const markdown = htmlToMarkdown(values.bodyHtml);
    if (!markdown) {
      setBodyProblem('Write your post before saving.');
      return;
    }
    if (markdown.length > MAX_MARKDOWN_LENGTH) {
      setBodyProblem('This post is too long. Try splitting it into two.');
      return;
    }

    const body = {
      title: values.title.trim(),
      category: values.category.trim(),
      markdown,
      excerpt: values.excerpt.trim(),
      tags: parseTags(values.tags),
    };

    try {
      if (activeId) {
        await update.mutateAsync({ id: activeId, patch: body });
        if (shouldSend) await send.mutateAsync(activeId);
      } else {
        const created = (await create.mutateAsync({ ...body, submit: shouldSend })) as Submission;
        setActiveId(created.id);
      }
      setOutcome({ kind: shouldSend ? 'sent' : 'draft' });
    } catch (caught) {
      setError(caught as ApiError);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void save(false);
  }

  if (outcome?.kind === 'sent') {
    return (
      <div className={styles.success} role="status">
        <p>
          <strong>Sent for review.</strong> A lead will publish it or send it back with notes.
        </p>
        <p className={styles.actions}>
          <Link href="/blog/mine" className="btn-primary">
            See my posts
          </Link>
        </p>
      </div>
    );
  }

  return (
    <>
      <AccountBar />

      {existing?.status === 'changes_requested' && existing.reviewNote && (
        <p className={styles.note}>
          <strong>Changes requested:</strong> {existing.reviewNote}
        </p>
      )}

      {isLocked && (
        <p className={styles.note}>
          This post is {existing?.status} and can no longer be edited.{' '}
          <Link href="/blog/mine">Back to my posts</Link>
        </p>
      )}

      <form className={styles.form} onSubmit={handleSubmit}>
        <div className={styles.field}>
          <label htmlFor="title">Title</label>
          <input
            id="title"
            placeholder="e.g. What I learned shipping my first Firebase app"
            value={values.title}
            maxLength={250}
            required
            disabled={isLocked}
            onChange={(event) => setField('title', event.target.value)}
          />
        </div>

        <div className={styles.field}>
          <label htmlFor="category">Category</label>
          <input
            id="category"
            placeholder="e.g. Guides, Events, Cloud"
            list="blog-categories"
            value={values.category}
            maxLength={80}
            required
            disabled={isLocked}
            onChange={(event) => setField('category', event.target.value)}
          />
          <datalist id="blog-categories">
            {categories.map((category) => (
              <option key={category} value={category} />
            ))}
          </datalist>
        </div>

        <div className={styles.field}>
          <label htmlFor="excerpt">Summary</label>
          <textarea
            id="excerpt"
            placeholder="A short summary that makes people want to read the rest."
            rows={3}
            value={values.excerpt}
            maxLength={600}
            disabled={isLocked}
            onChange={(event) => setField('excerpt', event.target.value)}
          />
          <span className={styles.hint}>One or two sentences shown on the blog list.</span>
        </div>

        <div className={styles.field}>
          <label htmlFor="tags">Tags</label>
          <input
            id="tags"
            placeholder="e.g. firebase, beginners, web"
            value={values.tags}
            disabled={isLocked}
            onChange={(event) => setField('tags', event.target.value)}
          />
          <span className={styles.hint}>Comma separated, up to 25.</span>
        </div>

        <div className={styles.field}>
          <span id="post-body-label" className={styles.fieldLabel}>
            Post
          </span>
          <RichTextEditor
            labelId="post-body-label"
            initialHtml={values.bodyHtml}
            isDisabled={isLocked}
            onChange={(html) => setField('bodyHtml', html)}
          />
          <span className={styles.hint}>
            Use the toolbar for headings, lists, links, pictures and code. A picture on the first line
            becomes the cover. Links to other sites are marked nofollow.
          </span>
          {bodyProblem && (
            <span className={styles.error} role="alert">
              {bodyProblem}
            </span>
          )}
        </div>

        {error && (
          <p className={styles.error} role="alert">
            {error.fieldSummary}
          </p>
        )}

        {outcome?.kind === 'draft' && (
          <p className={styles.success} role="status">
            Draft saved. <Link href="/blog/mine">See my posts</Link>
          </p>
        )}

        <div className={styles.actions}>
          <button type="submit" className="btn-outline" disabled={isBusy || isLocked}>
            {isBusy ? 'Saving…' : 'Save draft'}
          </button>
          <button
            type="button"
            className="btn-primary"
            disabled={isBusy || isLocked}
            onClick={() => void save(true)}
          >
            Send for review
          </button>
        </div>
      </form>
    </>
  );
}
