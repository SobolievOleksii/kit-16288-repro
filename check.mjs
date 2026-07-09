// Boots the built app with MY_BASE_URL set and asserts that the module-scope
// capture matches the live env value. Exits 1 (repro confirmed) when the
// api-client module was evaluated before set_private_env and captured undefined.
import { spawn } from "node:child_process";
import { readFileSync } from "node:fs";

const PORT = 3000;
const EXPECTED = "https://api.example";

// Show what the compiled instrumentation entry actually imports first.
const compiled = readFileSync("build/instrumentation.server.js", "utf8");
const imports = [...compiled.matchAll(/import\((.*?)\)/g)].map((m) => m[1]);
console.log("compiled instrumentation.server.js dynamic imports:", imports);

const server = spawn(process.execPath, ["build/index.js"], {
  env: {
    ...process.env,
    MY_BASE_URL: EXPECTED,
    PORT: String(PORT),
    HOST: "127.0.0.1",
  },
  stdio: "inherit",
});

try {
  let response;
  for (let attempt = 0; attempt < 40; attempt++) {
    await new Promise((r) => setTimeout(r, 250));
    try {
      response = await fetch(`http://127.0.0.1:${PORT}/env`);
      break;
    } catch {
      /* server not up yet */
    }
  }
  if (!response) throw new Error("server never came up");
  const { captured, live } = await response.json();
  console.log({ captured, live });
  if (captured !== live) {
    console.error(
      `REPRODUCED: module-scope $env/dynamic/private read captured ${JSON.stringify(captured)} ` +
        `while the live value is ${JSON.stringify(live)} — the api-client module was evaluated ` +
        "before Server.init() set the private env.",
    );
    process.exitCode = 1;
  } else {
    console.log(
      "not reproduced on this platform/bundler layout: captured === live",
    );
  }
} finally {
  server.kill();
}
