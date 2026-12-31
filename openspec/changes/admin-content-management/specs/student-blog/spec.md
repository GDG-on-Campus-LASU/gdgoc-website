## Purpose

Give LASU students a public place to read full articles published on behalf of student authors by chapter organizers.

## ADDED Requirements

### Requirement: Public blog index and articles
The blog SHALL list published articles newest first with their titles and author names. Each article SHALL have a public link to its full text. The index SHALL distinguish an empty blog from a loading failure, and missing articles SHALL return a not-found page.

#### Scenario: Student reads an article
- **WHEN** a visitor selects an article on `/blog`
- **THEN** its detail page displays its title, student byline and full text without requiring sign-in.

#### Scenario: A visitor follows a deleted article link
- **WHEN** a visitor opens the former URL of a deleted article
- **THEN** the site returns a not-found page without showing the deleted content.

### Requirement: Admin-only direct publication and deletion
An approved admin SHALL be able to publish a full article with a title, author name and body, and delete it after confirmation. A valid submission SHALL publish immediately without a draft step. Supplied article text SHALL NOT run as page code.

#### Scenario: Admin publishes an article
- **WHEN** an admin submits a valid title, author and full article body
- **THEN** it appears on the index and its detail page displays the supplied text.

#### Scenario: Admin removes an article
- **WHEN** an admin confirms deletion
- **THEN** the article stops appearing on the index and the detail page is no longer available.
