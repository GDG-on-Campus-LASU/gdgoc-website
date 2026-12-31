'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import AccountBar from '../AccountBar';
import {
  useDeleteSubmission,
  useMySubmissions,
  useSendSubmissionForReview,
  useWithdrawSubmission,
} from '../../lib/api/hooks';
import type { Submission, SubmissionStatus } from '../../lib/api/types';
import { PROGRESS_STEPS, STATUS_INFO, STATUS_ORDER } from './statuses';
import shared from '../submissions.module.css';
import styles from './MySubmissions.module.css';

type Filter = 'all' | SubmissionStatus;

function formatUpdated(iso: string): string {
  return new Date(iso).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function isEditable(submission: Submission): boolean {
  return submission.status === 'draft' || submission.status === 'changes_requested';
}

function isDeletable(submission: Submission): boolean {
  return isEditable(submission) || submission.status === 'pending';
}

function byPriorityThenRecent(a: Submission, b: Submission): number {
  const priority = STATUS_INFO[a.status].priority - STATUS_INFO[b.status].priority;
  return priority || b.updatedAt.localeCompare(a.updatedAt);
}

function countByStatus(submissions: Submission[]): Record<SubmissionStatus, number> {
  const counts = Object.fromEntries(STATUS_ORDER.map((status) => [status, 0])) as Record<
    SubmissionStatus,
    number
  >;
  submissions.forEach((submission) => {
    counts[submission.status] += 1;
  });
  return counts;
}

export default function MySubmissions() {
  const submissions = useMySubmissions();
  const send = useSendSubmissionForReview();
  const withdraw = useWithdrawSubmission();
  const remove = useDeleteSubmission();
  const [filter, setFilter] = useState<Filter>('all');

  const all = useMemo(
    () => [...(submissions.data ?? [])].sort(byPriorityThenRecent),
    [submissions.data],
  );
  const counts = useMemo(() => countByStatus(all), [all]);
  const visible = filter === 'all' ? all : all.filter((submission) => submission.status === filter);
  const actionError = send.error ?? withdraw.error ?? remove.error;

  function confirmDelete(submission: Submission) {
    if (window.confirm(`Delete "${submission.title}"? This cannot be undone.`)) {
      remove.mutate(submission.id);
    }
  }

  if (submissions.isPending) {
    return (
      <div className={styles.skeletons} aria-busy="true" aria-label="Loading your posts">
        {[0, 1, 2].map((i) => (
          <div key={i} className={styles.skeleton} />
        ))}
      </div>
    );
  }

  if (submissions.isError) {
    return (
      <p className={shared.error} role="alert">
        {submissions.error.status === 401
          ? 'Your sign-in expired. Please sign in again.'
          : submissions.error.message}
      </p>
    );
  }

  return (
    <>
      <AccountBar />

      {actionError && (
        <p className={shared.error} role="alert">
          {actionError.message}
        </p>
      )}

      {all.length === 0 ? (
        <div className={styles.empty}>
          <p className={styles.emptyTitle}>Nothing here yet.</p>
          <p className={styles.emptyText}>
            Write up a session you attended, a bug you fixed or something you built. A lead reads
            every post before it goes live.
          </p>
          <Link href="/blog/write" className="btn-primary">
            Write your first post
          </Link>
        </div>
      ) : (
        <>
          <div className={styles.filters} role="group" aria-label="Filter by status">
            <button
              type="button"
              className={styles.filter}
              aria-pressed={filter === 'all'}
              onClick={() => setFilter('all')}
            >
              All <span className={styles.count}>{all.length}</span>
            </button>
            {STATUS_ORDER.filter((status) => counts[status] > 0).map((status) => (
              <button
                key={status}
                type="button"
                className={styles.filter}
                data-status={status}
                aria-pressed={filter === status}
                onClick={() => setFilter(status)}
              >
                {STATUS_INFO[status].label} <span className={styles.count}>{counts[status]}</span>
              </button>
            ))}
          </div>

          <ul className={styles.list}>
            {visible.map((submission) => (
              <SubmissionCard
                key={submission.id}
                submission={submission}
                isBusy={send.isPending || withdraw.isPending || remove.isPending}
                onSend={() => send.mutate(submission.id)}
                onWithdraw={() => withdraw.mutate(submission.id)}
                onDelete={() => confirmDelete(submission)}
              />
            ))}
          </ul>
        </>
      )}
    </>
  );
}

interface SubmissionCardProps {
  submission: Submission;
  isBusy: boolean;
  onSend: () => void;
  onWithdraw: () => void;
  onDelete: () => void;
}

function SubmissionCard({ submission, isBusy, onSend, onWithdraw, onDelete }: SubmissionCardProps) {
  const info = STATUS_INFO[submission.status];
  const isBlocked = submission.status === 'changes_requested' || submission.status === 'rejected';

  return (
    <li className={styles.card} data-status={submission.status}>
      <div className={styles.cardHead}>
        <p className={styles.meta}>
          {submission.category && <span className={styles.category}>{submission.category}</span>}
          <span>Updated {formatUpdated(submission.updatedAt)}</span>
        </p>
        <span className={styles.status} data-status={submission.status}>
          {info.label}
        </span>
      </div>

      <h2 className={styles.title}>{submission.title || 'Untitled post'}</h2>
      {submission.excerpt && <p className={styles.excerpt}>{submission.excerpt}</p>}

      <ol className={styles.progress} aria-label={`Progress: ${info.label}`}>
        {PROGRESS_STEPS.map((step, i) => (
          <li
            key={step}
            className={styles.step}
            data-state={
              i < info.step ? 'done' : i === info.step ? (isBlocked ? 'blocked' : 'current') : 'todo'
            }
          >
            {i === info.step && isBlocked ? info.label : step}
          </li>
        ))}
      </ol>

      {submission.reviewNote && (
        <div className={styles.reviewNote}>
          <p className={styles.reviewLabel}>Note from the reviewer</p>
          <p>{submission.reviewNote}</p>
        </div>
      )}

      <div className={styles.actions}>
        {isEditable(submission) && (
          <Link href={`/blog/write?id=${submission.id}`} className={`${styles.action} ${styles.actionPrimary}`}>
            Edit
          </Link>
        )}
        {isEditable(submission) && (
          <button type="button" className={styles.action} disabled={isBusy} onClick={onSend}>
            Send for review
          </button>
        )}
        {submission.status === 'pending' && (
          <button type="button" className={styles.action} disabled={isBusy} onClick={onWithdraw}>
            Withdraw to edit
          </button>
        )}
        {submission.status === 'approved' && submission.postSlug && (
          <Link href={`/blog/${submission.postSlug}`} className={`${styles.action} ${styles.actionPrimary}`}>
            View post
          </Link>
        )}
        {isDeletable(submission) && (
          <button
            type="button"
            className={`${styles.action} ${styles.actionDanger}`}
            disabled={isBusy}
            onClick={onDelete}
          >
            Delete
          </button>
        )}
      </div>
    </li>
  );
}
