import type { GdgEvent } from "../lib/api/types";

/**
 * Finished events from the chapter's public GDG page. New events are managed in the chapter admin app, so leave out
 * any that are already there (Builders Jam 2026 is), or they will show twice.
 */
type PastEvent = [id: number, slug: string, title: string, label: string, startDate: string, time: string, format: string, venue: string, summary: string, endDate?: string];

const hub = "LASU Innovation Hub (Unipod)";
const townHall = "The chapter’s first community town hall and info session, held in person across the Ojo, Ikeja and Epe campuses.";
const buildWithAi = "A hands-on workshop on the basics of building AI applications, held alongside the community town hall.";

const events: PastEvent[] = [
  [134994, "unlocking-google-ai-plus-student-activation-amp-onboarding-session", "Unlocking Google AI Plus: Student Activation & Onboarding Session", "Workshop", "2026-11-07", "8:00 to 9:00 PM", "Virtual", "", "A walkthrough of checking eligibility, activating the Google AI Plus student offer and using Google’s AI tools for learning, research and productivity."],
  [127867, "build-with-gemma-hackathon", "Build with Gemma Hackathon", "Hackathon", "2026-07-24", "9:00 AM to 4:00 PM", "In person", hub, "Developers, designers and AI enthusiasts teamed up to build with Google’s Gemma models and compete for prizes."],
  [121068, "build-with-ai-x-community-town-hall-meeting-epe-campus", "Build with AI x Community Town Hall: Epe Campus", "Workshop", "2026-05-08", "12:00 to 3:00 PM", "In person", "LASU, Epe Campus", buildWithAi],
  [119083, "lasu-techx-50", "LASU TechX 5.0", "Conference", "2026-05-06", "8:00 AM to 5:00 PM", "In person", "Lagos State University", "The fifth edition of our tech conference: a day of workshops, talks and panel discussions for developers, designers and tech enthusiasts."],
  [121425, "build-with-ai-x-community-town-hall-meeting-ojo-campus", "Build with AI x Community Town Hall: Ojo Campus", "Workshop", "2026-05-01", "10:00 AM to 4:00 PM", "In person", hub, buildWithAi],
  [121424, "build-with-ai-x-community-town-hall-meeting-ikeja-campus", "Build with AI x Community Town Hall: Ikeja Campus", "Workshop", "2026-04-17", "3:00 to 5:00 PM", "In person", "LASUCOM", buildWithAi],
  [120055, "swiftxr-introductory-workshop", "SwiftXR Introductory Workshop", "Workshop", "2026-04-01", "6:00 to 7:00 PM", "Virtual", "", "A beginner-friendly webinar with SwiftXR on creating and sharing 3D, AR and VR experiences on the web."],
  [119326, "build-with-ai", "Build with AI", "Workshop", "2026-03-27", "2:00 to 5:00 PM", "In person", hub, "The basics of AI, project showcases and hands-on activities for beginners and more experienced builders."],
  [119322, "women-who-build-leadership-code-and-impact", "Women Who Build: Leadership, Code, and Impact", "Community", "2026-03-20", "7:00 to 8:00 PM", "Virtual", "", "An International Women’s Day event on leadership, coding skills and making an impact in tech."],
  [113256, "ai-in-action", "AI in Action", "Conference", "2026-01-22", "10:00 AM to 5:00 PM", "In person", "Oriental Hotel", "A conference on how AI is being used in healthcare, agriculture, education and wider society."],
  [111862, "preparing-early-for-google-summer-of-code-gsoc-from-open-source-contributions-to-winning-proposal", "Preparing Early for Google Summer of Code", "Info session", "2026-01-10", "5:00 to 7:00 PM", "Virtual", "", "From first open-source contributions to writing a strong Google Summer of Code proposal."],
  [108870, "community-town-hall-meeting-and-info-session-2025-12-12", "Community Town Hall and Info Session", "Community", "2025-12-12", "3:00 to 5:00 PM", "In person", "Lagos State University", townHall],
  [108869, "community-town-hall-meeting-and-info-session-epe-campus-2025-12-05", "Community Town Hall and Info Session: Epe Campus", "Community", "2025-12-05", "3:00 to 5:00 PM", "In person", "LASU, Epe Campus", townHall],
  [108867, "community-town-hall-meeting-and-info-session-2025-11-28", "Community Town Hall and Info Session", "Community", "2025-11-28", "3:00 to 5:00 PM", "In person", "Lagos State University", townHall],
  [97668, "lasutechx-40", "LASU TechX 4.0", "Conference", "2025-07-16", "9:00 AM to 5:00 PM", "In person", "Lagos State University", "Our annual tech conference, bringing together student tech communities from LASU’s three campuses for talks, workshops and hackathons."],
  [87416, "5-day-gen-ai", "5-Day Gen AI", "Study jam", "2025-02-18", "", "Virtual", "", "Working through Google’s five-day intensive course on the technologies and techniques behind generative AI.", "2025-02-22"],
  [73419, "cybersecurity-awareness-training", "Cybersecurity Awareness Training", "Workshop", "2024-11-30", "1:00 to 5:00 PM", "Virtual", "", "How to protect yourself and your information from being hacked."],
  [76562, "advanced-web-surfing-amp-bulk-emailing-and-automation-with-mail-merge", "Advanced Web Surfing, Bulk Emailing and Mail Merge", "Workshop", "2024-11-20", "7:00 to 9:00 PM", "Virtual", "", "Advanced web searching, and automating bulk email with mail merge."],
  [74137, "info-session", "Info Session", "Info session", "2024-10-15", "7:00 to 8:30 PM", "Virtual", "", "An introduction to the community and to building a technical skill, for members with or without a technical background."],
];

const colors: Record<string, string> = {
  Conference: "var(--google-red)", Hackathon: "var(--google-red)", Workshop: "var(--google-blue)",
  "Study jam": "var(--google-green)", Community: "var(--google-yellow)", "Info session": "var(--google-yellow)",
};
const longDate = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const dayAndMonth = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", timeZone: "UTC" });

export const pastEvents: GdgEvent[] = events.map(([id, slug, title, label, startDate, time, format, venue, summary, endDate]) => ({
  id: `gdg-${id}`,
  title,
  label,
  summary,
  date: endDate ? `${dayAndMonth.format(new Date(startDate))} to ${dayAndMonth.format(new Date(endDate))} ${endDate.slice(0, 4)}` : longDate.format(new Date(startDate)),
  dateNote: "",
  startDate,
  endDate,
  time: time && `${time} WAT`,
  duration: "",
  format,
  venue: venue || "Online",
  seats: "",
  color: colors[label],
  highlights: [],
  cta: { label: "See the event page", href: `https://gdg.community.dev/events/details/google-gdg-on-campus-lagos-state-university-ojo-nigeria-presents-${slug}/` },
}));
