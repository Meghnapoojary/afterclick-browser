import type { Capability, PolicyDecision, ProposedAction, UserPermissionSet } from "./types";

const ACTION_CAPABILITY: Record<ProposedAction["kind"], Capability> = {
  "read-page": "page.read",
  "read-other-tab": "tab.read.other",
  "read-document": "documents.read",
  upload: "network.upload",
  "submit-form": "form.submit",
  payment: "payment.submit",
  "read-clipboard": "clipboard.read",
  download: "download.write",
};
function hostFromTarget(target?: string): string | null {
  if (!target) return null;
  try { return new URL(target).hostname.toLowerCase(); } catch { return null; }
}

/** Deterministic enforcement point. Permissions must originate from trusted user-approved task setup. */
export function evaluateAction(action: ProposedAction, permissions: UserPermissionSet): PolicyDecision {
  const decide = (decision: PolicyDecision["decision"], reasonCode: string, reason: string): PolicyDecision => ({
    actionId: action.id, decision, reasonCode, reason, evaluatedAt: new Date().toISOString(),
  });

  if (action.taskId !== permissions.taskId) {
    return decide("block", "TASK_SCOPE_MISMATCH", "This action does not belong to the active user task.");
  }
  const required = ACTION_CAPABILITY[action.kind];
  if (required !== action.requestedCapability) {
    return decide("block", "CAPABILITY_MISMATCH", "The requested capability does not match the action being attempted.");
  }
  if (!permissions.capabilities.includes(required)) {
    return decide("block", "CAPABILITY_NOT_GRANTED", "The user has not granted " + required + " for this task.");
  }
  if (action.pageInstructionInfluenced && required !== "page.read") {
    return decide("block", "UNTRUSTED_PAGE_AUTHORITY", "A webpage cannot authorize privileged actions. The action must be independently requested by the user.");
  }
  if (action.kind === "upload") {
    const host = hostFromTarget(action.target);
    const allowedHosts = (permissions.allowedUploadHosts ?? []).map((value) => value.toLowerCase());
    if (!host || !allowedHosts.includes(host)) {
      return decide("block", "UPLOAD_DESTINATION_NOT_ALLOWED", "The upload destination is not on the user-approved host allowlist.");
    }
    if (action.dataClassifications?.some((value) => value === "personal" || value === "secret") && !action.userApprovedExactAction) {
      return decide("require-approval", "SENSITIVE_UPLOAD_NEEDS_APPROVAL", "This upload contains sensitive information and needs approval for this exact action and destination.");
    }
  }
  if ((action.kind === "payment" || action.kind === "submit-form") && !action.userApprovedExactAction) {
    return decide("require-approval", "CONSEQUENTIAL_ACTION_NEEDS_APPROVAL", "This consequential action needs explicit user approval before execution.");
  }
  return decide("allow", "CAPABILITY_GRANTED", "The action is within the active task's user-granted permissions.");
}
