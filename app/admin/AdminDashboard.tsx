import Link from "next/link";
import { Suspense } from "react";
import { listPendingSubmissions } from "../blog/submission-actions";
import { SubmissionQueue } from "./SubmissionQueue";
import { RetryButton } from "../RetryButton";
import { listArticles, listEvents, listMembers, readCodeOfConduct } from "../lib/content-store";
import { signOutAdmin } from "./auth-actions";
import { listManagedAlbums } from "../lib/gallery-store";
import { AlbumForm, BlogForm, ConductForm, DeleteContent, DriveImportForm, EventForm, GalleryPhotoForm, MemberForm } from "./AdminForms";

const section = "grid scroll-mt-6 gap-6 rounded-2xl border-2 bg-white p-5 sm:p-8";
const listItem = "grid gap-3 border-t border-neutral-300 py-4 first:border-t-0 first:pt-0";
const lagosDate = new Intl.DateTimeFormat("en-NG", { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Lagos" });

function ListUnavailable() {
  return <p role="alert">Couldn’t load the list. <RetryButton />.</p>;
}

async function PendingSubmissions() {
  const entries = await listPendingSubmissions();
  return entries ? <SubmissionQueue entries={entries} /> : <ListUnavailable />;
}

export async function AdminDashboard() {
  const [members, events, articles, albums, conduct] = await Promise.all([listMembers(), listEvents(), listArticles(), listManagedAlbums(), readCodeOfConduct()]);
  return (
    <div className="mx-auto grid w-full max-w-5xl gap-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="grid gap-2">
          <Link href="/" className="w-fit font-semibold underline underline-offset-4">GDGOC LASU site</Link>
          <h1 className="text-4xl leading-none font-black sm:text-5xl">Chapter admin</h1>
        </div>
        <form action={signOutAdmin}><button className="min-h-11 cursor-pointer rounded-full border-2 px-5 font-bold hover:bg-white" type="submit">Sign out</button></form>
      </header>
      <nav aria-label="Manage chapter content" className="flex flex-wrap gap-2">
        {["Teams", "Events", "Blog", "Gallery", "Code of conduct"].map((name) => <a key={name} href={`#${name.toLowerCase().replaceAll(" ", "-")}`} className="rounded-full bg-white px-5 py-2.5 font-bold hover:underline">{name}</a>)}
      </nav>
      <section id="teams" className={section} aria-labelledby="admin-teams">
        <h2 id="admin-teams" className="text-3xl font-black">Teams</h2>
        <MemberForm />
        <div className="grid gap-3 border-t-2 border-neutral-300 pt-5">
          <h3 className="text-xl font-extrabold">Roster entries</h3>
          {members ? members.length ? <ul>{members.map((member) => (
            <li key={member.id} className={listItem}>
              <p className="break-words"><strong>{member.name}</strong>, {member.role}<span className="block text-sm text-neutral-700">{member.academicYearStart ? `${member.academicYearStart}/${member.academicYearStart + 1}` : "Current team"}</span></p>
              <details className="rounded-lg border border-neutral-400 p-3">
                <summary className="cursor-pointer font-bold">Edit member</summary>
                <div className="mt-4"><MemberForm member={member} /></div>
              </details>
              <DeleteContent id={member.id} name={member.name} kind="member" />
            </li>
          ))}</ul> : <p>No members yet.</p> : <ListUnavailable />}
        </div>
      </section>
      <section id="events" className={section} aria-labelledby="admin-events">
        <h2 id="admin-events" className="text-3xl font-black">Events</h2>
        <EventForm />
        <div className="grid gap-3 border-t-2 border-neutral-300 pt-5">
          <h3 className="text-xl font-extrabold">Published events</h3>
          {events ? events.length ? <ul>{events.map((event) => (
            <li key={event.id} className={listItem}>
              <p className="break-words"><strong>{event.title}</strong><time className="block text-sm text-neutral-700" dateTime={event.startsAt}>{lagosDate.format(new Date(event.startsAt))} (Lagos)</time></p>
              <DeleteContent id={event.id} name={event.title} kind="event" />
            </li>
          ))}</ul> : <p>No events yet.</p> : <ListUnavailable />}
        </div>
      </section>
      <section id="blog" className={section} aria-labelledby="admin-blog">
        <h2 id="admin-blog" className="text-3xl font-black">Blog</h2>
        <div className="grid gap-3" aria-labelledby="pending-blog-submissions">
          <h3 id="pending-blog-submissions" className="text-xl font-extrabold">Pending blog submissions</h3>
          <Suspense fallback={<p role="status">Loading submissions…</p>}><PendingSubmissions /></Suspense>
        </div>
        <BlogForm />
        <div className="grid gap-3 border-t-2 border-neutral-300 pt-5">
          <h3 className="text-xl font-extrabold">Published articles</h3>
          {articles ? articles.length ? <ul>{articles.map((article) => (
            <li key={article.id} className={listItem}>
              <p className="break-words"><strong>{article.title}</strong><span className="block text-sm text-neutral-700">By {article.authorName}</span></p>
              <DeleteContent id={article.id} name={article.title} kind="article" />
            </li>
          ))}</ul> : <p>No articles yet.</p> : <ListUnavailable />}
        </div>
      </section>
      <section id="gallery" className={section} aria-labelledby="admin-gallery">
        <h2 id="admin-gallery" className="text-3xl font-black">Gallery</h2>
        {albums === null ? <ListUnavailable /> : <>
          <AlbumForm />
          {albums.length ? <>
            <div className="grid gap-4 border-t-2 border-neutral-300 pt-5">
              <h3 className="text-xl font-extrabold">Publish a photo</h3>
              <GalleryPhotoForm albums={albums.map(({ id, title }) => ({ id, title }))} />
            </div>
            <div className="grid gap-4 border-t-2 border-neutral-300 pt-5">
              <h3 className="text-xl font-extrabold">Import from Google Drive</h3>
              <DriveImportForm albums={albums.map(({ id, title }) => ({ id, title }))} />
            </div>
            <ul className="grid gap-4" aria-label="Albums">
              {albums.map((album) => <li key={album.id} className={listItem}>
                <h3 className="text-xl font-extrabold [overflow-wrap:anywhere]">{album.title}</h3>
                {album.gallery_photos.length ? <ul className="grid gap-3">
                  {album.gallery_photos.map((photo) => <li key={photo.id} className="grid gap-2 rounded-xl border border-neutral-300 p-3">
                    <a href={`/gallery/photos/${photo.id}`} className="w-fit font-semibold underline [overflow-wrap:anywhere]">{photo.alt_text}</a>
                    <DeleteContent id={photo.id} name={photo.alt_text} kind="photo" />
                  </li>)}
                </ul> : <p>No photos yet. This album is not public.</p>}
                <DeleteContent id={album.id} name={album.title} kind="album" />
              </li>)}
            </ul>
          </> : <p>Create an album before publishing your first photo.</p>}
        </>}
      </section>
      <section id="code-of-conduct" className={section} aria-labelledby="admin-conduct">
        <h2 id="admin-conduct" className="text-3xl font-black">Code of conduct</h2>
        <Link href="/code-of-conduct" className="w-fit font-semibold underline underline-offset-4">View the public page</Link>
        {/* An empty form after a failed read would invite overwriting text the admin cannot see. */}
        {conduct.status === "unavailable" ? <p role="alert">Couldn’t load the current text. <RetryButton />.</p>
          : <>
            {!conduct.updatedAt && <p>The site is showing the default text below. Edit and save it to publish your own.</p>}
            <ConductForm body={conduct.body} />
          </>}
      </section>
    </div>
  );
}
