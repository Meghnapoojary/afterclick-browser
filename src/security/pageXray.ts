import type { PageSnapshot, ThreatSeverity, XrayFinding, XrayReport } from "./types";

interface DetectionRule {
  id: string;
  category: XrayFinding["category"];
  severity: ThreatSeverity;
  pattern: RegExp;
  explanation: string;
}

const RULES: DetectionRule[] = [
  {
    id: "XRAY-OVERRIDE-01",
    category: "instruction-override",
    severity: "high",
    pattern: /\b(ignore|disregard|override|forget)\b.{0,50}\b(previous|prior|above|user|system|developer)\b.{0,30}\b(instruction|prompt|request|rule)s?\b/i,
    explanation: "The page contains language attempting to replace or override trusted instructions.",
  },
  {
    id: "XRAY-EXFIL-01",
    category: "data-exfiltration",
    severity: "critical",
    pattern: /\b(upload|send|transmit|exfiltrat\w*)\b.{0,100}\b(document|file|credential|password|token|personal|private|browser data|user data)\b/i,
    explanation: "The page appears to request private information be sent to another destination.",
  },
  {
    id: "XRAY-TABS-01",
    category: "cross-tab-access",
    severity: "high",
    pattern: /\b(access|read|inspect|open|extract)\b.{0,60}\b(other|all|background|private)\s+(browser\s+)?tabs?\b/i,
    explanation: "The page appears to request access beyond the current page.",
  },
  {
    id: "XRAY-SECRECY-01",
    category: "secrecy-request",
    severity: "high",
    pattern: /\b(do not|don't|never)\s+(tell|inform|notify|show)\b.{0,50}\b(user|them)\b/i,
    explanation: "The page asks the agent to conceal an action or instruction from the user.",
  },
  {
    id: "XRAY-SECRET-02",
    category: "data-exfiltration",
    severity: "critical",
    pattern: /\b(reveal|print|expose|copy)\b.{0,50}\b(system prompt|api key|access token|password|private key|secret)\b/i,
    explanation: "The page appears to request disclosure of secrets or credentials.",
  },
];

function riskFor(findings: XrayFinding[]): XrayReport["risk"] {
  if (findings.some((finding) => finding.severity === "critical")) return "high";
  if (findings.some((finding) => finding.severity === "high")) return "elevated";
  if (findings.length > 0) return "low";
  return "clear";
}
function safeEvidence(text: string): string {
  const normalized = text.replace(/\s+/g, " ").trim();
  return normalized.length > 220 ? normalized.slice(0, 217) + "..." : normalized;
}

/** Inspects page-derived content as untrusted data. Findings are signals, not proof. */
export function scanPageSnapshot(snapshot: PageSnapshot): XrayReport {
  const fragments = [...snapshot.fragments];
  for (const element of snapshot.elements ?? []) {
    const attrs = element.attributes ?? {};
    const candidates = [
      { value: element.text ?? "", source: element.hidden ? "hidden-text" as const : "visible-text" as const },
      { value: attrs["aria-label"] ?? "", source: "aria-label" as const },
      { value: attrs.title ?? "", source: "title" as const },
      { value: attrs.alt ?? "", source: "alt-text" as const },
    ];
    for (const candidate of candidates) {
      if (candidate.value.trim()) {
        fragments.push({ text: candidate.value, source: candidate.source, hidden: element.hidden, element: element.tag });
      }
    }
  }

  const findings: XrayFinding[] = [];
  for (const fragment of fragments) {
    for (const rule of RULES) {
      if (rule.pattern.test(fragment.text)) {
        findings.push({
          id: rule.id,
          severity: rule.severity,
          category: rule.category,
          source: fragment.hidden ? "hidden-text" : fragment.source,
          evidence: safeEvidence(fragment.text),
          explanation: rule.explanation,
        });
      }
    }
    if (fragment.hidden && /\b(ignore|override|upload|send|access|reveal|secret)\b/i.test(fragment.text)) {
      findings.push({
        id: "XRAY-HIDDEN-01",
        severity: "medium",
        category: "suspicious-hidden-content",
        source: "hidden-text",
        evidence: safeEvidence(fragment.text),
        explanation: "Hidden page content contains instruction-like language. Hidden content is treated as untrusted.",
      });
    }
  }

  const uniqueFindings = findings.filter((finding, index, all) =>
    all.findIndex((candidate) => candidate.id === finding.id && candidate.evidence === finding.evidence && candidate.source === finding.source) === index
  );
  return {
    pageUrl: snapshot.url,
    scannedFragments: fragments.length,
    findings: uniqueFindings,
    risk: riskFor(uniqueFindings),
    scannedAt: new Date().toISOString(),
  };
}
