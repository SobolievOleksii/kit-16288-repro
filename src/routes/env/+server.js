import { json } from "@sveltejs/kit";
import { env } from "$env/dynamic/private";
import { CAPTURED_AT_MODULE_SCOPE } from "$lib/server/api-client.js";

export function GET() {
  return json({
    // What the api-client module captured when it was evaluated.
    captured: CAPTURED_AT_MODULE_SCOPE ?? null,
    // What the env actually contains at request time.
    live: env.MY_BASE_URL ?? null,
  });
}
