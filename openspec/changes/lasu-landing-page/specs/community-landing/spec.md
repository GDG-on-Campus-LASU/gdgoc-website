## Purpose

Give LASU students a clear introduction to their GDG chapter and a path to participate through the official chapter page.

## ADDED Requirements

### Requirement: Public chapter landing
The homepage SHALL introduce GDG on Campus LASU and provide an obvious membership action.

#### Scenario: Student visits the homepage
- **WHEN** a visitor opens `/`
- **THEN** the page identifies the LASU chapter and describes how students can get involved
- **AND** the hero card logos sit in transparent cutouts that show the illustration behind them
- **AND** the primary action links to the official LASU chapter page.

### Requirement: Chapter navigation
The primary navigation SHALL identify Teams, Events and Blog. Teams SHALL link to the local chapter directory, and Events SHALL link to the event section on the landing page. Until a blog destination is provided, Blog SHALL be clearly marked as coming soon and not be an active link.

#### Scenario: Student uses the primary navigation
- **WHEN** a visitor opens the menu on desktop or mobile
- **THEN** Teams and Events lead to their respective destinations, and Blog is labeled as upcoming rather than opening a broken link.

### Requirement: Community activities
The Community section SHALL present Learn, Build, Share and Connect as distinct, readable cards, keeping each description fully visible at narrow and wide layouts.

#### Scenario: Student follows Community in the navbar
- **WHEN** a visitor selects Community
- **THEN** the section displays the four activities with their descriptions and no horizontal page overflow.

### Requirement: Event discovery
The landing page SHALL provide access to verified chapter events without presenting past events as upcoming.

#### Scenario: Student explores events
- **WHEN** a visitor follows the Events navigation link
- **THEN** the page shows examples of past LASU events and links to the official chapter calendar.

### Requirement: Full-page community discovery
The landing page SHALL offer a horizontally browsable set of learning topics, a LASU build feature and a closing chapter invitation without implying that unofficial topic groups or unverified projects exist.

#### Scenario: Student explores learning topics and the feature
- **WHEN** a visitor scrolls to the community section and browses the topic cards
- **THEN** they can reach each topic with touch, horizontal scrolling or accessible arrow controls
- **AND** topic headings, icons and descriptions remain readable across narrow and wide layouts
- **AND** the featured build links to a verified LASU chapter activity.

### Requirement: Landing page identity and footer motion
The landing page SHALL use GDGOC LASU as the chapter shorthand and show the supplied Campus 2 illustration as a full-bleed hero backdrop beneath a single, uniform yellow overlay that preserves text readability. Ten decorative stickers SHALL drop and settle as the footer is revealed, without obstructing the invitation.

#### Scenario: Visitor approaches the closing invitation
- **WHEN** a visitor scrolls to the footer with standard motion preferences
- **THEN** the stickers fall into place once and the closing actions remain usable.

### Requirement: Responsive and reduced motion
The landing page SHALL remain usable on phones, tablets and short landscape screens and respect a reduced-motion preference. On phones, a compact menu SHALL expose the same navigation destinations as desktop, with touch-friendly controls.

#### Scenario: A student navigates on a phone
- **WHEN** a visitor opens the mobile menu and selects a section
- **THEN** the menu closes, the section is reached, and the primary Join action remains available in the header.

#### Scenario: Student opens the page on a phone with reduced motion enabled
- **WHEN** a visitor opens the page in a narrow viewport with reduced motion requested
- **THEN** page content and actions fit the viewport and do not depend on animation.
