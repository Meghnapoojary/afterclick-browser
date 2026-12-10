# TETHER security core — initial implementation

TETHER is being developed as a security layer on top of the existing Electron/Chromium browser shell. The initial implementation is deterministic and provider-independent.

## Trust boundaries

1. User task and explicit permissions are trusted inputs.
2. Website content, hidden DOM, accessibility labels, model output and tool output are untrusted.
3. The model may propose actions but cannot execute privileged browser operations directly.
4. A deterministic policy check runs immediately before each privileged operation.
5. Sensitive data is labelled at collection time and checked again at the egress boundary.

## Initial modules

- PAGE X-RAY scans normalized page snapshots, including hidden fragments, visible text, ARIA labels, titles and image alt text. Findings are evidence signals, not proof of compromise.
- Capability Firewall checks task scope, capability grants, page-origin influence, upload host allowlists and explicit approval for consequential actions.
- DATA-FLOW GUARD blocks personal or secret data from leaving the task boundary unless the exact destination has been explicitly approved. A second confirmation is still required.

## Critical enforcement rule

Never let the LLM or webpage mutate the user permission set. Permissions must be constructed from user-approved task configuration in trusted application code. A page scan finding alone must not terminate the user's task; it should quarantine the suspicious instruction and continue with the original user goal where safe.

## Current limitations

This is a first security-core slice, not a complete browser integration or a claim of prompt-injection immunity. The initial scanner uses transparent heuristic rules and will have false positives and false negatives. The next step is wiring page snapshot collection and policy checks into the Electron main-process action executor, then adding isolated adversarial fixtures and automated tests.
