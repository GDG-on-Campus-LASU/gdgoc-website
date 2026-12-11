## Purpose

Help visitors discover the GDGOC LASU team and distinguish current organizers from past core team members.

## ADDED Requirements

### Requirement: Manually maintained rosters
The directory SHALL show only organizer records manually entered by the chapter. It SHALL NOT import names, roles, portraits or social accounts from external GDG listings. Both rosters SHALL use the same responsive member cards and show an explicit empty state when no records have been entered.

#### Scenario: Visitor opens Teams
- **WHEN** the visitor goes to `/teams`
- **THEN** Current team is selected and manual entries appear as member cards, or Coming soon appears if no entries exist.

### Requirement: Organizer portraits and social links
Each member card SHALL use a supplied local portrait or initials if none was provided. It SHALL represent X, Instagram, LinkedIn and GitHub, with only manually supplied social URLs enabled.

#### Scenario: Member is missing optional details
- **WHEN** the chapter adds a member without a portrait or some social URLs
- **THEN** the card displays initials in place of the portrait, and unsupplied social icons are muted and not interactive.

### Requirement: Past core team archive
The directory SHALL offer a separate Past core team view. It SHALL display manually entered past members when available and SHALL NOT display placeholder members when empty.

#### Scenario: Visitor switches to the past core team tab
- **WHEN** the visitor selects Past core team using touch, a mouse or the keyboard
- **THEN** the past cards or archive status replace the current roster, and the visitor can switch back.
