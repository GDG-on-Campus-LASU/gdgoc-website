import type { SubmissionStatus } from '../../lib/api/types';

export interface StatusInfo {
  label: string;
  hint: string;
  step: number;
  priority: number;
}

export const STATUS_INFO: Record<SubmissionStatus, StatusInfo> = {
  changes_requested: {
    label: 'Changes requested',
    hint: 'A lead left notes. Edit the post and send it again.',
    step: 1,
    priority: 0,
  },
  draft: {
    label: 'Draft',
    hint: 'Only you can see it. Send it for review when it is ready.',
    step: 0,
    priority: 1,
  },
  pending: {
    label: 'In review',
    hint: 'A lead is reading it. You can withdraw it to keep editing.',
    step: 1,
    priority: 2,
  },
  approved: {
    label: 'Published',
    hint: 'It is live on the blog with your name on it.',
    step: 2,
    priority: 3,
  },
  rejected: {
    label: 'Not accepted',
    hint: 'It will not be published. The reviewer’s note says why.',
    step: 1,
    priority: 4,
  },
};

export const STATUS_ORDER = (Object.keys(STATUS_INFO) as SubmissionStatus[]).sort(
  (a, b) => STATUS_INFO[a].priority - STATUS_INFO[b].priority,
);

export const PROGRESS_STEPS = ['Draft', 'In review', 'Published'];
