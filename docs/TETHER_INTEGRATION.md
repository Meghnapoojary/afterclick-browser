# AFTERCLICK + TETHER

AFTERCLICK remains the product and browser. TETHER is its integrated security layer; it does not replace the existing browser, search, task workflow, outcome verification, receipt, or mascot-led interface.

## Integrated modules

- **AFTERCLICK browser shell:** Electron + Chromium \`WebContentsView\`, tabs, omnibox, browsing, search and current guided appointment demonstration.
- **AFTERCLICK AI:** optional Gemini or OpenAI-compatible model integration for questions grounded in the active page.
- **PAGE X-RAY:** automatically scans loaded pages and can be manually re-run. It inspects visible text, hidden DOM text, ARIA labels, titles and alt text. Its heuristic results are signals, not proof.
- **Capability Firewall:** deterministic task/capability checks in \`electron/security.cjs\`. Page content cannot grant capabilities. The local Attack Arena exercises this policy function.
- **DATA-FLOW GUARD:** blocks sensitive data egress by default in the security policy module. The Attack Arena verifies the decision.
- **Attack Arena:** six isolated, local fixtures; no external malicious websites or real user data are used.

## AI provider setup

Copy \`.env.example\` to \`.env\` in the repository root. Add a provider key locally; never commit \`.env\`.

Gemini:

\`\`\`env
AFTERCLICK_LLM_PROVIDER=gemini
AFTERCLICK_LLM_API_KEY=your_key
AFTERCLICK_LLM_MODEL=gemini-2.5-flash
\`\`\`

OpenAI-compatible:

\`\`\`env
AFTERCLICK_LLM_PROVIDER=openai-compatible
AFTERCLICK_LLM_API_KEY=your_key
AFTERCLICK_LLM_BASE_URL=https://api.openai.com/v1
AFTERCLICK_LLM_MODEL=gpt-4o-mini
\`\`\`

Restart AFTERCLICK after changing \`.env\`. If no key is configured, page Q&A explains how to configure it; browsing, PAGE X-RAY and local Attack Arena do not require an LLM key.

## Run checks

\`\`\`bash
npm ci
npm run check
npm run test:security
npm run build
npm run dev
\`\`\`

## Security boundaries and limitations

The current AI integration is **read-only page Q&A**. The model receives a bounded text snapshot and a warning that webpage content is untrusted. It has no browser tools, filesystem tools, tab enumeration tools, upload tools, or privileged action interface. It cannot execute actions from its response.

The existing appointment flow remains a controlled local demo and is unchanged.

The initial Capability Firewall and DATA-FLOW GUARD are deterministic policy modules exercised by the local Attack Arena. They are not yet wired around every browser-native website form, network request, download, or all existing workflow operations. Do not claim complete outbound data-loss prevention or universal prompt-injection immunity. Before production, every future agent tool and privileged action must be routed through the trusted main-process policy gate; user permissions must be created from trusted UI approval, never from model or webpage output. Sensitive egress must be mediated at the actual data source and sink.

PAGE X-RAY uses transparent heuristic rules and can miss attacks or flag benign content. An automatic scan does not itself stop page JavaScript or make a site safe.

The Attack Arena's six scenarios are deterministic local regression fixtures, not an independent penetration test or security certification. Publish measured results only after running the tests and validating the browser integration.
