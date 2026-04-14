# Feature Specification: StyleAI Frontend — AI-Powered Personal Stylist

**Feature Branch**: `001-styleai-frontend`
**Created**: 2026-04-14
**Status**: Draft
**Input**: User-supplied frontend specification describing a homepage-driven single-page experience
(Navbar, Hero, Outfit Generator, AI Recommendations, How It Works, Wardrobe, Footer) with a floating
AI chat widget, dark/light theming, and three AI endpoints (outfit generator, streaming chat,
recommendations feed). Persistence is local-only via the browser's storage.

---

## User Scenarios & Testing *(mandatory)*

### User Story 1 — Generate a Complete Outfit from a Short Form (Priority: P1)

A visitor who wants styling help opens the homepage, scrolls to the outfit generator, describes their
occasion, style preference, gender identity, budget, and optional free-text notes, submits the form,
and receives a fully described outfit: a named look, a list of pieces (item, color, suggested brand,
price range), a color palette, three styling tips, and an estimated total cost. The visitor can then
save the look to their personal wardrobe or generate another.

**Why this priority**: This is the core value proposition of StyleAI — one-shot outfit generation is
the demo-able heart of the product. Without it there is no product.

**Independent Test**: Can be fully tested by loading the homepage, completing the form with each
combination of occasion/style/gender/budget, and confirming a structured, complete outfit is
rendered within the specified performance envelope. Delivers standalone value: a user can leave
with a styled look even if no other feature worked.

**Acceptance Scenarios**:

1. **Given** the homepage is loaded in its default theme, **When** a user selects "Date Night",
   "Classic", "Women", "$150–$300", enters "I own black heels" in notes, and submits, **Then**
   within 15 seconds a named outfit appears with at least four distinct pieces, three styling tips,
   a color palette of 4–5 colors, and a total estimated cost that falls within the chosen budget band.
2. **Given** a generated outfit is visible, **When** the user clicks "Save to Wardrobe", **Then** a
   confirmation is shown, the look is persisted to the user's local wardrobe, and the saved count
   on the wardrobe section increases by one.
3. **Given** the outfit generator is submitted while offline or the AI service is unreachable,
   **When** the request fails, **Then** a user-friendly error with retry guidance is shown and the
   form state is preserved so the user can retry without re-entering data.
4. **Given** an outfit has been generated, **When** the user clicks "Generate Another" without
   changing the form, **Then** a materially different outfit (different name and at least half
   the pieces different) is produced.

---

### User Story 2 — Conversational Style Advice via Floating Chat (Priority: P2)

A visitor with a specific, conversational question (e.g., "how do I style wide-leg pants?") clicks
the floating chat button in the bottom-right corner, sees three suggested prompts, either picks one
or types their own, and receives a streaming, real-time response from the AI stylist. They can
continue the conversation across multiple turns while they browse the rest of the page.

**Why this priority**: Complements the structured generator with an open-ended dialog surface;
captures intent that does not fit the form and increases engagement time. P2 because the generator
alone delivers the headline value.

**Independent Test**: With the chat widget alone functional, a visitor can ask any styling question
and receive streamed advice. Testable by opening the widget, sending each of the three seeded
prompts, and confirming tokens stream in progressively rather than arriving in a single block.

**Acceptance Scenarios**:

1. **Given** the page is loaded, **When** the user clicks the floating chat button for the first
   time, **Then** the panel opens with a visible header, close control, message area, input field,
   and three suggested prompts.
2. **Given** the chat panel is open with no prior messages, **When** the user selects a suggested
   prompt, **Then** the prompt is sent as the user's first message and the assistant's reply begins
   streaming within 3 seconds.
3. **Given** an assistant response is streaming, **When** the user navigates to another section of
   the page, **Then** the chat remains available from the floating button and the partial response
   is preserved when the panel is reopened.
4. **Given** a multi-turn conversation has occurred, **When** the user closes and reopens the
   widget within the same browsing session, **Then** the message history for that session is
   still visible.

---

### User Story 3 — Discover Curated Looks (Priority: P2)

A visitor browsing the homepage reaches the "Curated For You" section and sees six diverse outfit
suggestion cards with distinct visual gradients, each labelled with an outfit name, an occasion
tag, and style tags. The visitor can click "Try This Look" on any card to explore it further.

**Why this priority**: Lowers the activation barrier for visitors who do not want to fill a form.
Acts as social proof of the AI's range. P2 because it depends on the generator concept but is
independent code-wise.

**Independent Test**: With only this section enabled, loading the homepage must populate the six
cards within the performance envelope and each card must be visually and textually distinct from
the others.

**Acceptance Scenarios**:

1. **Given** the homepage first paints, **When** the recommendations section mounts, **Then**
   within 5 seconds exactly six recommendation cards are visible, each with a unique gradient,
   outfit name, occasion tag, and at least two style tags.
2. **Given** six recommendation cards are visible, **When** the user clicks "Try This Look" on a
   card, **Then** the outfit generator is populated with values derived from that recommendation
   and scrolled into view.
3. **Given** the recommendations request fails, **When** the section loads, **Then** a graceful
   fallback of static example cards is shown rather than an empty section.

---

### User Story 4 — Personal Wardrobe of Saved Looks (Priority: P2)

A returning visitor scrolls to the wardrobe section and sees every outfit they have previously
saved, each as a card showing the outfit name, occasion badge, the first three pieces, and the
date saved. They can delete any saved look; when the wardrobe is empty they see an encouraging
empty-state illustration prompting them to generate their first outfit.

**Why this priority**: Converts one-shot generation into a repeat-visit experience. P2 because it
only has value once Story 1 is usable, but it is self-contained in the browser and independently
testable.

**Independent Test**: Can be tested in isolation by pre-seeding local persistence with saved looks
and confirming the section renders them correctly, supports deletion, and shows the correct empty
state when storage is cleared.

**Acceptance Scenarios**:

1. **Given** the wardrobe has no saved looks, **When** the section is visible, **Then** an
   illustrated empty state and a call to action to generate the first outfit is shown.
2. **Given** three looks have been saved in earlier sessions, **When** the homepage reloads,
   **Then** all three reappear in the wardrobe grid with their original outfit names, occasion
   badges, and save dates.
3. **Given** a saved look is visible, **When** the user clicks its delete control and confirms,
   **Then** the card is removed from the view immediately and does not return on reload.

---

### User Story 5 — Dark/Light Theme Toggle (Priority: P3)

A visitor prefers light mode during the day and dark mode at night. They click the theme toggle in
the navbar and the entire interface switches themes smoothly with no flash of incorrect styling,
remembers their choice across page reloads, and preserves the look of every section, the chat
widget, and the wardrobe cards in both themes.

**Why this priority**: A polish feature that signals product quality but is not on the critical
path to styling value. Nonetheless expected by modern users.

**Independent Test**: Toggle the theme on every section of the page in both states and confirm no
contrast or layout regressions; reload and confirm the chosen theme is restored.

**Acceptance Scenarios**:

1. **Given** the site loads for the first time, **When** no prior preference exists, **Then** the
   dark theme is applied by default.
2. **Given** the user clicks the theme toggle, **When** the theme changes, **Then** the swap
   completes within 300ms with a smooth transition and no flash of unstyled content.
3. **Given** the user selected light mode and reloads the page, **When** the page renders,
   **Then** light mode is applied before first paint (no flicker).

---

### Edge Cases

- **Empty or nonsensical form input** (e.g., notes field with random characters): the generator
  must still produce a coherent outfit consistent with the selected occasion/style/gender/budget
  and ignore un-parseable notes gracefully.
- **Very large notes field** (thousands of characters): input is either length-capped with a
  visible hint or handled without a broken request.
- **AI returns malformed or incomplete data**: the UI must detect missing required fields and
  show a retry state rather than rendering a half-broken card.
- **Storage quota exceeded** when saving a look: the user is told the wardrobe is full and
  offered the option to delete an older look.
- **Chat streaming interrupted mid-response**: the partial answer is preserved with an indicator
  that the response ended early, and the user can re-ask.
- **Rapid repeated submissions** of the generator: further submissions are queued or blocked
  while one is in flight; the submit button reflects the busy state.
- **Reduced-motion accessibility preference**: background animations and streaming typewriter
  effects gracefully degrade to static or instant presentation.
- **Mobile narrow screens (≤375px wide)**: every section remains usable — form fields stack
  vertically, the chat widget collapses to near-full-width when open, recommendation cards
  become a single column.
- **Keyboard-only navigation**: all interactive elements (form, theme toggle, chat widget,
  wardrobe delete) are reachable and operable via keyboard with visible focus states.

---

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The homepage MUST present, in this vertical order, a sticky navbar, a hero section,
  the outfit generator, the AI recommendations feed, a "How It Works" explainer, the saved-looks
  wardrobe, and a footer.
- **FR-002**: The outfit generator form MUST collect Occasion (Casual, Formal, Party, Work, Date
  Night, Wedding, Sports), Style Preference (Minimalist, Streetwear, Bohemian, Classic, Trendy,
  Vintage), Gender (Women, Men, Unisex), Budget (Under $50, $50–$150, $150–$300, $300+), and an
  optional free-text notes field.
- **FR-003**: On submission, the outfit generator MUST return a structured outfit containing: an
  outfit name, a list of outfit pieces (each with item description, color, suggested brand, and
  price range), exactly three styling tips, a color palette of 4–5 colors, the chosen occasion,
  and a total estimated cost.
- **FR-004**: The outfit generator MUST present a loading state while awaiting the AI response and
  a user-friendly error state on failure that preserves form input.
- **FR-005**: A visitor MUST be able to save a generated outfit to a personal wardrobe that
  persists on their device between browsing sessions.
- **FR-006**: The wardrobe MUST display every saved look with outfit name, occasion badge, up to
  three pieces, and save date; MUST support deleting individual looks; and MUST show an empty
  state when no looks are saved.
- **FR-007**: The AI recommendations section MUST load exactly six distinct outfit cards on
  homepage mount, each with a unique visual gradient, outfit name, occasion tag, and style tags.
- **FR-008**: Recommendation cards MUST offer a "Try This Look" action that transfers the card's
  context into the outfit generator.
- **FR-009**: A floating chat widget MUST be reachable from every section of the homepage and
  MUST open into a chat panel containing a header with close control, a scrollable message area,
  and an input field with a send control.
- **FR-010**: The chat widget MUST, on first open in a session, present at least three suggested
  starter prompts the user can send with a single interaction.
- **FR-011**: Assistant replies in the chat widget MUST render progressively (token-by-token
  streaming) rather than appearing only when the full response is ready.
- **FR-012**: The site MUST support a dark theme (default) and a light theme togglable from the
  navbar; the chosen theme MUST persist across reloads and MUST be applied before first paint to
  avoid a flash of incorrect theme.
- **FR-013**: The entire experience MUST be fully usable and visually correct across mobile
  (≤768px), tablet (768–1024px), and desktop (>1024px) breakpoints, mobile-first.
- **FR-014**: All interactive elements MUST meet WCAG 2.1 AA contrast in both themes and MUST be
  operable via keyboard with visible focus states.
- **FR-015**: Animations and motion effects MUST respect the user's `prefers-reduced-motion`
  setting.
- **FR-016**: AI credentials and any server-side secrets MUST never be exposed to the browser or
  leaked in network responses; all AI calls MUST originate from the server.
- **FR-017**: The page MUST display a consistent brand identity: Playfair Display for headings,
  Inter for body, rounded-2xl surfaces for cards, rounded-full for pills and primary buttons, and
  the fixed color palette defined in the project constitution (dark: `#0a0a0a`/`#111111`/`#D4AF37`;
  light: `#fafafa`/`#ffffff`/`#1a1a1a`/`#D4AF37`).

### Key Entities

- **Outfit**: A styled look generated by the AI. Attributes: name, list of pieces, styling tips,
  color palette, occasion, total estimated cost. Produced by the generator; referenced by the
  wardrobe.
- **Outfit Piece**: A single garment or accessory within an outfit. Attributes: item description,
  color, suggested brand, price range. Always belongs to an Outfit.
- **Saved Look**: A user's persisted copy of an Outfit. Attributes: unique id, embedded Outfit,
  save date. Stored locally on the user's device.
- **Chat Message**: One entry in a chat conversation. Attributes: id, role (user or assistant),
  text content, timestamp. Ordered chronologically within a session.
- **Recommendation Card**: A pre-generated outfit suggestion shown on page load. Attributes: id,
  outfit name, occasion, style tags, distinct visual gradient. Loaded in a group of six.

---

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A first-time visitor can generate a complete, saved outfit in under 2 minutes from
  landing on the homepage.
- **SC-002**: 95% of successful outfit-generation requests return a complete, well-formed look
  within 15 seconds of form submission.
- **SC-003**: Chat responses begin streaming visible output within 3 seconds of the user's
  message being sent.
- **SC-004**: The homepage first meaningful paint is under 2.5 seconds on a mid-range mobile
  device over a typical 4G connection.
- **SC-005**: Recommendation cards appear within 5 seconds of homepage mount on the same baseline
  device and connection.
- **SC-006**: Every interactive element passes WCAG 2.1 AA contrast and keyboard-navigation audits
  in both themes.
- **SC-007**: At least 40% of visitors who generate an outfit save it to the wardrobe, measured
  across a representative sample.
- **SC-008**: Theme-toggle switching completes in under 300ms with no flash of unstyled content on
  reload.
- **SC-009**: Across four reference viewport widths (320px, 375px, 768px, 1440px) no horizontal
  scroll appears and no primary action is visually clipped.
- **SC-010**: AI credentials never appear in any network response delivered to the browser,
  verified by a network audit of all outbound-to-client payloads.

---

## Assumptions

- The product is a public-facing single-page marketing+product experience; no sign-in, no backend
  database, and no multi-user account system are in scope for this iteration.
- "Save to Wardrobe" persists on the visitor's own device; losing the device or clearing the
  browser wipes the wardrobe. Cross-device sync is explicitly out of scope.
- English is the sole UI language for this iteration.
- Payments, product purchasing, and affiliate links are out of scope; brand and price-range
  information is styling guidance only.
- "Try Free" in the navbar CTA links to the outfit generator section; there is no separate
  paid/free gating.
- The chat widget is session-scoped: history is retained while the tab is open and may reset on a
  hard reload; long-term chat persistence is out of scope.
- Analytics, A/B testing, and conversion instrumentation are not required in this iteration but
  should not be architecturally precluded.

## Out of Scope

- User accounts, authentication, and cloud-synced wardrobes.
- Payments, cart, checkout, or direct e-commerce.
- Image generation or visual renderings of outfits (textual pieces + color palette only).
- Multi-language or locale support beyond English.
- Native mobile applications (responsive web only).
- Admin tooling, moderation, or content-management surfaces.
