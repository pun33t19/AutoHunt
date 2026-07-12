# ⚡ AutoHunt — Automated Daily Job Search & Resume Matching Platform

AutoHunt is a privacy-first, automated job search assistant. It parses your resume, matches it against job listings from multiple public boards and custom company ATS systems, scores them based on relevance, and delivers a curated digest to your inbox daily.

Designed with a sleek, minimalist Vercel/Linear-inspired light/dark theme.

---

## 📸 Interface & Demos

### 📊 Dashboard (Light & Dark Modes)
Explore matched jobs, sorting by match score, date, or source. Direct apply links let you skip the search grind.

| ☀️ Light Mode | 🌙 Dark Mode |
| --- | --- |
| ![Light Mode Dashboard](assets/dashboard_light.png) | ![Dark Mode Dashboard](assets/dashboard_dark.png) |

### ◈ Smart Preferences (City Autocomplete, Tag Selection, & Currency)
Customize search criteria. Multi-role selection, skill keywords (combining suggestions + custom tags), city-specific location autocomplete (e.g., *Pune, India*), and optional salary configurations with automatic currency selection (`₹ INR`, `$ USD`, etc.).

![Preferences Configuration](assets/preferences.png)

### ✉ Guided Email Setup Wizard
An interactive 3-step configuration flow supporting Gmail, Outlook, Yahoo Mail, and custom SMTP setups. Includes direct links to Google Account App Passwords and a real-time progress checklist.

| Step 1: Choose Provider | Step 2: Configure & Verify |
| --- | --- |
| ![Email Setup Step 1](assets/email_wizard_step1.png) | ![Email Setup Step 2](assets/email_wizard_step2.png) |

---

## ✨ Features

- **Resume Parsing**: Upload a PDF or paste plain text. AutoHunt extracts key skills and technical keywords.
- **Resume Match Engine**: Uses a semantic matching algorithm to rate jobs (0-100%) against your skills and preferences.
- **Global Search & Autocomplete**: Autocompletes cities worldwide for location filters.
- **Diverse Job Sources**:
  - **Aggregated Job Boards**: Scrapes RemoteOK, Remotive, Arbeitnow, and JSearch (LinkedIn, Indeed, Glassdoor via RapidAPI).
  - **ATS Pipeline Watchlist**: Monitor specific companies. AutoHunt automatically identifies their ATS (Greenhouse, Lever, Ashby, SmartRecruiters) to grab open roles.
- **Automated Scheduling**: A background daemon checks and dispatches your daily email digest exactly when you want it.

---

## 🛠 Tech Stack

- **Frontend**: React (Vite), CSS Variables, SVG Icon System
- **Backend**: Node.js, Express.js, SQLite (for local preference persistence)
- **Email Dispatch**: Nodemailer with SMTP Integration
- **Scraping**: Axios & Cheerio (public APIs / RSS / direct endpoints)

---

## 🚀 Local Setup & Installation

### Prerequisites
- [Node.js](https://nodejs.org/) (v18+)
- (Optional) [RapidAPI Key](https://rapidapi.com/) for JSearch (provides Indeed/LinkedIn/Glassdoor results).

### Installation Steps

1. **Clone the Repository**:
   ```bash
   git clone https://github.com/pun33t19/AutoHunt.git
   cd AutoHunt
   ```

2. **Install Dependencies**:
   ```bash
   npm install
   ```

3. **Set Up Server Environment**:
   Navigate to the `server` directory and configure the environment:
   ```bash
   cd server
   cp .env.example .env
   ```
   Open the `.env` file and configure your credentials:
   - `RAPIDAPI_KEY` (Optional, for JSearch boards)
   - `PORT` (defaults to `3001`)

4. **Run the Application**:
   Return to the root directory and start both client and server concurrently:
   ```bash
   cd ..
   npm run dev
   ```

5. **Access the Dashboard**:
   Open **[http://localhost:5173](http://localhost:5173)** in your browser.

---

## 🧑‍💻 How it Works (Under the Hood)

1. **The Scheduler**: Spawns a background task running every minute to check if the current time matches your scheduled delivery time (configured under Email Settings).
2. **The Scrapers**: Iterates through active job boards and queries watched company sites, checking for listings matching your criteria.
3. **The Matching Engine**: Compares job titles, descriptions, and tags with your resume keywords. Only jobs passing your **Minimum Match Score** filter are kept.
4. **Email Dispatch**: Generates a responsive HTML digest containing matched roles and direct apply links, then mails it to your inbox.
