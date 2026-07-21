import { createReceipt } from "@receiptprotocol/sdk";

const accessToken = process.env.RECEIPT_ACCESS_TOKEN;
if (!accessToken) throw new Error("Set RECEIPT_ACCESS_TOKEN in your environment");

const receipt = createReceipt({ accessToken });
const outcome = await receipt.get({
  task: "Research Receipt Protocol universal agent commerce",
  input: { query: "Receipt Protocol universal agent commerce" },
  maxSpend: 0.1,
  idempotencyKey: crypto.randomUUID(),
});

console.log(JSON.stringify(outcome, null, 2));
