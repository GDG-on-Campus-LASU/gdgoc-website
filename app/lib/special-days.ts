export type SpecialDay = { id: string; iso: string; title: string; kind: "holiday" | "day"; note: string };

const pad = (value: number) => String(value).padStart(2, "0");
const iso = (date: Date) => `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;

/** Easter Sunday in the Gregorian calendar (the Meeus/Jones/Butcher method). */
function easter(year: number) {
  const a = year % 19, b = Math.floor(year / 100), c = year % 100;
  const g = Math.floor((8 * b + 13) / 25);
  const h = (19 * a + b - Math.floor(b / 4) - g + 15) % 30;
  const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - c % 4) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const n = h + l - 7 * m + 114;
  return Date.UTC(year, Math.floor(n / 31) - 1, n % 31 + 1);
}

/** For example, the second Tuesday (2) of February (2). Weekdays run from 0 for Sunday. */
function nthWeekday(year: number, month: number, weekday: number, nth: number) {
  const first = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
  return `${year}-${pad(month)}-${pad(1 + (weekday - first + 7) % 7 + (nth - 1) * 7)}`;
}

const holiday = "Public holiday in Nigeria.";
const moon = "Expected public holiday. The final date depends on the moon sighting and the Federal Government’s announcement.";

// These follow the moon, so each year is added by hand once the expected dates are published.
const moonHolidays: Record<number, [date: string, title: string][]> = {
  2027: [
    ["03-10", "Eid al-Fitr"], ["03-11", "Eid al-Fitr holiday"],
    ["05-17", "Eid al-Adha"], ["05-18", "Eid al-Adha holiday"],
    ["08-15", "Eid al-Maulud"],
  ],
};

/** Nigerian public holidays, then days worth marking in a student tech community. */
export function specialDays(year: number): SpecialDay[] {
  const sunday = easter(year);
  const holidays: [string, string, string?][] = [
    [`${year}-01-01`, "New Year’s Day"],
    [iso(new Date(sunday - 2 * 86_400_000)), "Good Friday"],
    [iso(new Date(sunday + 86_400_000)), "Easter Monday"],
    [`${year}-05-01`, "Workers’ Day"],
    [`${year}-06-12`, "Democracy Day"],
    [`${year}-10-01`, "Independence Day"],
    [`${year}-12-25`, "Christmas Day"],
    [`${year}-12-26`, "Boxing Day"],
    ...(moonHolidays[year] ?? []).map(([date, title]): [string, string, string] => [`${year}-${date}`, title, moon]),
  ];
  const days: [string, string, string][] = [
    [`${year}-01-24`, "International Day of Education", "A day for the right to learn, and the people who make it possible."],
    [`${year}-01-28`, "Data Privacy Day", "Check which apps can see your data, and turn off what you don’t use."],
    [nthWeekday(year, 2, 2, 2), "Safer Internet Day", "Share one tip that keeps a friend safer online."],
    [`${year}-02-11`, "Women and Girls in Science Day", "Celebrating the women and girls doing science and engineering."],
    [`${year}-03-08`, "International Women’s Day", "Celebrating the women who build, teach and lead."],
    [`${year}-03-14`, "Pi Day", "3.14. Eat something round and calculate something."],
    [`${year}-03-31`, "World Backup Day", "Push your code and back up your project files today."],
    [`${year}-04-21`, "World Creativity and Innovation Day", "Start the idea you keep putting off."],
    [nthWeekday(year, 4, 4, 4), "Girls in ICT Day", "Encouraging girls and young women into technology."],
    [nthWeekday(year, 5, 4, 1), "World Password Day", "Turn on two-step verification if you haven’t yet."],
    [`${year}-05-27`, "Children’s Day", "Celebrated across Nigeria every 27 May."],
    [`${year}-06-05`, "World Environment Day", "A good day to build something that helps the planet."],
    [`${year}-07-15`, "World Youth Skills Day", "Pick one skill and spend an hour on it."],
    [`${year}-07-17`, "World Emoji Day", "The date shown on the calendar emoji."],
    [`${year}-08-12`, "International Youth Day", "Celebrating what young people are building."],
    [`${year}-08-25`, "Linux’s birthday", "Linus Torvalds announced Linux on this day in 1991."],
    [iso(new Date(Date.UTC(year, 0, 256))), "Programmers’ Day", "Day 256 of the year: the number of values in one byte."],
    [`${year}-09-27`, "Google’s birthday", "The day Google celebrates its founding in 1998."],
    [`${year}-10-05`, "World Teachers’ Day", "Thank a lecturer or mentor who helped you."],
    [nthWeekday(year, 10, 2, 2), "Ada Lovelace Day", "Celebrating women in science, technology, engineering and maths."],
    [`${year}-11-10`, "World Science Day", "World Science Day for Peace and Development."],
    [`${year}-11-30`, "Computer Security Day", "Update your devices and retire that old password."],
    [`${year}-12-09`, "Grace Hopper’s birthday", "The computing pioneer behind the first compiler was born on this day in 1906."],
  ];
  return [
    ...holidays.map(([date, title, note = holiday], index) => ({ id: `holiday-${date}-${index}`, iso: date, title, kind: "holiday" as const, note })),
    ...days.map(([date, title, note], index) => ({ id: `day-${date}-${index}`, iso: date, title, kind: "day" as const, note })),
  ];
}
