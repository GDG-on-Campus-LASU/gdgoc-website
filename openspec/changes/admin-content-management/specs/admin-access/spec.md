## Purpose

Let chapter organizers maintain the public site without exposing content controls to visitors or unapproved accounts.

## ADDED Requirements

### Requirement: Restricted admin sign-in
The admin area SHALL require a verified Google account whose email appears on the site maintainer's private allowlist. The public site SHALL not require sign-in. The admin area SHALL provide sign-out and SHALL NOT let content admins manage the allowlist.

#### Scenario: Approved admin signs in
- **WHEN** an approved organizer completes Google sign-in
- **THEN** the dashboard is available and the organizer can sign out.

#### Scenario: Account is not approved
- **WHEN** an unapproved or unverifiable account completes sign-in
- **THEN** the dashboard remains inaccessible and the response does not reveal the allowlist.

### Requirement: Every content mutation requires current authorization
The system SHALL check the current approval of the signed-in account before creating, updating or deleting any content or uploading a portrait. Unauthorized attempts SHALL leave content and files unchanged.

#### Scenario: Removed admin has an active session
- **WHEN** an organizer omitted from the current allowlist attempts a write using a previously signed-in session
- **THEN** the write is rejected and nothing changes.

#### Scenario: Visitor attempts a write directly
- **WHEN** an unauthenticated or unapproved visitor invokes a write without using the dashboard
- **THEN** no record or portrait can be created, changed or deleted.
