## Purpose

Help visitors browse and inspect chapter photos while maintaining a clear sense of position in the contact sheet.

## ADDED Requirements

### Requirement: Contact sheet feedback
The gallery SHALL provide contextual pointer labels and emphasize photos near a fine pointer without reflowing the contact sheet.

#### Scenario: Visitor sweeps across tiles
- **WHEN** the pointer moves over the contact sheet
- **THEN** nearby tiles enlarge and fan apart, distant tiles dim, and the sheet returns to rest on leave.

#### Scenario: Visitor previews an album
- **WHEN** an album filter is hovered or focused
- **THEN** its label is underlined and photos from other albums dim without changing the committed filter.

### Requirement: Spatial photo viewing
The viewer SHALL connect a photo to its index position when opening and closing and SHALL let visitors navigate within its album. Thumbnails and the viewer SHALL display photos without an added background fill.

#### Scenario: Visitor opens and browses photos
- **WHEN** a photo is opened and the pointer moves along the ruler
- **THEN** the photo travels to the viewer, the chrome changes, the ruler grows into place, and its ticks respond in a wave. The image changes without a crossfade, the dial follows the position, changed counter digits roll, and the hint disappears on first use.

#### Scenario: Visitor returns to the index after browsing
- **WHEN** the visitor activates the chapter logo in the viewer header or presses Escape from the unzoomed viewer
- **THEN** the current image returns to its own thumbnail and focus returns to that thumbnail.

### Requirement: Two-stage magnification
The viewer SHALL support a full-height zoom and a second, cursor-anchored 2× zoom within that frame.

#### Scenario: Visitor inspects a photo
- **WHEN** the visitor activates zoom
- **THEN** the browsing chrome fades and the photo expands to the height of the viewport. Another activation magnifies it 2× within that frame; another returns to full-height zoom. A close zoom control and Escape restore the viewer.

#### Scenario: Visitor uses touch, keyboard or reduced motion
- **WHEN** the visitor uses touch or keyboard, or requests reduced motion
- **THEN** core browsing and zoom stay available without a fine pointer, and reduced motion suppresses animated movement.
