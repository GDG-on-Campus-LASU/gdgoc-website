## MODIFIED Requirements

### Requirement: Chapter navigation
The primary navigation SHALL link Teams to `/teams`, Events to `/events`, and Blog to `/blog` on desktop and mobile.

#### Scenario: Student uses the primary navigation
- **WHEN** a visitor opens the menu on desktop or mobile
- **THEN** Teams, Events and Blog lead to their respective public pages.

### Requirement: Event discovery
The landing page SHALL preview only upcoming events from the public events list and SHALL link to `/events` and the official chapter calendar. It SHALL distinguish no upcoming events from unavailable data.

#### Scenario: Student explores events
- **WHEN** a visitor browses the homepage event preview
- **THEN** the preview shows only upcoming listings in start order, or an empty message, and links to the full events page and the official chapter calendar.

#### Scenario: An event's start time passes
- **WHEN** a visitor requests the homepage after a listed event's scheduled start
- **THEN** that event is no longer shown on the homepage.

### Requirement: Full-page community discovery
The landing page SHALL offer a horizontally browsable set of learning topics, a LASU community feature and a closing chapter invitation without implying that unofficial topic groups or unverified projects exist. The feature SHALL NOT promote a past event.

#### Scenario: Student explores learning topics and the feature
- **WHEN** a visitor scrolls to the community section and browses the topic cards
- **THEN** they can reach each topic with touch, horizontal scrolling or accessible arrow controls
- **AND** topic headings, icons and descriptions remain readable across narrow and wide layouts
- **AND** the feature links to the official LASU chapter page rather than a past event.
