# @receiptprotocol/sdk

TypeScript client for **Get with Receipt**. Software asks for an outcome;
Receipt handles the provider through its existing commerce engine.

```ts
import { createReceipt } from "@receiptprotocol/sdk";

const receipt = createReceipt({ accessToken: process.env.RECEIPT_ACCESS_TOKEN! });
const outcome = await receipt.get({
  task: "Receipt Protocol universal agent commerce",
  input: { query: "Receipt Protocol universal agent commerce" },
  maxSpend: 0.1,
  validateAs: "delivered",
  projectId: "accelerator-demo",
  idempotencyKey: "accelerator-demo-search-1",
});
```

`maxSpend` is decimal USD in Alpha. Domain outcomes are returned as a typed
status union. HTTP, authentication, malformed-response, and idempotency errors
throw `ReceiptError` with stable `code` and `status` fields.

## Development

Run `bun install --frozen-lockfile` and `bun run check` to type-check, test, and
build the package. The [`examples`](./examples) directory contains a minimal
runtime example; credentials are read only from the caller's environment.
