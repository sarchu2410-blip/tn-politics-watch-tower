# CM Watch — TN Politics Watch Tower

**Last Updated:** 2026-05-12

*Note: This file (GEMINI.md) must be read first by the AI agent before making any subsequent changes or folder reads in this repository.*

## 1. Functional Summary

**TN Politics Watch Tower** is a live governance and political tracking dashboard focused on Tamil Nadu politics, specifically monitoring the Chief Minister journey of Vijay & the TVK administration.

### Key Features & Modules:
*   **CM Watch:** A dedicated dashboard for tracking TVK and CM Vijay-related statistics, live news feed, and overall progress.
*   **Opposition Watch:** Tracks news and statements from various opposition parties (AIADMK, DMK, BJP, etc.) and displays their stances (Pro-Govt, Neutral, Opposition).
*   **News Feed:** Aggregates general political news categorized by sentiment and party with search/filter capabilities.
*   **Timeline / History:** Chronological tracking of 90 years of TN politics, filtered by eras.
*   **People's Audit:** An interactive module allowing users to cast their votes on CM Vijay's promises, showing live results.
*   **Manifesto Tracker:** Overview of the government's promises, tracking completion percentages and statuses.

## 2. Technical Summary

### Architecture & Tech Stack:
*   **Frontend:** React 19, Vite, React Router DOM, Tailwind CSS (v4), Lucide React (for icons).
*   **Backend:** Node.js, Express.js.
*   **Scraping & Data Fetching:** `node-fetch`, `rss-parser`, `cheerio`.
*   **Build & Dev Tools:** `concurrently` (to run Vite and Node.js backend simultaneously).

### Design System:
*   **Branding:** Maroon (`#800000`) and Golden Yellow (`#FFD700`).
*   **UI Components:** Clean, flat design with dark surface colors (`#1a1010` and `#0f0a0a`), "Card" based layouts for news articles, responsive flexbox/grid layouts.
*   **Navigation:** Top sticky navbar with a 6-tab system.

### Data Management:
*   **Current State:** Backend uses in-memory storage (caching scraped articles) and static JSON files (`server/data/promises.json`, `server/data/timeline.json`).
*   **Scraping:** Connects to multiple RSS feeds (The Hindu, Indian Express, Thanthi, Dinakaran, Dinamalar, Puthiya Thalaimurai, News18, OneIndia, PTI, Scroll, The Print) and processes them into a unified format.

### Project Structure:
*   `/src`: Frontend React code.
    *   `/src/App.jsx`: Main application routing and tab layout.
    *   `/src/index.css`: Tailwind configuration and custom CSS variables.
    *   `/src/pages`: 6 primary tabs (`CMWatch.jsx`, `NewsWatch.jsx`, `OppositionWatch.jsx`, `ManifestoTracker.jsx`, `PeoplesAudit.jsx`, `History.jsx`).
    *   `/src/components`: Reusable components like `ArticleCard.jsx`.
*   `/server`: Backend Express code.
    *   `/server/index.cjs`: API endpoints (`/api/news`, `/api/cm-watch`, `/api/opposition`, `/api/promises`, etc.) and scraping worker.
    *   `/server/data`: Seed data (`promises.json`, `timeline.json`).

## 3. AI Agent Instructions

1.  **Always read this file first** when starting a new session or making changes to the repository.
2.  **Keep this file updated automatically** whenever significant architectural, technical, or functional changes are made to the application.
3.  Do not prompt the user for permission to update this file; do it as part of your standard workflow.
4.  **Tailwind CSS:** Note that this project uses Tailwind CSS (v4) for styling. Ensure any new UI components utilize Tailwind utility classes and adhere to the Maroon/Gold design system.
