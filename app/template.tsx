import { type ReactNode, ViewTransition } from "react";

/** A template is rebuilt on every page change, so the old page can leave while the new one arrives (see motion.css). */
export default function Template({ children }: { children: ReactNode }) {
  return <ViewTransition enter="page" exit="page" default="none"><div>{children}</div></ViewTransition>;
}
