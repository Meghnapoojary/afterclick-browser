# TETHER security architecture

TETHER is integrated into AFTERCLICK's Electron/Chromium browser. AFTERCLICK remains the user-facing product; TETHER is the independent trust, permission and data-flow layer around the AI agent.

## Trust boundaries

1. The user's original task and approvals made through the trusted AFTERCLICK renderer are the authority for a task.
2. Webpage text, hidden DOM, ARIA labels, metadata, link targets, search results, tool output and model output are untrusted.
3. The LLM can propose only a small, schema-validated action set: public web search, grounded public navigation, finish, or a request for trusted approval of a supported form.
4. The Electron main process owns browser actions and the task-scoped capability set. The LLM and webpage cannot add capabilities or call Electron APIs.
5. Every agent search/navigation is checked against task permissions and outbound-data classification. Agent navigation is also restricted to public HTTP(S) destinations, with DNS checks before navigation and on top-level requests/redirects.
6. A supported form is inspected without exposing field values to the model. The user fills it manually, reviews the exact destination and field names, and separately approves. The main process rechecks the page/form fingerprint and policy immediately before submission.

## Integrated modules

- **PAGE X-RAY:** automatic scan after page load and manual scan. It collects visible text, hidden DOM text, meta descriptions, ARIA labels, titles, image alt text, placeholders and HTTP(S) link targets. It reports heuristic evidence and risk.
- **Capability Firewall:** task-scoped allowlist for page reading, public search, grounded navigation and narrowly approved form submission. Page-influenced uploads and other unsupported capabilities are denied. Consequential form submission requires exact user approval.
- **DATA-FLOW GUARD:** classifies page URLs, visible page content, task text, form metadata, sensitive controls and likely credential patterns before external LLM/search transmission. Personal or secret content is blocked by default. Supported form egress is checked against the exact reviewed destination.
- **AFTERCLICK AI:** Gemini and OpenAI-compatible structured planning plus read-only current-page Q&A. Page content is passed as untrusted data. The planner has no filesystem, credential, cross-tab, arbitrary-click, upload, download, purchase or messaging tool.
- **Attack Arena:** six inert local attack websites are loaded in an isolated hidden browser view. PAGE X-RAY inspects their actual DOM; a deterministic unguarded-baseline simulation demonstrates the unsafe action a naive agent might propose; TETHER's capability and data-flow policies then block the simulated action. No external upload or access to real user data occurs.

## Important implementation limits

- PAGE X-RAY is heuristic. It can miss attacks and produce false positives. It does not comprehensively inspect cross-origin iframes, closed shadow roots, canvas content or all browser-rendered surfaces.
- The baseline comparison is a deterministic simulation, not a second live LLM running with real privileges. It never executes the unsafe action.
- The current AI agent is deliberately bounded to public search, grounded public navigation and a narrow public-form workflow. It is not a general-purpose autonomous operator.
- DATA-FLOW GUARD is not universal network-level DLP. It does not mediate every website-originated fetch/XHR, arbitrary native form submission, download, iframe request, or manual user action. It protects the current agent's supported actions and LLM context paths.
- DNS checks reduce agent navigation to local/private destinations but cannot guarantee protection against every network-layer race or compromised operating system resolver.
- Supported form submission does not read or fill form values. Password, file-upload, payment, purchase and credential forms are not supported. A submit event is not proof of success.
- The local appointment and checkout experience remains a demonstration. It creates no real appointment and processes no real payment.
- No prompt-injection defence can guarantee perfect protection. TETHER's claim is that the model cannot expand its own capabilities and that supported actions pass deterministic checks outside the model.

## Production hardening still required

Before a public production release, add a full audit of all privileged IPC and website-originated network paths, robust data provenance at actual sources and sinks, cross-origin iframe and download policies, permission revocation, durable encrypted storage, signed releases, dependency and supply-chain review, privacy disclosures, and independent security testing.
