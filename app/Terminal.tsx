"use client";

import { type CSSProperties, useEffect, useRef } from "react";

export type TerminalLine = { text: string; kind?: "command" | "done" };

/** Types its lines out once, when it scrolls into view. It repeats what the page already says, so it is hidden from assistive technology. */
export function Terminal({ title, lines }: { title: string; lines: TerminalLine[] }) {
  const screen = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = screen.current!;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      element.dataset.run = "";
      observer.disconnect();
    }, { threshold: 0.35 });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  // Commands are typed letter by letter; their output appears at once, after a short wait.
  const typing = ({ text, kind }: TerminalLine) => kind === "command" ? text.length * 42 : 1;
  const waits = lines.map((_, index) => lines.slice(0, index).reduce((total, line) => total + typing(line) + (line.kind || lines[lines.indexOf(line) + 1]?.kind ? 380 : 90), 300));
  return <div ref={screen} className="terminal" aria-hidden="true">
    <p className="terminal-bar"><i /><i /><i /><span>{title}</span></p>
    <div className="terminal-lines">
      {lines.map((line, index) => <p key={index} data-kind={line.kind} style={{ "--wait": `${waits[index]}ms`, "--typing": `${typing(line)}ms`, "--letters": line.text.length } as CSSProperties}>
        <span>{line.text}</span>
      </p>)}
      <p className="terminal-end" style={{ "--wait": `${waits.at(-1)! + 500}ms`, "--typing": "1ms", "--letters": 1 } as CSSProperties}><span><b /></span></p>
    </div>
  </div>;
}
