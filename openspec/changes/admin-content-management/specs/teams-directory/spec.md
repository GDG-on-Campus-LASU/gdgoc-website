## MODIFIED Requirements

### Requirement: Manually maintained rosters
The directory SHALL show the built-in current and past rosters the chapter supplied, followed by records entered by chapter admins. It SHALL NOT import from external GDG listings at runtime. Both rosters SHALL use the same responsive member cards, and the built-in rosters SHALL show even when admin records cannot be read.

#### Scenario: Visitor opens Teams
- **WHEN** the visitor goes to `/teams`
- **THEN** Current team is selected and the built-in current team appears as member cards, followed by any current members added in `/admin`.

### Requirement: Organizer portraits and social links
Each member card SHALL use an optional portrait uploaded by an admin or initials if none was provided. It SHALL represent X, Instagram, LinkedIn and GitHub, with only manually supplied social URLs enabled.

#### Scenario: Member is missing optional details
- **WHEN** the chapter adds a member without a portrait or some social URLs
- **THEN** the card displays initials in place of the portrait, and unsupplied social icons are muted and not interactive.

### Requirement: Past core team archive
The directory SHALL offer a separate Past core teams view. It SHALL group past entries by academic year, newest first, and SHALL NOT display placeholder members when empty.

#### Scenario: Visitor switches to the past core team tab
- **WHEN** the visitor selects Past core teams using touch, a mouse or the keyboard
- **THEN** the past cards grouped under academic-year headings or the empty state replace the current roster, and the visitor can switch back.

## ADDED Requirements

### Requirement: Admin roster management
An approved admin SHALL be able to add, edit and remove a member in either roster. A member SHALL have a name and role. A past member SHALL have a valid academic year. Removal SHALL require confirmation and affect only the selected entry.

#### Scenario: Admin puts a member in the past roster
- **WHEN** an admin saves a member with academic year `2024/2025` in the past roster
- **THEN** that member appears under `2024/2025` and not in the current roster.

#### Scenario: Admin submits an invalid portrait
- **WHEN** an admin submits an unsupported or oversized image
- **THEN** the form reports a portrait error and does not save the change.

#### Scenario: Admin updates or removes a member
- **WHEN** an admin saves an edit or confirms removal
- **THEN** the public roster reflects the edit or removal without affecting any other member record.
