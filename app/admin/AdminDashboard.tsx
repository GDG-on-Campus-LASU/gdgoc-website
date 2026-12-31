import Link from "next/link";
import { RetryButton } from "../RetryButton";
import { readCodeOfConduct } from "../lib/content-store";
import { signOutAdmin } from "./auth-actions";
import { listManagedAlbums } from "../lib/gallery-store";
import { chapter } from "../Masthead";
import { syncTimes } from "../lib/synced-content";
import { AlbumForm, ConductForm, DeleteContent, DriveImportForm, GalleryPhotoForm, MembersForm, SyncEventsForm } from "./AdminForms";

const section = "grid scroll-mt-6 gap-6 rounded-2xl border-2 bg-white p-5 sm:p-8";
const listItem = "grid gap-3 border-t border-neutral-300 py-4 first:border-t-0 first:pt-0";
const chapterAdmin = "https://gdgoc-lasu-admin.vercel.app";

const when = new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeStyle: "short", timeZone: "Africa/Lagos" });
const lastUpdated = (time: string | null) => time ? `Last updated ${when.format(new Date(time))}.` : "Not updated from here yet.";

function ListUnavailable() {
  return <p role="alert">Couldn’t load the list. <RetryButton />.</p>;
}

export async function AdminDashboard() {
  const [albums, conduct, synced] = await Promise.all([listManagedAlbums(), readCodeOfConduct(), syncTimes()]);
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
        {["Google sync", "Gallery", "Code of conduct"].map((name) => <a key={name} href={`#${name.toLowerCase().replaceAll(" ", "-")}`} className="rounded-full bg-white px-5 py-2.5 font-bold hover:underline">{name}</a>)}
      </nav>
      <section className={section} aria-labelledby="admin-elsewhere">
        <h2 id="admin-elsewhere" className="text-3xl font-black">Team, events and blog</h2>
        <p>These are managed in the chapter’s separate admin app. Changes can take five minutes to appear here.</p>
        <a className="w-fit font-semibold underline underline-offset-4" href={chapterAdmin}>Open the team, events and blog admin</a>
      </section>
      <section id="google-sync" className={section} aria-labelledby="admin-sync">
        <h2 id="admin-sync" className="text-3xl font-black">Google sync</h2>
        <a className="w-fit font-semibold underline! underline-offset-4" href={chapter}>Open the chapter’s GDG page</a>
        <div className="grid gap-4">
          <h3 className="text-xl font-extrabold">Events</h3>
          <p>Events on the GDG page are copied here every morning. Use the button to copy them straight away. {lastUpdated(synced.events)}</p>
          <SyncEventsForm />
        </div>
        <div className="grid gap-4 border-t-2 border-neutral-300 pt-5">
          <h3 className="text-xl font-extrabold">Member names</h3>
          <p>Google only shows the member list to signed-in organisers, so it can’t be copied automatically. Upload a new download to refresh the <Link className="underline!" href="/community">Community page</Link>. {lastUpdated(synced.members)}</p>
          <MembersForm />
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
