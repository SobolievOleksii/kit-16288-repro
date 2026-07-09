import { env } from "$env/dynamic/private";
import { trace } from "@opentelemetry/api";

// Mirrors a typical API-client module: it uses the tracing API and configures a
// client at module scope from dynamic env (think
// `createClient({ baseUrl: env.MY_BASE_URL })`).
//
// This read is only correct if the module evaluates AFTER `Server.init()` has
// called `set_private_env()`. When instrumentation.server.js drags this chunk in
// early (via the shared '@opentelemetry/api' edge), it captures `undefined`.
console.log(
  "[api-client] module evaluated; env.MY_BASE_URL =",
  env.MY_BASE_URL,
);

export const CAPTURED_AT_MODULE_SCOPE = env.MY_BASE_URL;

export function traceSomething() {
  return trace.getActiveSpan();
}
