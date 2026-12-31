/** Query keys in one place, so a mutation always invalidates the key its list was read under. */

export const queryKeys = {
  tenure: {
    all: ['tenure'] as const,
    settings: () => ['tenure', 'settings'] as const,
  },
  posts: {
    all: ['posts'] as const,
    list: () => ['posts', 'list'] as const,
  },
  submissions: {
    all: ['submissions'] as const,
    mine: (account: string | null) => ['submissions', account, 'mine'] as const,
    detail: (account: string | null, id: string) => ['submissions', account, 'detail', id] as const,
  },
} as const;
