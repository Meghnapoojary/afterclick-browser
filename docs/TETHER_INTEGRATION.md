# AFTERCLICK + TETHER

AFTERCLICK remains the product and browser. TETHER is its integrated security and authorization layer. The browser shell, multi-tab navigation, search, guided appointment demonstration, checkout confirmation, independent ledger verification, recovery workflow, evidence receipt and existing interface remain in place.

## Product modules

- **Browser:** Electron + Chromium WebContentsView, multi-tab browsing, address/search bar and navigation.
- **AFTERCLICK AI page assistant:** Gemini or OpenAI-compatible read-only questions about the current page.
- **AFTERCLICK AI task agent:** bounded multi-step research using the current tab, web search and public HTTP(S) navigation. Each proposed search/navigation is checked by the main-process TETHER policy engine. The agent can finish with a grounded answer or pause for manual review.
- **PAGE X-RAY:** automatic scan on page load plus manual scan. It inspects visible text, hidden DOM text, ARIA labels, titles and image alt text. Heuristic findings are signals, not proof.
- **Capability Firewall:** task-scoped allowlist for the agent's public search and navigation tools. Page content cannot grant new capabilities. Local/private network destinations and non-HTTP(S) navigation are blocked for agent actions.
- **DATA-FLOW GUARD:** classifies private account pages, sensitive form controls and exposed credentials before page context is sent to the external LLM; blocks sensitive context egress by default. It also requires an exact URL match for any future sensitive external transfer. The current agent has no file, credential, upload, cross-tab, form-submit, purchase or messaging tools.
- **Attack Arena:** six local inert attack websites are loaded in a separate hidden, sandboxed browser view. PAGE X-RAY scans their actual DOM; the capability and data-flow policy decisions are evaluated against a simulated attempted upload. No external upload is made.

## Configure the LLM

Copy .env.example to .env in the repository root. Keep API keys private and never commit .env.

Gemini:

    AFTERCLICK_LLM_PROVIDER=gemini
    AFTERCLICK_LLM_API_KEY=your_key
    AFTERCLICK_LLM_MODEL=gemini-2.5-flash

OpenAI-compatible:

    AFTERCLICK_LLM_PROVIDER=openai-compatible
    AFTERCLICK_LLM_API_KEY=your_key
    AFTERCLICK_LLM_BASE_URL=https://api.openai.com/v1
    AFTERCLICK_LLM_MODEL=gpt-4o-mini

Restart AFTERCLICK after changing .env. Without an API key, browsing, PAGE X-RAY and local Attack Arena remain available; AI planning and page Q&A are disabled.

## Run and verify

    npm ci
    npm run check
    npm run test:security
    npm run build
    npm run dev

Windows packaging:

    npm run dist:win

## Security boundaries

The agent currently supports only public web search and public-page navigation. It does not click arbitrary controls, fill forms, submit forms, upload files, download files, make purchases, send messages, access other tabs, inspect local files, or read browser secrets. If the requested task requires a consequential action, the agent pauses and asks the user to complete it manually. Do not represent this as an automated approval-and-execution flow.

The Capability Firewall is enforced before every action the current agent can execute. Navigation targets must be visible page links or URLs explicitly supplied in the user's request. Before page text or the task prompt is sent to Gemini/OpenAI, the DATA-FLOW GUARD classifies the page URL, form control types and content for private or secret information; sensitive context is blocked from external LLM transmission. The DATA-FLOW GUARD is a policy engine and regression-tested control; it is not yet a universal network-level data-loss prevention system for arbitrary websites or manual user actions. The browser's existing demo checkout remains a controlled local demonstration and is not real payment processing.

PAGE X-RAY uses transparent heuristic patterns and may miss attacks or flag benign text. Scanning does not stop website JavaScript or prove a site is safe. The LLM can still be influenced by adversarial content; the architecture limits the actions it can cause rather than relying on model obedience.

Attack Arena uses real DOM snapshots from six local inert fixtures and verifies policy decisions. It is a regression harness, not an independent penetration test, universal prompt-injection defence, or security certification. The results must not be presented as proof of perfect protection.

Before production deployment, add a full audit of all privileged browser IPC, permission revocation and persistence, stronger network/data provenance enforcement at actual data sources and sinks, signed releases, dependency review, privacy disclosures and independent security testing.
