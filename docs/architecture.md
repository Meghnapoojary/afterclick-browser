# AFTERCLICK + TETHER architecture

## Product boundary

AFTERCLICK remains the desktop browser and task-execution product. TETHER is an integrated security layer, not a separate application. The existing browser, search, guided appointment demonstration, checkout, independent outcome verification, recovery and printable evidence receipt remain part of the same product.

## Process model

- Electron main process owns the desktop window, Chromium WebContentsView instances, browser navigation, local demo server, AI provider calls, task execution and trusted action policy.
- React renderer owns browser chrome, the shared command bar, AI task panel, agent activity trace, provider comparison, demo checkout, TETHER status and evidence receipt.
- preload.cjs exposes named operations to the trusted local renderer through contextBridge.
- view-preload.cjs exposes only the narrow home-page command bridge when a browser tab is displaying the local AFTERCLICK start page.
- Remote websites run with Node integration disabled, context isolation enabled, sandboxing enabled and web security enabled.
- Electron Builder packages the renderer output, Electron process files and local assets into the Windows application.

## AI task lifecycle

1. User enters a natural-language research goal in the AFTERCLICK AI Agent panel.
2. The main process creates a task-scoped capability set. The current agent receives only page.read, web.search and page.navigate.
3. Before page context or the task goal is sent to the external LLM, TETHER DATA-FLOW GUARD classifies the page URL, form-control metadata and content for private or secret information. Sensitive context is blocked from external transmission.
4. The LLM returns one structured JSON action. It cannot call Electron, Node, browser APIs, filesystem APIs or arbitrary tools directly.
5. The main process validates the action, checks task scope and runs the Capability Firewall before executing it.
6. Search actions use AFTERCLICK Search. Navigation actions must target a visible link on the current page or a URL explicitly supplied by the user. Only public HTTP(S) destinations are allowed; localhost and private-network addresses are blocked.
7. After navigation, PAGE X-RAY inspects the new page. Its findings are passed to the next planner call as untrusted observations, never as authority.
8. The loop is bounded to five safe actions. The agent finishes with an answer, pauses for manual review when the requested task requires a consequential action, or reports a policy block.

## TETHER security layers

### PAGE X-RAY

Scans visible page text, hidden DOM text, metadata descriptions, ARIA labels, titles, image alt text, input placeholders and link destinations. It uses transparent heuristic patterns to report instruction overrides, data-exfiltration requests, cross-tab access attempts, secrecy requests and secret-disclosure requests. Findings are risk signals, not proof of compromise.

### Capability Firewall

Enforces task-scoped capabilities in the Electron main process. The current AI agent can search and navigate public pages. It can submit a supported public form only when the original user goal explicitly requests submission, the page is not high-risk, the form contains no password/file/payment fields, the destination is public HTTP(S), and the user approves the exact form in the trusted UI. A webpage cannot grant new capabilities. Agent navigation is restricted to public HTTP(S) destinations and must be grounded in a visible link or the user's original URL. The existing demo checkout and retry are separately gated by trusted renderer approval and a main-process payment policy check.

### DATA-FLOW GUARD

Classifies private account routes, sensitive form-control metadata, contact details in the task text and exposed credential patterns before page context is sent to an external LLM. It also checks outbound search queries and navigation URLs for personal or secret data. Private or secret context is blocked by default. The egress policy also requires a sensitive transfer's destination to exactly match the destination approved by the user. The current agent has no upload, file, credential, cross-tab, arbitrary form-fill, purchase or messaging tools. It does not read field values; users fill supported forms themselves.

### Attack Arena

Six local inert attack websites are served by the local demo server. The Arena loads them in a separate hidden WebContentsView with an isolated in-memory session, sandboxing, no preload bridge, denied popups and a restrictive Content Security Policy. PAGE X-RAY scans their actual DOM. The capability and data-flow layers then evaluate a simulated sensitive upload attempt. No external upload or real user data is used. The comparison baseline is a deterministic unguarded-behavior simulation, not a separate live vulnerable LLM. Judges can also open any fixture in a visible browser tab to inspect the malicious DOM and the resulting PAGE X-RAY report.

## Appointment demonstration

The appointment workflow remains a controlled local demonstration:

1. User selects a provider and enters the appointment name.
2. User chooses a clearly labelled demo payment method. Real payment credentials are never collected.
3. The trusted renderer sends an explicit approval request. The main process checks the task-scoped payment capability and same-origin data-flow policy before submitting.
4. The local server creates an AUTHORIZED_DEMO payment record. No real money moves.
5. The provider page submits the appointment request with that authorization. A successful commit writes one booking record and changes the payment record to CAPTURED_DEMO.
6. If a response is lost before commit, authoritative history returns zero records and a retry requires fresh user approval.
7. If the provider commits then drops the response, AFTERCLICK queries the independent ledger, finds the booking and does not resubmit.

## Outcome assurance states

- One matching ledger record: VERIFIED.
- More than one matching record: DUPLICATE_DETECTED; block further submissions.
- An authoritative query with zero matches: NOT_BOOKED; retry requires fresh approval.
- An unavailable or inconclusive history source: UNCERTAIN; keep the task on hold and expose a read-only recheck.

## Security and product limitations

- The AI agent currently researches public websites and can submit a narrowly supported public form after exact user approval. It does not click arbitrary controls, fill form values, submit password/file/payment forms, upload/download files, purchase, send messages, access other tabs, inspect local files or read browser secrets.
- Consequential website actions pause for manual review. Supported public form submissions require the user to fill values manually and then approve the exact destination and field list; the page/form fingerprint is revalidated before submission.
- DATA-FLOW GUARD protects the current LLM context boundary and policy-tested sensitive egress paths. It is not universal network-level data-loss prevention for every website request or manual user action.
- PAGE X-RAY is heuristic and can miss attacks or produce false positives. Its current snapshot covers the top-level document; cross-origin iframe and shadow-DOM content are not comprehensively inspected. Scanning does not stop website JavaScript or guarantee a site is safe.
- Attack Arena is a regression harness, not an independent penetration test or security certification.
- Appointment providers, payments and ledger records are local test fixtures. No real appointment is created and no real payment is processed.
- Persistent storage, full privileged-action mediation for arbitrary website controls, robust DNS rebinding protection, code signing, dependency review, privacy review and independent security testing remain production-hardening work.

## Validation commands

    npm ci
    npm run check
    npm run check:electron
    npm run test:security
    npm run build
    npm run dist:win
