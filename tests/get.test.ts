import { expect, test } from "bun:test";
import { Receipt, ReceiptError } from "../src/index";

test("receipt.get sends the stable Alpha contract", async () => {
  let request: Request | null = null;
  const receipt = new Receipt({
    accessToken: async () => "memory-only-token",
    fetch: async (input, init) => {
      request = new Request(input, init);
      return Response.json({
        status: "completed",
        result: { results: [] },
        seller: null,
        provider: null,
        assurance: "Delivered",
        quotedMaximum: null,
        finalCharge: null,
        validation: { ran: false, status: "not_run", runId: null },
        transactionId: "transaction-1",
        receiptUrl: null,
        signedReceiptUrl: null,
        verifyUrl: null,
      });
    },
  });
  const result = await receipt.get({
    task: "search",
    input: { query: "Receipt" },
    maxSpend: 0.1,
    idempotencyKey: "sdk-get-test-1",
  });

  expect(result.status).toBe("completed");
  expect(request!.url).toBe("https://receiptprotocol.com/v1/get");
  expect(request!.headers.get("authorization")).toBe("Bearer memory-only-token");
  expect(await request!.json()).toMatchObject({
    task: "search",
    maxSpend: 0.1,
    idempotencyKey: "sdk-get-test-1",
  });
});

test("receipt.get throws a typed ReceiptError", async () => {
  const receipt = new Receipt({
    accessToken: "token",
    fetch: async () =>
      Response.json({ code: "idempotency_conflict", error: "Key already used" }, { status: 409 }),
  });
  try {
    await receipt.get({ task: "search", input: {}, idempotencyKey: "sdk-get-test-1" });
    throw new Error("expected get to fail");
  } catch (error) {
    expect(error).toBeInstanceOf(ReceiptError);
    expect(error).toMatchObject({ code: "idempotency_conflict", status: 409 });
  }
});
