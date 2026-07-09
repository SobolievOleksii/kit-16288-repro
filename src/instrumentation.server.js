// Loaded by adapter-node BEFORE any application code and before Server.init()
// (kit.experimental.instrumentation.server). The ONLY thing it does is dynamically
// import a package that application code (hooks.server.js) also imports — the
// minimal shape of every OpenTelemetry setup.
//
// If the bundler colocates '@opentelemetry/api' into a chunk that also contains
// application modules, this import evaluates those modules before
// `set_private_env()` — and their module-scope `$env/dynamic/private` reads
// capture `undefined`.
console.log("[instrumentation] start");
const api = await import("@opentelemetry/api");
console.log("[instrumentation] imported @opentelemetry/api:", typeof api.trace);
