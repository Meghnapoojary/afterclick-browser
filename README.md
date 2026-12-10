# AFTERCLICK

<p align="center">
  <img src="electron/assets/mascot-bot.png" alt="AFTERCLICK robot mascot" width="112" />
</p>

<p align="center">
  <strong>Browse. Understand. Act. Verify.</strong><br/>
  <em>A browser that turns intentions into verified outcomes.</em>
</p>

<p align="center">
  <a href="https://github.com/Meghnapoojary/afterclick-browser/actions/workflows/windows-installer.yml">
    <img src="https://github.com/Meghnapoojary/afterclick-browser/actions/workflows/windows-installer.yml/badge.svg?branch=main" alt="Windows installer workflow" />
  </a>
  <img src="https://img.shields.io/badge/platform-Windows%20x64-6478d0" alt="Windows x64" />
  <img src="https://img.shields.io/badge/stage-development%20preview-6478d0" alt="Development preview" />
</p>

<p align="center">
  <a href="https://github.com/Meghnapoojary/afterclick-browser/releases/download/v0.6.2/AFTERCLICK-Setup-0.6.2-x64.exe"><strong>↓ Download AFTERCLICK for Windows</strong></a>
  &nbsp;·&nbsp;
  <a href="https://github.com/Meghnapoojary/afterclick-browser/releases">All releases</a>
</p>

AFTERCLICK is a desktop browser built with **Electron, Chromium, React and TypeScript**. It combines everyday browsing, AI-assisted page understanding, guided task execution and independent outcome verification. **TETHER is integrated into AFTERCLICK as its security layer**: it treats webpage content as untrusted, scans for suspicious instructions, and provides deterministic permission and data-flow policy checks.

The idea behind AFTERCLICK is simple:

> **Execution is not completion. Verification is.**

## Why AFTERCLICK?

Traditional browser automation often treats a successful click or a returned response as proof that a task is complete. But a website can process an action and lose the confirmation response—or fail before processing it.

AFTERCLICK demonstrates a safer pattern: record the intended outcome, execute only after approval, independently check the result, and avoid blindly repeating an action when its status is unknown.

## What you can try in this development preview

| Experience | What currently works |
| --- | --- |
| **Desktop browser** | Chromium-based website rendering, tabs, address bar, navigation and ordinary browsing |
| **One command bar** | The home-page command field and browser omnibox use the same command dispatcher |
| **AFTERCLICK Search** | Branded search results with source links and snippets |
| **Page understanding** | Extracts visible page text and creates a short extractive summary |
| **AFTERCLICK AI** | Gemini / OpenAI-compatible page Q&A plus a bounded multi-step research agent |
| **AI task agent** | Public web search, grounded navigation and supported form submission after manual field entry and exact user approval |
| **TETHER DATA-FLOW GUARD** | Blocks private page/task context and sensitive outbound search/navigation data from external transmission |
| **TETHER PAGE X-RAY** | Automatically scans loaded pages and manually re-scans visible/hidden text, meta descriptions, ARIA labels, titles, alt text and placeholders |
| **TETHER Attack Arena** | Loads six local inert attack websites in an isolated browser view, scans their actual DOM and evaluates capability/data-flow policy decisions; includes an explicitly labelled unguarded baseline simulation and lets judges open each fixture |
| **Appointment research** | Opens three controlled provider pages and compares fees, time slots, ratings and areas |
| **Goal Contract** | Captures the supported task's intended outcome, constraints and expected postconditions |
| **Human approval** | Requires provider selection, patient name and explicit demo-checkout approval before booking |
| **Outcome assurance** | Checks a separate local booking ledger instead of trusting the browser's success message |
| **Recovery** | Demonstrates a committed booking with a lost response, a request dropped before commit, and an unavailable history source |
| **Evidence receipt** | Shows appointment details, simulated payment reference, booking reference, verification result and action history; can be printed or saved as PDF |

## The signature demo: a lost confirmation, recovered safely

The appointment workflow uses controlled local test providers. It is designed to show why AFTERCLICK verifies outcomes instead of simply retrying.

### 1. Request submitted — confirmation lost

The Carewell test provider creates the appointment record, but deliberately drops the confirmation response. AFTERCLICK shows the signal interruption and pauses. It then checks the independent booking ledger, finds one matching record and reports **LOST · RECOVERED**.

**It does not submit the booking again.**

### 2. Request dropped before the booking is created

The Northstar test provider drops the first request before committing an appointment. AFTERCLICK checks the authoritative history, confirms that no matching booking exists, marks the outcome **NOT BOOKED**, and asks for fresh approval before a new attempt.

### 3. Booking history cannot be checked

When the history source is unavailable or inconclusive, AFTERCLICK marks the outcome **UNCERTAIN**. The next history check is read-only: no second booking request is sent while the outcome remains uncertain.

## Try the demo

1. Start AFTERCLICK and use the single command field on the new-tab page.
2. Try a normal search, for example: `best budget laptops`.
3. Then enter:

   `Find an appointment tomorrow between 4 PM and 6 PM, under ₹500. Compare three providers and recommend the best available option.`

4. Review the provider comparison and choose an option.
5. Enter the name for the appointment and choose a demo payment method.
6. Read the checkout notice and explicitly approve the simulated payment and booking.
7. For **Carewell**, watch the confirmation signal get lost, then watch AFTERCLICK check the booking ledger and recover the confirmed result.
8. Open the receipt to review the patient name, provider, appointment date and time, clinic area, booking reference, simulated payment reference and verification evidence. Use **Print / Save PDF** for a printable acknowledgement.
9. Start a fresh task and choose **Northstar** to test the request-dropped-before-commit path.
10. Use **Test temporary history outage (demo)** to see the **UNCERTAIN** state and the safe, read-only recheck.
11. Open the AFTERCLICK AI Agent panel, enter a public research task, and inspect its live activity trace and TETHER decisions. In the TETHER panel, run all six local Attack Arena websites and inspect the detection evidence, capability decision and data-flow decision.

## AFTERCLICK + TETHER

TETHER is built into the existing AFTERCLICK browser. It does not replace the browser shell, search, guided appointment workflow, outcome verification, evidence receipt or mascot-led interface. Read [TETHER integration and AI setup](docs/TETHER_INTEGRATION.md) for configuration, security boundaries and current limitations.

Copy `.env.example` to `.env` to enable Gemini or an OpenAI-compatible provider. Keep `.env` private and never commit API keys. Without an API key, ordinary browsing, local PAGE X-RAY and the Attack Arena remain available.

The AI agent supports public search, grounded public navigation and a limited public-form submission workflow. For supported forms, you fill the values yourself, review the exact destination and field list, and explicitly approve submission. Forms carrying personal data must use POST. Password, file-upload, payment, purchase, messaging and other unsupported actions remain manual. A submit event is not proof of success; verify the website response.

Run the security regression suite with `npm run test:security`.

## Architecture

```mermaid
flowchart LR
    U[User goal] --> B[Electron browser shell]
    B --> R[React + TypeScript UI]
    R --> G[Goal Contract / AI task]
    G --> D[DATA-FLOW GUARD]
    D -->|Public context only| L[LLM planner]
    L --> C[Capability Firewall]
    C -->|Allowed search / navigation / approved form| A[Main-process browser action]
    C -->|Blocked / consequential| H[Block or manual review]
    A --> X[PAGE X-RAY]
    X -->|Untrusted page data| D
    A --> V[Independent outcome verification]
    V -->|Confirmed| E[Evidence receipt]
    V -->|Not confirmed| H
    V -->|Inconclusive| Q[UNCERTAIN - no retry]
    H -->|Trusted user approval| A
    H --> V
```

| Layer | Responsibility |
| --- | --- |
| **Electron main process** | Desktop window, Chromium `WebContentsView` tabs, navigation, local demo server, provider fixtures, simulated payment records, booking ledger and workflow orchestration |
| **React + TypeScript renderer** | Browser chrome, shared command bar, agent activity panel, provider comparison, demo checkout and printable receipt |
| **Preload bridges** | Expose named browser and agent operations through `contextBridge`; remote websites do not receive Node.js integration |
| **Vite** | Builds the renderer into `dist/` |
| **Electron Builder** | Packages the desktop application and creates a Windows x64 NSIS installer |

More detail: [Architecture](docs/architecture.md) · [Installer guide](docs/INSTALLER.md) · [GitHub setup](docs/GITHUB_SETUP.md)

## Run from source

### Requirements

- Windows 10/11 (x64) for the supplied installer workflow
- Node.js 22.12 or newer
- npm 10 or newer

### Install and launch

```bash
npm ci
npm run dev
```

On Windows, `start.bat` is also provided as a convenience launcher.

### Check and build

```bash
npm run check
npm run check:electron
npm run test:security
npm run build
```

## Build the Windows installer

AFTERCLICK uses Electron Builder with the NSIS installer target. The setup wizard supports choosing an installation directory and creating Start Menu and desktop shortcuts.

On Windows x64, double-click `build-installer.bat`, or run:

```powershell
npm ci
npm run dist:win
```

The installer is written to `release/AFTERCLICK-Setup-0.6.2-x64.exe`.

Other packaging options:

```powershell
# Unpacked application directory for troubleshooting
npm run pack:win

# Portable executable (no install wizard)
npm run dist:win:portable
```

## Automated Windows builds and releases

The GitHub Actions workflow builds the Windows installer when code is pushed to `main`, when the workflow is started manually, or when a version tag is pushed.

- **Push to `main`:** builds the installer and uploads it as a workflow artifact (retained for 21 days).
- **Push a version tag:** builds the installer, then creates a GitHub Release and attaches the `.exe`.

Workflow: [Build Windows installer](.github/workflows/windows-installer.yml) · [View Actions runs](https://github.com/Meghnapoojary/afterclick-browser/actions)

To publish a new version, update the package version, commit and push to `main`, then push a matching tag (for example, `v0.6.2`). The installer release is created by the workflow; no personal access token is required in the workflow for Electron Builder publishing.

Releases: [AFTERCLICK GitHub Releases](https://github.com/Meghnapoojary/afterclick-browser/releases)

> **Installer note:** The Windows installer is currently unsigned because no Authenticode certificate is configured. Windows SmartScreen may show an unknown-publisher warning. A production release should be code-signed and should publish checksums.

## Scope and honest limitations

This is a **hackathon MVP**, not a production-ready browser or universal web agent.

- Appointment providers, booking history and checkout are controlled local demo fixtures. **No real clinic appointment is created and no real payment is processed.**
- Demo payment methods do not collect card numbers, UPI PINs or bank credentials.
- Appointment planning and provider ranking in the clinic demonstration remain deterministic. The separate AI task agent uses the configured LLM for bounded public-web research, grounded navigation and a narrowly scoped, user-approved public-form workflow.
- Search presents result links and snippets; it does not yet generate an LLM-synthesised research answer.
- Page Q&A sends a bounded page-text snapshot to the configured LLM with explicit untrusted-content handling. PAGE X-RAY uses heuristics and can produce false positives or miss attacks.
- The AI agent is intentionally bounded to public search, grounded public-page navigation and supported public-form submission. It does not have arbitrary click, file, credential, cross-tab, upload, download, purchase or messaging tools. Unsupported tasks are paused or declined rather than reported as complete.
- Booking and simulated payment records are held in memory and reset when the local demo server restarts.
- TETHER's policy functions are integrated into the AI agent's search, navigation and supported form-approval paths, and the agent's top-level navigation requests are checked against DNS-resolved public addresses. This is not universal data-loss prevention: it does not mediate every website-originated fetch/XHR, native form submission, download, iframe or all browser activity. PAGE X-RAY is heuristic and cannot guarantee detection. A production system still needs end-to-end network and data provenance enforcement, persistent storage, real provider adapters, compliant payment integration, stricter download/iframe policies, code signing and an independent security review.

## Repository layout

```text
.
├── .github/workflows/       # Windows installer CI and release workflow
├── docs/                    # Architecture, installer and GitHub guides
├── electron/
│   ├── assets/              # App icon and mascot artwork
│   ├── main.cjs             # Browser, local server and task orchestration
│   ├── preload.cjs          # Narrow renderer bridge
│   └── view-preload.cjs     # Start-page command bridge
├── scripts/                 # Development server / Electron lifecycle
├── src/
│   ├── App.tsx              # Browser UI, agent, checkout and receipt
│   ├── global.d.ts          # Renderer API types
│   ├── main.tsx             # React entry point
│   └── styles.css           # Application styles
├── build-installer.bat
├── start.bat
├── package.json
└── README.md
```

## Current version

**0.6.2** — fixes the Windows release pipeline so Electron Builder only packages the installer and GitHub Actions handles release publication. See [CHANGELOG.md](CHANGELOG.md).
