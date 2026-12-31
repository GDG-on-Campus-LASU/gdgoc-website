"use client";

import { useEffect, useState } from "react";

// Hello in English, Yoruba, Hausa and Igbo, then back to where it began.
const greetings = ["Hello", "Bawo", "Sannu", "Ndewo"];

export function Greeting() {
  const [turn, setTurn] = useState(0);
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    if (turn === greetings.length || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setTimeout(() => setTurn((current) => current + 1), turn ? 1700 : 3000);
    return () => clearTimeout(timer);
  }, [turn, touched]);

  const word = greetings[turn % greetings.length];
  // Tapping it once it has finished runs through the greetings again.
  return <span className="greeting-word" data-again={turn > 0 || undefined} key={word} onClick={() => { if (turn === greetings.length) { setTurn(1); setTouched(!touched); } }}>
    {Array.from(word, (letter, index) => <i key={index}>{letter}</i>)}
  </span>;
}
