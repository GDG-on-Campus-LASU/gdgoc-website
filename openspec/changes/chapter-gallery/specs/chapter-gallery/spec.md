## Purpose

Help visitors discover photos from LASU chapter activities and let authorized organizers maintain the gallery without a deploy.

## ADDED Requirements

### Requirement: Public album browsing
The shared desktop and mobile navigation SHALL link to `/gallery`. Visitors SHALL browse published albums and their photos without signing in. Albums with no published photos SHALL be hidden from visitors. Photos SHALL include a text alternative supplied by an admin.

#### Scenario: Student browses a populated gallery
- **WHEN** a visitor opens Gallery and chooses an album
- **THEN** they can browse the published photos and open a larger view of a photo.

#### Scenario: Visitor browses the photo index
- **WHEN** a visitor opens Gallery or chooses an album filter
- **THEN** they see a contact sheet of matching photos, can open a larger viewer directly from a thumbnail, browse photos in the selected album with its ruler or keyboard controls, and return to the same index position.

#### Scenario: Visitor prefers reduced motion
- **WHEN** a visitor who prefers reduced motion opens Gallery or selects a photo
- **THEN** the same controls and photos are available without animated movement.

#### Scenario: No albums have published photos
- **WHEN** the visitor opens Gallery and no albums have published photos
- **THEN** the gallery shows an empty state, not placeholder images.

#### Scenario: Gallery data cannot be loaded
- **WHEN** a gallery read fails
- **THEN** the site shows a retryable error rather than reporting the gallery is empty.

### Requirement: Admin album creation and photo publication
Approved admins SHALL create named albums and publish photos into an existing album. The system SHALL require a short description for each photo's text alternative. An invalid upload SHALL not publish a photo. Gallery writes SHALL reject visitors and signed-in accounts without admin access.

#### Scenario: Admin publishes the first photo
- **WHEN** an admin uploads a valid photo with a description to a newly created album
- **THEN** the album and photo become public without an additional publication step.

#### Scenario: Upload fails validation or authorization
- **WHEN** an unauthorized user attempts a gallery write, or an admin uploads an unsupported or oversized image
- **THEN** the action is rejected and no gallery photo is published.

### Requirement: Safe album and photo removal
Approved admins SHALL be able to remove photos and delete empty albums after confirmation. The system SHALL reject deletion of any album that still contains photos and SHALL NOT change albums or photos when an event is deleted.

#### Scenario: Admin removes a published photo
- **WHEN** an admin confirms removal of a photo
- **THEN** it disappears from the gallery, and the site's former photo URL no longer serves it.

#### Scenario: Admin attempts to delete a populated album
- **WHEN** an admin requests deletion of an album that still has photos
- **THEN** the action fails, retains the album and all photos, and tells the admin to remove its photos first.

#### Scenario: Admin deletes an empty album
- **WHEN** an admin confirms deletion of an empty album
- **THEN** the album is removed from the admin list.
