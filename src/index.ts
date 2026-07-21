export const RECEIPT_API_URL = "https://receiptprotocol.com";

export type GetOutcomeRequest = {
  task: string;
  input: Record<string, unknown>;
  /** Maximum authorized spend in decimal USD (for example, 0.10). */
  maxSpend?: number;
  deadline?: string;
  validateAs?: "delivered" | "validated";
  dataPolicy?: {
    dataResidency?: string;
    allowedRecipients?: string[];
  };
  projectId?: string;
  clientId?: string;
  workflowRunId?: string;
  externalReference?: string;
  idempotencyKey: string;
  dryRun?: boolean;
  approvalId?: string;
};

export type GetMoney = { amount: string; currency: string; amountMinor: number };

export type GetOutcomeResponse = {
  status:
    | "completed"
    | "requires_approval"
    | "no_eligible_provider"
    | "deadline_unreachable"
    | "policy_blocked"
    | "provider_failed"
    | "validation_failed";
  result: unknown;
  seller: { id: string; name: string; verificationLevel: string } | null;
  provider: { operation: string; capability: string } | null;
  assurance: "Delivered" | "Validated" | null;
  quotedMaximum: GetMoney | null;
  finalCharge: GetMoney | null;
  validation: {
    ran: boolean;
    status: "passed" | "failed" | "not_run" | "inconclusive";
    runId: string | null;
  };
  transactionId: string | null;
  receiptUrl: string | null;
  signedReceiptUrl: string | null;
  verifyUrl: string | null;
};

export class ReceiptError extends Error {
  readonly code: string;
  readonly status: number;
  readonly details?: unknown;

  constructor(code: string, message: string, status: number, details?: unknown) {
    super(message);
    this.name = "ReceiptError";
    this.code = code;
    this.status = status;
    this.details = details;
  }
}

export type ReceiptOptions = {
  accessToken: string | (() => string | Promise<string>);
  baseUrl?: string;
  fetch?: typeof globalThis.fetch;
};

function isObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

export class Receipt {
  private readonly accessToken: ReceiptOptions["accessToken"];
  private readonly baseUrl: string;
  private readonly fetcher: typeof globalThis.fetch;

  constructor(options: ReceiptOptions) {
    this.accessToken = options.accessToken;
    this.baseUrl = (options.baseUrl ?? RECEIPT_API_URL).replace(/\/$/, "");
    this.fetcher = options.fetch ?? globalThis.fetch;
  }

  async get(input: GetOutcomeRequest): Promise<GetOutcomeResponse> {
    const token =
      typeof this.accessToken === "function" ? await this.accessToken() : this.accessToken;
    let response: Response;
    try {
      response = await this.fetcher(`${this.baseUrl}/v1/get`, {
        method: "POST",
        headers: {
          accept: "application/json",
          authorization: `Bearer ${token}`,
          "content-type": "application/json",
        },
        body: JSON.stringify(input),
      });
    } catch {
      throw new ReceiptError("network_error", "Could not reach the Receipt API", 0);
    }
    let body: unknown;
    try {
      body = await response.json();
    } catch {
      throw new ReceiptError(
        "invalid_api_response",
        "Receipt returned a non-JSON response",
        response.status,
      );
    }
    if (!response.ok) {
      const error = isObject(body) ? body : {};
      throw new ReceiptError(
        typeof error.code === "string" ? error.code : "api_error",
        typeof error.error === "string" ? error.error : "Receipt API request failed",
        response.status,
        error.details,
      );
    }
    if (!isObject(body) || typeof body.status !== "string") {
      throw new ReceiptError(
        "invalid_get_response",
        "Receipt returned an invalid Get response",
        response.status,
      );
    }
    return body as GetOutcomeResponse;
  }
}

/** Friendly factory for `const receipt = createReceipt(...); receipt.get(...)`. */
export function createReceipt(options: ReceiptOptions): Receipt {
  return new Receipt(options);
}
