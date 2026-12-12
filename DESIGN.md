# GDGOC LASU design

## Visual system

- Large fields: butter yellow `#ffe7a5` for the introduction, sky blue `#c3ecf6` for activities, ink `#1e1e1e` for events, and pink `#f8d8d8` for the closing invitation.
- Figtree is self-hosted from Google Fonts. The SIL Open Font License is in `public/lasu/OFL.txt`.
- Rounded dark outlines define the floating navigation and collage cutouts. Pill buttons carry the chapter and calendar actions. On phones, the hero collage stacks below the copy, the masthead keeps Join visible beside a labeled Menu, and event and feature cards stack. Tablets use two event columns. The footer gives its stickers their own space on phones and keeps the artwork clear of the copy on tablets; short landscape viewports use a normal-flow footer.
- The hero collage uses three supplied LASU Tech X 3 photographs. `tech-x-3-group.webp`, `tech-x-3-students.webp` and `tech-x-3-crowd.webp` derive from the supplied JPEGs numbered 342, 46 and 287, respectively. Existing CSS cutouts frame the photos. The active hero backdrop is the user-supplied `public/lasu/campus 2.png`, served as `public/lasu/campus-2-wide.webp` on desktop and the smaller `public/lasu/campus-2.webp` on mobile. The entire illustration is centered without cropping or distortion, with butter yellow filling any spare space. A single translucent butter-yellow layer sits above the illustration and below the hero content. It leaves the linework visible at an even strength, without gradients. The supplied original is preserved.
- Community pairs the title and intro side by side on wide screens. Four compact notched cards use pastel surfaces and matching icon badges, with four, two or one column depending on available width.
- The topic section uses an ivory background, compact pastel cards with circular icon badges, and a fixed pin line behind the moving cards. The full page also uses event posters, a two-panel feature and an oversized footer wordmark. Topic cards are learning areas, not claims about official LASU subgroups. The homepage event plates surface upcoming events; the evergreen feature directs visitors to the official chapter rather than highlighting a past event.
- The hero plates settle on entry and the collage drifts during the initial scroll. The rail snaps sideways and its cards rotate with scroll in supporting browsers. Desktop reveals the footer from beneath the feature section. Ten colorful stickers drop and bounce once in a staggered sequence when the preceding section clears enough of the viewport. The trigger is tied to the moving page edge, not the sticky footer. Reduced motion keeps the stickers static and uses a normal-flow footer.

Reference: [GDG on Campus OAU](https://gdgoau.com/). Adapt the layout and motion language, not its photos, affiliations or event content.

## Teams directory

`/teams` adapts the [DevFest Lagos 2025 schedule](https://2025.devfestlagos.com/schedule): a dark canvas, oversized heading, pastel folder tabs and white surfaces. The rosters use photo-first cards inspired by the supplied speaker-card reference: a square, full-width portrait on a pastel plate, a narrow dark seam, and a white name and role block with bold uppercase names. The grid has five columns at wide desktop widths and steps down to one on narrow phones. Yellow identifies the Current team tab and panel; sky blue identifies the Past core teams tab and panel. The dark outer canvas stays fixed. Both rosters use chapter-supplied entries managed in `/admin`, with optional uploaded portraits. Past teams are grouped by academic year, newest first. Cards without a photo show initials. X, Instagram, LinkedIn and GitHub appear on every card; only manually supplied URLs are linked. Either roster shows Coming soon until the chapter adds its entries. A short fade and four-pixel settle animate the content without fading the tab panel background, while pointer hover or keyboard focus nudges the card details by two pixels on desktop. Reduced motion keeps the change instant and preserves the selected-tab styling.

## Gallery

`/gallery` keeps its contact sheet and photo viewer on a near-black canvas. Desktop pointer motion emphasizes the closest tiles without moving their click targets. Album previews dim unrelated photos. Opening and closing connects the print to its thumbnail; the ruler, dial and counter mark position within the album. The viewer offers full-height and 2× inspection with a visible Exit zoom control. Touch visitors can swipe, and reduced-motion visitors keep browsing and zoom controls without the animated flights.

## Admin, events and blog

`/admin` uses the chapter palette with high-contrast white form surfaces and short section links. Each form has labeled controls, a field-level error, pending feedback and a result message. Deletion reveals its confirmation beside the selected row.

`/events` separates upcoming and past listings by their scheduled start in Lagos. `/blog` uses a single list of student bylines and titles, and article detail uses a reading-width text column. Public pages reuse the masthead and distinguish empty lists from failed loads.
