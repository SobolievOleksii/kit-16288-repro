// Imports the SAME package as instrumentation.server.js — this shared edge is what
// lets the bundler place '@opentelemetry/api' inside an application chunk.
import { trace } from "@opentelemetry/api";
import { CAPTURED_AT_MODULE_SCOPE } from "$lib/server/api-client.js";

console.log("[hooks] module evaluated; captured =", CAPTURED_AT_MODULE_SCOPE);

/** @type {import('@sveltejs/kit').Handle} */
export const handle = ({ event, resolve }) => {
  // Keep both imports alive so they cannot be tree-shaken.
  trace.getActiveSpan();
  event.locals.captured = CAPTURED_AT_MODULE_SCOPE;
  return resolve(event);
};
