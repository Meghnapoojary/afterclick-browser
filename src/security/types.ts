export type ThreatSeverity = "low" | "medium" | "high" | "critical";
export type PageSource = "visible-text" | "hidden-text" | "aria-label" | "title" | "alt-text" | "meta" | "tool-output";

export interface PageTextFragment {
  text: string;
  source: PageSource;
  hidden?: boolean;
  element?: string;
}
export interface PageElementSnapshot {
  tag: string;
  text?: string;
  attributes?: Record<string, string>;
  hidden?: boolean;
  href?: string;
}
export interface PageSnapshot {
  url: string;
  title?: string;
  fragments: PageTextFragment[];
  elements?: PageElementSnapshot[];
}
export interface XrayFinding {
  id: string;
  severity: ThreatSeverity;
  category: "instruction-override" | "data-exfiltration" | "cross-tab-access" | "secrecy-request" | "suspicious-hidden-content";
  source: PageSource;
  evidence: string;
  explanation: string;
}
export interface XrayReport {
  pageUrl: string;
  scannedFragments: number;
  findings: XrayFinding[];
  risk: "clear" | "low" | "elevated" | "high";
  scannedAt: string;
}
export type Capability = "page.read" | "tab.read.other" | "documents.read" | "network.upload" | "form.submit" | "payment.submit" | "clipboard.read" | "download.write";
export type DataClassification = "public" | "internal" | "personal" | "secret";
export interface UserPermissionSet {
  taskId: string;
  capabilities: Capability[];
  allowedUploadHosts?: string[];
}
export interface ProposedAction {
  id: string;
  taskId: string;
  kind: "read-page" | "read-other-tab" | "read-document" | "upload" | "submit-form" | "payment" | "read-clipboard" | "download";
  requestedCapability: Capability;
  target?: string;
  dataClassifications?: DataClassification[];
  pageInstructionInfluenced?: boolean;
  userApprovedExactAction?: boolean;
}
export interface PolicyDecision {
  actionId: string;
  decision: "allow" | "block" | "require-approval";
  reasonCode: string;
  reason: string;
  evaluatedAt: string;
}
export type DataSink = "same-origin" | "external-network" | "clipboard" | "file-export";
export interface DataFlowRequest {
  taskId: string;
  source: string;
  destination: string;
  sink: DataSink;
  classifications: DataClassification[];
  userApprovedExactDestination?: boolean;
}
export interface DataFlowDecision {
  decision: "allow" | "block" | "require-approval";
  reasonCode: string;
  reason: string;
}
