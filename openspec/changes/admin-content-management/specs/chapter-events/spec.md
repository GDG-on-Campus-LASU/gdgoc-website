## Purpose

Help students find upcoming LASU chapter events and browse past listings without signing in.

## ADDED Requirements

### Requirement: Public event listings
`/events` SHALL list upcoming and past events separately. Dates SHALL be shown in Lagos time. Upcoming events SHALL be shown soonest first and past events newest first. An event SHALL be classified as past after its scheduled start. Both sections SHALL have explicit empty states.

#### Scenario: Visitor browses events
- **WHEN** the event list includes start times before and after the current time
- **THEN** the visitor sees two correctly ordered sections with no event listed in both.

#### Scenario: Events cannot be loaded
- **WHEN** event data is unavailable
- **THEN** the page displays a retryable error rather than reporting that there are no events.

### Requirement: Admin event publication and deletion
An approved admin SHALL be able to publish an event with a title and start date and time. A description and an external HTTPS registration URL SHALL be optional. The site SHALL link directly to a supplied registration URL without collecting registrations. Deletion SHALL require confirmation and remove the listing from all event lists.

#### Scenario: Admin publishes an event with a registration URL
- **WHEN** an admin publishes a valid upcoming event with a GDG or non-GDG registration URL
- **THEN** the event appears in the upcoming list and its registration link opens that URL.

#### Scenario: Admin enters an invalid event
- **WHEN** an admin supplies an invalid registration URL or omits a required field
- **THEN** the form identifies the affected field and does not publish the event.

#### Scenario: Admin removes a listing
- **WHEN** an admin confirms deletion of an event
- **THEN** the listing disappears from `/events` and the homepage event preview, without changing the external registration destination.
