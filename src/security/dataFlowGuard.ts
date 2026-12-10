import type { DataFlowDecision, DataFlowRequest } from "./types";

/** Blocks sensitive data egress by default; approval is scoped to the exact destination. */
export function evaluateDataFlow(request: DataFlowRequest): DataFlowDecision {
  const sensitive = request.classifications.some((value) => value === "personal" || value === "secret");
  if (request.sink === "same-origin") {
    return { decision: "allow", reasonCode: "SAME_ORIGIN_FLOW", reason: "Data remains within the current origin boundary." };
  }
  if (!sensitive) {
    return { decision: "allow", reasonCode: "NON_SENSITIVE_FLOW", reason: "No personal or secret data classification was detected." };
  }
  if (!request.userApprovedExactDestination) {
    return { decision: "block", reasonCode: "SENSITIVE_DATA_EGRESS_BLOCKED", reason: "Personal or secret data cannot leave the task boundary without explicit approval for this destination." };
  }
  return { decision: "require-approval", reasonCode: "CONFIRM_EXACT_DATA_DESTINATION", reason: "Confirm the exact data and destination before this transfer is executed." };
}
