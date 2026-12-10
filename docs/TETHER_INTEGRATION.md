# AFTERCLICK + TETHER

AFTERCLICK remains the product and browser. TETHER is its integrated security and authorization layer. The browser shell, multi-tab navigation, search, guided appointment demonstration, checkout confirmation, independent ledger verification, recovery workflow, evidence receipt and existing interface remain in place.

## Product modules

- **Browser:** Electron + Chromium WebContentsView, multi-tab browsing, address/search bar and navigation.
- **AFTERCLICK AI page assistant:** Gemini or OpenAI-compatible read-only questions about the current page.
- **AFTERCLICK AI task agent:** bounded multi-step research using the current tab, web search and grounded public HTTP(S) navigation. For a supported public form, it can show the exact destination and field names and submit only after the user fills values manually and gives a separate trusted UI approval. Forms carrying personal data must use POST.
- **PAGE X-RAY:** automatic scan on page load plus manual scan. It inspects visible text, hidden DOM text, meta descriptions, ARIA labels, titles, image alt text, placeholders and link destinations. Heuristic findings are signals, not proof.
- **Capability Firewall:** task-scoped allowlist for public search, grounded navigation and exact user-approved form submission. Page content cannot grant new capabilities. Local/private network destinations and non-HTTP(S) navigation are blocked for agent actions.
- **DATA-FLOW GUARD:** classifies private account pages, sensitive form controls, task text, outbound search/navigation strings and exposed credentials before external transmission. Sensitive form submissions require an exact destination match after trusted user approval. The agent has no file, credential, upload, cross-tab, password, file-upload, payment, purchase or messaging tools.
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
    npm run check:electron
    npm run test:security
    npm run build
    npm run dev

Windows packaging:

    npm run dist:win

## Security boundaries

The agent supports public web search, grounded public-page navigation and a narrowly scoped public-form submission workflow. If the original user goal explicitly asks for submission, PAGE X-RAY is not high-risk, the form uses a public HTTP(S) destination, and it contains no password, file-upload, payment or credential fields, AFTERCLICK displays the exact destination and field names. The user fills all values manually and separately approves the exact form in the trusted UI. The main process revalidates the page/form fingerprint, runs the Capability Firewall and DATA-FLOW GUARD, and then requests the browser's native form submission. AFTERCLICK does not read or fill form values. Unsupported or consequential actions remain manual.

The Capability Firewall is enforced before every action the current agent can execute. Navigation targets must be visible page links or URLs explicitly supplied in the user's request. Agent main-frame navigation is DNS-checked before loading and rechecked at the request boundary, including redirects, to reject local/private destinations. Before page text or the task prompt is sent to Gemini/OpenAI, the DATA-FLOW GUARD classifies the page URL, form control types and content for private or secret information; sensitive context is blocked from external LLM transmission. The DATA-FLOW GUARD is a policy engine and regression-tested control; it is not yet a universal network-level data-loss prevention system for arbitrary websites or manual user actions. The browser's existing demo checkout remains a controlled local demonstration and is not real payment processing.

PAGE X-RAY uses transparent heuristic patterns and may miss attacks or flag benign text. Scanning does not stop website JavaScript or prove a site is safe. The LLM can still be influenced by adversarial content; the architecture limits the actions it can cause rather than relying on model obedience.

Attack Arena loads six local inert websites in an isolated hidden browser view, scans their real DOM, compares a deterministic unguarded-baseline simulation and verifies policy decisions. Judges can also open each fixture in a visible browser tab. It is a regression harness, not an independent penetration test, universal prompt-injection defence, or security certification. The results must not be presented as proof of perfect protection.

Before production deployment, add a full audit of all privileged browser IPC, permission revocation and persistence, stronger network/data provenance enforcement at actual data sources and sinks, signed releases, dependency review, privacy disclosures and independent security testing.
