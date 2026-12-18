"use client";

import {
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type CSSProperties,
} from "react";
import Link from "next/link";
import type { GdgEvent } from "../data/events";
import { calendarEntries } from "../data/calendar";
import {
  MONTH_NAMES,
  WEEKDAY_INITIALS,
  buildMonth,
  daysInMonth,
  formatLongDate,
  initialMonth,
  leadingBlanks,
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

interface EventCalendarProps {
  events: GdgEvent[];
}

type Popup =
  | { type: "item"; item: CalendarItem }
  | { type: "day"; iso: string; items: CalendarItem[] };

export default function EventCalendar({ events }: EventCalendarProps) {
  const [view, setView] = useState(() => initialMonth(events, calendarEntries));
  const [popup, setPopup] = useState<Popup | null>(null);
  const [showHolidays, setShowHolidays] = useState(false);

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
        entries: calendarEntries,
        year: view.year,
        month: view.month,
        includeHolidays: showHolidays,
      }),
    [events, view.year, view.month, showHolidays],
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

  const monthCount = [...byDay.values()].reduce(
    (n, items) => n + items.length,
    0,
  );

  return (
    <div className={styles.wrapper}>
      <div className={styles.calendar}>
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

          <h3 className={styles.monthName} aria-live="polite">
            {MONTH_NAMES[view.month]} <span>{view.year}</span>
          </h3>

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
          <div className={styles.grid}>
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
              const isHoliday = items.some((item) => item.kind === "holiday");
              const shown = items.slice(0, MAX_PER_CELL);
              const hidden = items.length - shown.length;

              return (
                <div
                  key={iso}
                  className={[
                    styles.cell,
                    isToday ? styles.todayCell : "",
                    isHoliday ? styles.holidayCell : "",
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
                      className={`${styles.eventBlock} ${styles[item.kind]}`}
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

        {/* Footer: what this month holds + the holiday toggle */}
        <div className={styles.calendarFoot}>
          <p className={styles.footCount}>
            {monthCount === 0
              ? `Nothing in ${MONTH_NAMES[view.month]} — use the arrows to look around.`
              : `${monthCount} ${monthCount === 1 ? "entry" : "entries"} this month`}
          </p>
          <label className={styles.holidayToggle}>
            <input
              type="checkbox"
              checked={showHolidays}
              onChange={(e) => setShowHolidays(e.target.checked)}
            />
            Show public holidays
          </label>
        </div>
      </div>

      {/* Legend */}
      <ul className={styles.legend}>
        <li className={styles.legendItem}>
          <span
            className={`${styles.legendSwatch} ${styles.session}`}
            aria-hidden="true"
          />
          Sessions &amp; programmes
        </li>
        <li className={styles.legendItem}>
          <span
            className={`${styles.legendSwatch} ${styles.deadline}`}
            aria-hidden="true"
          />
          Deadlines
        </li>
        <li className={styles.legendItem}>
          <span
            className={`${styles.legendSwatch} ${styles.holiday}`}
            aria-hidden="true"
          />
          Public holidays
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
                  {popup.items.length}{" "}
                  {popup.items.length === 1 ? "entry" : "entries"}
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
                          {item.kind === "holiday"
                            ? "Public holiday"
                            : [item.time, item.venue]
                                .filter(Boolean)
                                .join(" · ") || "Details"}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </>
            ) : (
              <>
                <p className={styles.popupLabel}>
                  {popup.item.kind === "holiday"
                    ? "Public holiday"
                    : popup.item.kind === "deadline"
                      ? "Deadline"
                      : "Session"}
                </p>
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

                {popup.item.repeatLabel && (
                  <p className={styles.repeatTag}>↻ {popup.item.repeatLabel}</p>
                )}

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
