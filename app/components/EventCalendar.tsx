"use client";

import {
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type CSSProperties,
} from "react";
import Link from "next/link";
import { Sticker } from "../Sticker";
import type { GdgEvent } from "../lib/api/types";
import {
  MONTH_NAMES,
  WEEKDAY_INITIALS,
  buildMonth,
  daysInMonth,
  formatLongDate,
  initialMonth,
  leadingBlanks,
  monthAgenda,
  parseISO,
  toISO,
  type CalendarItem,
} from "../lib/calendar";
import styles from "./EventCalendar.module.css";

/** At most this many items are drawn in a cell; the rest collapse into "+N more". */
const MAX_PER_CELL = 2;

/** "Today" never changes mid-session, so there is nothing to subscribe to. */
function subscribeNoop() {
  return () => {};
}

function getTodayISO() {
  const now = new Date();
  return toISO(now.getFullYear(), now.getMonth(), now.getDate());
}
/** null */
function getServerToday() {
  return null;
}

const kindLabel = { event: "Chapter event", holiday: "Public holiday", day: "Day to mark" } as const;

/** Each month has its own colour and pair of line drawings. */
const tones = ["var(--blue)", "var(--pink)", "var(--green)", "var(--tint-yellow)"];
const monthArt = [
  ["star", "phone"], ["people", "design"], ["code", "orbit"], ["design", "star"],
  ["cloud", "people"], ["orbit", "star"], ["phone", "code"], ["people", "cloud"],
  ["code", "star"], ["star", "people"], ["orbit", "design"], ["star", "cloud"],
] as const;

function countdown(iso: string, today: string) {
  const days = Math.round((parseISO(iso).getTime() - parseISO(today).getTime()) / 86_400_000);
  if (days < 0) return "";
  return days === 0 ? "Today" : days === 1 ? "Tomorrow" : `In ${days} days`;
}

interface EventCalendarProps {
  events: GdgEvent[];
  /** Today in Lagos, so the server and browser open on the same month. */
  openOn: string;
}

type Popup =
  | { type: "item"; item: CalendarItem }
  | { type: "day"; iso: string; items: CalendarItem[] };

export default function EventCalendar({ events, openOn }: EventCalendarProps) {
  const [view, setView] = useState(() => initialMonth(events, openOn));
  const [popup, setPopup] = useState<Popup | null>(null);

  /* The server has no business guessing the visitor's date, so it renders no
     "today" at all and the client fills it in on hydration. */
  const today = useSyncExternalStore(
    subscribeNoop,
    getTodayISO,
    getServerToday,
  );

  const byDay = useMemo(
    () =>
      buildMonth({
        events,
        year: view.year,
        month: view.month,
      }),
    [events, view.year, view.month],
  );

  /* Escape closes whatever is open. */
  useEffect(() => {
    if (!popup) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPopup(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [popup]);

  const move = (delta: number) => {
    setView((v) => {
      const next = new Date(v.year, v.month + delta, 1);
      return { year: next.getFullYear(), month: next.getMonth() };
    });
  };

  const goToToday = () => {
    const now = new Date();
    setView({ year: now.getFullYear(), month: now.getMonth() });
  };

  const blanks = leadingBlanks(view.year, view.month);
  const total = daysInMonth(view.year, view.month);
  const cells: (number | null)[] = [
    ...Array<null>(blanks).fill(null),
    ...Array.from({ length: total }, (_, i) => i + 1),
  ];
  while (cells.length % 7 !== 0) cells.push(null);

  const agenda = monthAgenda(byDay);
  const eventCount = agenda.filter(({ kind }) => kind === "event").length;
  const art = monthArt[view.month];

  return (
    <div className={styles.wrapper}>
      <div className={styles.calendar} style={{ "--tone": tones[view.month % 4] } as CSSProperties}>
        {/* Month bar */}
        <div className={styles.monthBar}>
          <div className={styles.monthNav}>
            <button
              type="button"
              className={styles.navBtn}
              onClick={() => move(-1)}
              title="Previous month"
              aria-label="Previous month"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M10 3L5 8L10 13"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
            <button
              type="button"
              className={styles.navBtn}
              onClick={() => move(1)}
              title="Next month"
              aria-label="Next month"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M6 3L11 8L6 13"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </div>

          <div className={styles.monthTitle} key={`${view.year}-${view.month}`}>
            <Sticker type={art[0]} />
            <h3 className={styles.monthName} aria-live="polite">
              {MONTH_NAMES[view.month]} <span>{view.year}</span>
            </h3>
            <Sticker type={art[1]} />
          </div>

          <button type="button" className={styles.todayBtn} onClick={goToToday}>
            Today
          </button>
        </div>

        <div className={styles.calendarViewport}>
          {/* Weekday header */}
          <div className={styles.weekRow}>
            {WEEKDAY_INITIALS.map((day, i) => (
              <span key={i} className={styles.weekday}>
                {day}
              </span>
            ))}
          </div>

          {/* Day grid */}
          <div className={styles.grid} key={`${view.year}-${view.month}`}>
            {cells.map((day, i) => {
              if (day === null) {
                return (
                  <div
                    key={`blank-${i}`}
                    className={styles.blankCell}
                    aria-hidden="true"
                  />
                );
              }

              const iso = toISO(view.year, view.month, day);
              const items = byDay.get(iso) ?? [];
              const isToday = today === iso;
              const shown = items.slice(0, MAX_PER_CELL);
              const hidden = items.length - shown.length;

              return (
                <div
                  key={iso}
                  style={{ "--order": day } as CSSProperties}
                  className={[
                    styles.cell,
                    i % 7 > 4 ? styles.weekendCell : "",
                    items.some(({ kind }) => kind === "holiday") ? styles.holidayCell : "",
                    isToday ? styles.todayCell : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                >
                  {items.length > 0 ? (
                    <button
                      type="button"
                      className={styles.dayNumberBtn}
                      onClick={() => setPopup({ type: "day", iso, items })}
                      aria-label={`${items.length} on ${formatLongDate(iso)}`}
                    >
                      {day}
                    </button>
                  ) : (
                    <span className={styles.dayNumber}>{day}</span>
                  )}

                  {shown.map((item) => (
                    <button
                      key={item.key}
                      type="button"
                      className={styles.eventBlock}
                      data-kind={item.kind}
                      style={{ "--event-color": item.color } as CSSProperties}
                      onClick={() => setPopup({ type: "item", item })}
                    >
                      <span className={styles.eventBlockLabel}>
                        {item.title}
                      </span>
                    </button>
                  ))}

                  {hidden > 0 && (
                    <button
                      type="button"
                      className={styles.moreBtn}
                      onClick={() => setPopup({ type: "day", iso, items })}
                    >
                      +{hidden} more
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Everything in the month, so its names are readable on a phone too */}
        <div className={styles.agenda}>
          <div className={styles.agendaHead}>
            <h4>In {MONTH_NAMES[view.month]}</h4>
            <p>{eventCount === 0 ? "No chapter events yet" : `${eventCount} chapter ${eventCount === 1 ? "event" : "events"}`}</p>
          </div>
          <ul className={styles.agendaList}>
            {agenda.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  className={styles.agendaItem}
                  data-past={today !== null && item.iso < today ? "" : undefined}
                  onClick={() => setPopup({ type: "item", item })}
                >
                  <span className={styles.agendaDate} style={{ "--event-color": item.color } as CSSProperties}>
                    {Number(item.iso.slice(8))}
                  </span>
                  <span>
                    <span className={styles.agendaTitle}>{item.title}</span>
                    <span className={styles.agendaKind}>{[kindLabel[item.kind], today && countdown(item.iso, today)].filter(Boolean).join(" · ")}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Legend */}
      <ul className={styles.legend}>
        <li className={styles.legendItem}>
          <span
            className={`${styles.legendSwatch} ${styles.session}`}
            aria-hidden="true"
          />
          Chapter events
        </li>
        <li className={styles.legendItem}>
          <span className={`${styles.legendSwatch} ${styles.holiday}`} aria-hidden="true" />
          Public holidays
        </li>
        <li className={styles.legendItem}>
          <span className={`${styles.legendSwatch} ${styles.special}`} aria-hidden="true" />
          Days to mark
        </li>
        <li className={styles.legendItem}>
          <span
            className={`${styles.legendSwatch} ${styles.today}`}
            aria-hidden="true"
          />
          Today
        </li>
      </ul>

      {/* Popup */}
      {popup && (
        <div
          className={styles.overlay}
          role="presentation"
          onClick={(e) => {
            if (e.target === e.currentTarget) setPopup(null);
          }}
        >
          <div
            className={styles.popup}
            role="dialog"
            aria-modal="true"
            aria-labelledby="calendar-popup-title"
            style={
              {
                "--event-color":
                  popup.type === "item"
                    ? popup.item.color
                    : "var(--google-blue)",
              } as CSSProperties
            }
          >
            <button
              type="button"
              className={styles.closeBtn}
              onClick={() => setPopup(null)}
              aria-label="Close"
            >
              ✕
            </button>

            {popup.type === "day" ? (
              <>
                <p className={styles.popupLabel}>
                  {popup.items.length} on this day
                </p>
                <h3 id="calendar-popup-title" className={styles.popupTitle}>
                  {formatLongDate(popup.iso)}
                </h3>

                <ul className={styles.dayList}>
                  {popup.items.map((item) => (
                    <li key={item.key}>
                      <button
                        type="button"
                        className={styles.dayListItem}
                        style={{ "--event-color": item.color } as CSSProperties}
                        onClick={() => setPopup({ type: "item", item })}
                      >
                        <span className={styles.dayListTitle}>
                          {item.title}
                        </span>
                        <span className={styles.dayListMeta}>
                          {[item.time, item.venue]
                                .filter(Boolean)
                                .join(" · ") || kindLabel[item.kind]}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </>
            ) : (
              <>
                <p className={styles.popupLabel}>{kindLabel[popup.item.kind]}</p>
                <h3 id="calendar-popup-title" className={styles.popupTitle}>
                  {popup.item.title}
                </h3>

                <p className={styles.popupMeta}>
                  <span>{popup.item.dateLabel}</span>
                  {popup.item.time && (
                    <>
                      <span aria-hidden="true">|</span>
                      <span>{popup.item.time}</span>
                    </>
                  )}
                  {popup.item.venue && (
                    <>
                      <span aria-hidden="true">|</span>
                      <span>{popup.item.venue}</span>
                    </>
                  )}
                </p>

                <p className={styles.popupSummary}>{popup.item.summary}</p>

                {(popup.item.cta || popup.item.expandHref) && (
                  <div className={styles.popupActions}>
                    {popup.item.cta && (
                      <Link
                        href={popup.item.cta.href}
                        className={styles.rsvpBtn}
                      >
                        {popup.item.cta.href === "/register"
                          ? "RSVP"
                          : "Details"}
                      </Link>
                    )}
                    {popup.item.expandHref && (
                      <Link
                        href={popup.item.expandHref}
                        className={styles.expandBtn}
                        onClick={() => setPopup(null)}
                      >
                        Expand
                      </Link>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
