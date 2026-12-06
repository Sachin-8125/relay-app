# Relay: methodology

## Approach

The brief describes a useful sequence: share a background, discover relevant Indian startup founders, understand why they are relevant, review a personal note, then keep track of what happened. Relay keeps that sequence visible and the decision with the candidate. The prototype is deliberately local-first: a candidate can try the full discovery-to-draft loop without an account, an API key, or granting access to an email inbox.

The included sample is a demonstration of the product flow, not a claim that these five companies are hiring. Publicly listed event contacts are used only as sample records; the app does not send messages. The user must verify the current role, relevance, address, and preferred contact channel before reaching out.

## Data sourcing

The five named contacts and their listed professional email addresses were taken from the delegate table in the University Grants Commission's *Bharat Innovates 2026* directory. The source is linked from each profile in the tool. Company websites are included as a second place to check the company's current work. This official directory makes a compact, reproducible sample possible without scraping a website or buying a lead list.

The demo contains Dozee, Dhruva Space, Digantara, East Ocyon Bio, and Noccarc Robotics. The category labels are deliberately broad. They are not a replacement for reviewing a company's current product or hiring needs. The directory is event material; a listed email may be a delegate contact, may no longer be current, and is not proof of deliverability or consent to receive a job inquiry. Relay flags this uncertainty in the interface and does not silently guess an email from a domain pattern.

For a real dataset, start with public startup registries and accelerator or event directories that permit reuse, then check every record against the company's own site or a current first-party profile. Store a source URL, capture date, source type, and verification status per field. Prefer role-based hiring or careers addresses where available. Use an individual founder address only when the founder has published it for contact or a trustworthy first-party listing makes its context clear. Do not scrape LinkedIn or other sites against their terms. Provide correction and removal paths, set a review date, and discard stale records.

## Founder email discovery and verification

Relay uses only emails present in the source directory. A production workflow should try these steps in order:

1. Check the startup's official contact, team, and careers pages for an address intended for inquiries.
2. Check a current official event or accelerator profile when the company has no suitable public contact.
3. If the address is unpublished, do not manufacture one. Ask through the company's published contact channel or leave the record without a direct email.
4. Normalize and syntax-check an address, then verify its domain's MX records. An MX record proves that a domain can receive mail, not that a particular mailbox exists.
5. Use a reputable, permissioned mailbox verification provider only if necessary. Record the check date and result; treat catch-all, unknown, and role-based addresses as uncertain.
6. Before a message is sent, require a human to review the source, relevance, recipient, and message. Provide a clear opt-out and honor it across future lists.

Do not use SMTP probing, purchased personal data with unclear provenance, or guessed first-name/last-name patterns as verification. Technical checks cannot establish consent, current employment, or willingness to receive outreach.

### Approximate cost per 1,000 records

The prototype has no per-record vendor cost: it uses a five-record static sample. A careful manual process at roughly 3–6 minutes per company (find the right startup, confirm a current role and source, record citation and status) takes about 50–100 hours per 1,000. At an illustrative loaded rate of ₹500–₹1,000 per hour, that is ₹25,000–₹1,00,000 of research time, before software or taxes. This is an effort estimate, not a vendor quote. Automated enrichment can reduce labor but adds subscription costs, false positives, and licensing and privacy questions; price it only after validating terms and a representative sample.

## Matching and personalization

The current matcher is plain JavaScript and deterministic. It tokenizes user-entered skills and bio, compares them against broad company-interest tags, and sorts by overlap. The displayed percentage is a simple, capped heuristic, not a probability of a response or job fit. A short reason is generated from the shared tags. With no matching term, the product says the fit is exploratory instead of inventing a shared connection.

Drafts use the candidate's own name and self-written introduction, plus the same matching reason. The draft is editable and remains a draft until the candidate chooses what to do with it. No generative model or external service is used. A future version could suggest edits with a local model, but must preserve source links, avoid fabricating familiarity, and ask the candidate to approve every message.

## Tools and architecture

The app uses semantic HTML, CSS, and native JavaScript modules. There is no framework, build pipeline, database, API key, analytics, or email integration. `localStorage` persists the profile and outreach list on the current browser only.

The code follows a small ports-and-adapters boundary rather than introducing service-sized layers into a single-user prototype:

- **Domain:** parsing, deterministic matching, and draft composition in `src/domain/matching.js`.
- **Application:** profile creation, discovery, and outreach changes in `src/application/use-cases.js`.
- **Adapters:** replaceable browser storage in `src/adapters/local-store.js` and sample records in `src/data/companies.js`.
- **Delivery:** `src/index.js` maps browser events to use cases and renders views; `index.html` and `styles.css` provide the interface.

Domain rules do not import browser or storage APIs. If the prototype grows, introduce a repository port and an IndexedDB or server adapter, then test the use cases against an in-memory adapter. For shared, multi-user data, a small API with authentication, validation, rate limits, auditable provenance, deletion/export, and role-based access is needed. Email sending should be a separate, explicit integration with provider limits and user approval.

## Design decisions

### Visual plan

- **Color:** slate desk `#1E2A34`, paper mist `#F5F7F8`, open white `#FFFFFF`, signal blue `#3564D4`, quiet mint `#EAF5F1`, muted graphite `#73808A`.
- **Type:** Manrope for compact, confident headings; DM Sans for readable interface copy; system sans-serif fallback.
- **Layout:** left-aligned, two-column discovery workspace. The ranked companies get the main column; a narrow profile summary sits alongside and moves above the results on small screens.
- **Principles:** use relevance explanations as the product's distinctive feature; source contacts in-place; reserve the dark slate for navigation; keep the rest calm and legible. No ornamental data dashboard or simulated AI language.

### Review against the brief

Mapped is described in the brief as a background-to-ranked-people-to-profile-to-reviewed-email sequence. Relay retains that recognizable workflow but changes the people pool to Indian startups, makes every contact source visible, and avoids implying that a match score is measured truth. The slate-and-mint palette and compact workspace borrow from the practical context of organizing a search, while the blue action color marks candidate-controlled steps. The layout prioritizes the shortlist and its explanations over a generic oversized hero or uniform metric cards.

The interface uses sentence case, visible keyboard focus, responsive layouts, and reduced-motion preferences. Most matching explanations are plain language. The static sample and heuristic score are clearly described as limited so the visual confidence does not overstate the underlying evidence.

## Costs and scale

At prototype scale, hosting static files can be free on a static hosting tier; local browser storage has no infrastructure fee. A custom domain is optional. Fonts are loaded from Google Fonts when online and have local fallbacks. There are no model or email charges.

At scale, the main costs are lawful, fresh data acquisition; human review; storage and backups; authentication; monitoring; and support for corrections and deletion. Email verification and delivery have separate costs and must follow provider terms, applicable law, and suppression requests. Caching a stale contact dataset is cheap but creates trust and bounce problems, so freshness and provenance should be budgeted as product features.

## Limitations and trade-offs

- Five records do not provide meaningful breadth or prove database quality.
- The source is an event delegate directory, not a hiring database; contact context can be stale or unsuitable for recruitment.
- Broad, hand-authored interest tags make the demo explainable but can miss qualified matches or create weak ones.
- Local storage is convenient for a demo but is tied to one browser, can be cleared, and is not encrypted or synchronized.
- Copying a draft relies on browser clipboard support. The prototype has no delivery, bounce, reply, or unsubscribe integration.
- No automated tests are included in this submission; the domain/application split is designed to support them as the product matures.

## Beyond the prototype

I would first expand the dataset only after agreeing on lawful sources and a verification protocol, then evaluate ranking against candidate feedback rather than optimizing for a cosmetic score. Next I would add saved searches, explicit corrections, profile export/delete, and reminders the candidate controls. Before any sending feature, I would add verified consent and suppression handling, a pre-send review, provider-level rate limits, and audit history. With enough feedback, I would test an explainable reranker against the transparent baseline and retain a way to inspect why each company appeared.

## Source

- University Grants Commission, *Bharat Innovates 2026: Delegate Contact Directory*: [UGC directory PDF](https://www.ugc.gov.in/pdfnews/9774173_Bharat-Innovates-2026.pdf).
- Official company sites linked in each record: [Dozee](https://dozee.health/), [Dhruva Space](https://www.dhruvaspace.com/), [Digantara](https://digantara.co.in/), [East Ocyon Bio](https://www.eastocyonbio.com/), and [Noccarc Robotics](https://www.noccarc.com/).
- The reference product's publicly visible product and acceptable-use context informed the human-reviewed, non-sending workflow: [Mapped](https://mpped.com/) and [Mapped Acceptable Use Policy](https://mpped.com/acceptable-use).
