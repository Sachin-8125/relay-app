# Relay

Relay is a small, local-first founder discovery and outreach prototype for people exploring Indian startups. It turns a short candidate profile into a ranked shortlist, explains each match, prepares an editable first-contact note, and tracks outreach status.

## Run it

This project has no build step or third-party runtime dependencies. From this folder, start any static file server, then open the local URL it prints. For example, with Node installed:

```powershell
npx --yes http-server . -p 4173
```

Open `http://localhost:4173`. The Google Fonts link is optional; the app falls back to system sans-serif fonts without a network connection.

## Use it

1. Open **Your background** and add a short introduction plus comma-separated skills and interests.
2. Explore the ranked sample and open **View profile** to see the listed contact source.
3. Choose **Write a note**, edit the draft so it reflects your own voice, and copy or save it.
4. Track the conversation from **Outreach**. Relay does not send emails.

All profile and draft data is stored in this browser's local storage. Clear the browser's site data to remove it. The included contacts are a small demonstration sample from a public event directory, not a complete or currently verified prospect list. Reconfirm roles, contact consent, and deliverability before any real outreach. The score is a transparent heuristic, not an AI prediction.

## Architecture

- `src/domain/matching.js` contains framework-independent profile parsing, ranking, and draft rules.
- `src/application/use-cases.js` exposes application actions over those rules.
- `src/adapters/local-store.js` is the persistence adapter and can be replaced without changing ranking logic.
- `src/data/companies.js` is the replaceable sample data adapter.
- `src/index.js` handles browser events and renders the views.

See [methodology.md](./methodology.md) for data sourcing, email verification, cost estimates, design decisions, limitations, and next steps.
