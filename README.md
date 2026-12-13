<p align="left">
  <img src="./public/study-arc-logo.svg" alt="Study Arc Logo" width="64" height="64" />
</p>

# STUDY ARC — Discipline OS, CBSE 2027 Command Center & Focus Lab

> *"Do not measure motivation. Measure execution."*

A local-first tactical personal operating system, **CBSE 2026–27 Academic Mastery Command Center**, and deep-work **Focus Lab** featuring an obsidian **Animate UI** interface (`Plus Jakarta Sans` + `JetBrains Mono` live tabular numerals), official **CBSE 2027 Board Exam Date Sheet Countdown & Gap Analyzer**, persistent **Lofi Girl YouTube Live Study Radio**, procedural Web Audio soundscapes, Obsidian-style knowledge graph, and complete offline IndexedDB storage.

---

## Interface Preview & Features

![Study Arc Discipline System Overview](./src/assets/images/winter_arc_overview_1791395861665.jpg)
*Figure 1: Study Arc Command Center — Daily Routine Timeline, Official CBSE 2027 Exam Countdown, Circadian Guidance, and Mathematical Discipline Score.*

---

![Focus Lab & Procedural Audio System](./src/assets/images/focus_lab_system_1791395872495.jpg)
*Figure 2: Focus Lab — Live Rolling Pomodoro Engine, Lofi Girl YouTube Live Radio, Procedural Web Audio Soundscapes, and Real-Time Frequency Visualizer.*

---

## Core Capabilities & Architecture

### 1. Local-First Privacy & Instant Log Out Wipe
- **100% Local Persistence**: Every record—tasks, day plans, CBSE syllabus progress, focus sessions, pause analytics, training logs, strategy cases, knowledge cards, and audio library—lives locally in **IndexedDB** (schema v4, 24 object stores).
- **Zero Telemetry & Zero Cloud Lock-In**: No external trackers or forced cloud accounts.
- **Portable JSON Backup & Restore**: 1-click full workspace export and import from Settings.
- **Log Out & Erase All Data**: Dedicated Settings action with inline 2-step confirmation that permanently wipes every IndexedDB store, `localStorage`, and `sessionStorage`, returning cleanly to fresh profile initialization.

---

### 2. Official CBSE 2027 Board Exam Countdown & Gap Analyzer
- **Verified Official 2027 Date Sheet (Released Nov 6, 2026)**: Preloaded with verified Class 12 (`Feb 16 – Apr 9, 2027`) and Class 10 (`Feb 16 – Mar 9, 2027`) exam schedules anchored to **10:30 AM – 1:30 PM IST**.
- **Live Animated Countdown (`Days · Hours · Minutes · Seconds`)**: Real-time ticking Animate UI `SlidingNumber` display on both the Command Center and Academics views. Click any subject paper to target the live countdown timer directly to that exam.
- **Automated Prep-Gap Crunch Analysis**: Calculates exact full preparation days between consecutive papers, flags crunch windows (such as 1 day between Physics & Physical Education, or 3 days between English & Mathematics), and displays chapter readiness inline.
- **Synced to Your Selected Subjects**: Defaults to the **My Subjects** view filtered automatically by your active subjects in Settings, with instant stream switches (`PCM`, `PCB`, `Commerce`, `All`).

---

### 3. Customizable CBSE Subject Profile (Physical Education Default)
- **Class 9–12 NCERT Rationalized Curriculum**:
  - **Default Class 12 Track**: Physics (`PHY-042`), Chemistry (`CHE-043`), Mathematics (`MAT-041`), English Core (`ENG-301`), and **Physical Education (`PE-048`, all 10 NCERT units)** replacing Computer Science as the default 5th subject.
  - **Full Selectable Electives**: Toggle **Computer Science (`CS-083`)**, **Biology (`BIO-044`)**, **Accountancy (`ACC-055`)**, **Economics (`ECO-030`)**, and **Business Studies (`BST-054`)** (plus all 5 Class 10 core subjects) anytime in **Settings** or during onboarding.
- **1-Click Stream Presets**: Instantly switch between *PCM + Physical Education*, *PCM + Computer Science*, *PCB + Physical Education*, or *Commerce + Physical Education*, or customize any combination.
- **Full System Sync**: Updating your subjects in Settings automatically recalculates syllabus completion %, remaining workload hours, weak chapter alerts, daily planner study rotation, and your earliest official 2027 exam countdown date.

---

### 4. Focus Lab — Live Numbering Pomodoro, Lofi Girl Live Radio & Audio Lab
- **YouTube Lofi Girl 24/7 Live Study Radio**: Embedded live stream (`youtube.com/watch?v=rFZHOHl-L8A`) directly inside Focus Lab with **Tune In Live / Stop**, **Show Video / Audio-Only** collapse (keeps streaming continuously across Focus Lab tabs without interruption), and auto-pause conflict prevention with procedural soundscapes.
- **Live Numbering Telemetry (`01 – 04`)**:
  - Spring-animated `SlidingNumber` live rolling digits for **Stream Time (`HH:MM:SS`)**, **Live 24-Hour Clock (`HH:MM:SS`)**, **Active Focus Cycle**, **Days to Exam**, **Circular Pomodoro Countdown**, **Completion %**, and zero-padded numbered track catalogs (`01`, `02`, `03`...).
- **Universal Pomodoro Presets & Custom Builder**: `UNIVERSAL FOCUS` (50/10 × 3), `CLASSIC` (25/5), `EXTENDED` (50/10), `DEEP WORK` (90/15), and multi-block custom sequences with throttling-proof timestamp accuracy.
- **Procedural Web Audio Soundscapes**: Offline CC0 Web Audio API synthesizers (40 Hz Gamma Binaural Beats, Low-Frequency Focus Drone, Rain, Forest Wind, Ocean Surge, Brown/Pink/White Noise) plus local `.mp3`/`.wav`/`.flac` IndexedDB audio importer and real-time frequency visualizer.
- **Fullscreen White Room Environment**: Distraction-free HUD (`F` to enter, `Esc` to exit) with pause reason logging and session debriefing.

---

### 5. Command Center, Planner, Knowledge Graph & Training Lab
- **Command Center (Dashboard)**: Live Mathematical Discipline Score (`0–100`), Endel-inspired circadian energy phase indicator, Sunsama-style daily workload capacity meter, Non-Negotiable Directives, and Exam Countdown.
- **Planner & Calendar**: Automatic School / Holiday / Exam day detection, Indian holiday calendar intelligence, and 1-click sync of priority CBSE chapters directly into today's study blocks.
- **Knowledge Lab**: Interactive SVG Knowledge Graph linking concepts alongside Anki-style 3D flip active-recall review cards.
- **Training, Strategy & Project Labs**: Whoop-inspired recovery/strain tracking with bilateral martial arts (Left Hand / Right Hand) technique drills, daily logic & strategic case reviews, and personal project boards.

---

## Technology Stack

| Layer | Technology |
|---|---|
| **Framework** | React 19 + TypeScript (Strict Mode) |
| **Animation & UI** | Framer Motion (`motion/react`) + Custom Animate UI Primitives (`SlidingNumber`, `AnimatedTabs`, `AnimatedCheckbox`, `SpotlightSurface`) |
| **Build Tool** | Vite 6 |
| **Styling** | Tailwind CSS v4 (Obsidian `#090a0f` / `#11131b` + White Room Monochrome) |
| **Typography** | `Plus Jakarta Sans` (UI) + `JetBrains Mono` `tabular-nums` (Live Timers & Telemetry) |
| **Local Database** | IndexedDB (Native Schema v4 · 24 Stores) |
| **Audio & Streaming** | Web Audio API Procedural Engine + Embedded YouTube Lofi Girl Live Radio |
| **Icons** | Lucide React |

---

## Getting Started

### Prerequisites
- Node.js 18+ or 20+
- npm, bun, yarn, or pnpm

### Installation

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Launch the development server**:
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000` in your browser.

3. **Type-check & Production Build**:
   ```bash
   npm run lint
   npm run build
   ```

---

## Keyboard Shortcuts

| Shortcut | Action |
|---|---|
| `⌘K` / `Ctrl+K` | Open Global Command Palette |
| `Space` | Start / Pause Focus Timer (in Focus Lab) |
| `F` | Toggle Fullscreen Focus Environment |
| `Esc` | Exit Fullscreen Focus Environment / Modals |
| `S` | Skip to Next Focus Block |
| `R` | Reset Current Focus Session |
| `M` | Mute / Unmute Procedural Audio |
| `N` | Next Procedural Audio Track |

---

## Philosophy

> *"Motivation is transient; discipline is algorithmic. Build an environment where distraction is difficult and execution is inevitable."*

Study Arc strips away noisy gamification in favor of crisp analytical clarity, live temporal awareness, and total ownership of your academic and personal execution.
