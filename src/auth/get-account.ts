import dotenv from "dotenv";
import { isHex } from "viem";
import { privateKeyToAccount } from "viem/accounts";

dotenv.config();

const privateKey = process.env.AUTH_PRIVATE_KEY;

if (!privateKey) {
  throw new Error("AUTH_PRIVATE_KEY is not set");
}

if (!isHex(privateKey)) {
  throw new Error("AUTH_PRIVATE_KEY is not a valid hex string");
}

let account: ReturnType<typeof privateKeyToAccount>;
try {
  account = privateKeyToAccount(privateKey);
} catch (err) {
  const error = err instanceof Error ? err : new Error(String(err));
  throw new Error(`Failed to create account: ${error.message}`);
}

if (!account) {
  throw new Error("Failed to create account: returned null");
}

export { account };