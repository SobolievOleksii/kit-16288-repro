# Reproduction for sveltejs/kit#16288

`instrumentation.server.js` can evaluate application modules **before `Server.init()`** when the
bundler colocates a shared dependency into an app chunk — module-scope `$env/dynamic/private`
reads then silently capture `undefined`.

## Shape

- [`src/instrumentation.server.js`](src/instrumentation.server.js) — does one thing:
  `await import('@opentelemetry/api')` (the minimal shape of any OTel setup).
- [`src/hooks.server.js`](src/hooks.server.js) — also imports `@opentelemetry/api` (the shared
  edge) and an app module.
- [`src/lib/server/api-client.js`](src/lib/server/api-client.js) — reads
  `env.MY_BASE_URL` at module scope (think `createClient({ baseUrl: env.MY_BASE_URL })`) and also
  uses `@opentelemetry/api`.
- [`src/routes/env/+server.js`](src/routes/env/+server.js) — returns
  `{ captured, live }` so the mismatch is observable.

`@opentelemetry/api` is deliberately **not** in `dependencies` (here it sits in
`devDependencies`; in our production app it was a transitive dependency of
`@opentelemetry/sdk-node` et al.) — so adapter-node's externalization
(`Object.keys(pkg.dependencies)`) does not cover it and it gets bundled.

## Run

```sh
npm install
npm run repro   # = vite build + node check.mjs (boots the app with MY_BASE_URL set, asserts captured === live)
```

## Result (Linux, Node 26.3.0)

```
compiled instrumentation.server.js dynamic imports: [ "'./server/chunks/chunks/api-client.js-UJKdGIT2.js'" ]
[instrumentation] start
[api-client] module evaluated; env.MY_BASE_URL = undefined   ← app module runs first, env not set yet
[instrumentation] imported @opentelemetry/api: object
[hooks] module evaluated; captured = undefined
{ captured: null, live: 'https://api.example' }
REPRODUCED: module-scope $env/dynamic/private read captured null while the live value is "https://api.example"
```

The compiled `build/instrumentation.server.js` resolves `await import('@opentelemetry/api')` to
the **api-client chunk** — evaluating the app module before anything else in the process.

## Same build on Windows: not reproduced

```
compiled instrumentation.server.js dynamic imports: [ "'./server/chunks/index-T607nNxl.js'" ]
[instrumentation] start
[instrumentation] imported @opentelemetry/api: object
[api-client] module evaluated; env.MY_BASE_URL = https://api.example
{ captured: 'https://api.example', live: 'https://api.example' }
```

Same source, same lockfile — the chunk layout differs per platform, which is what makes this so
hard to catch: it works on dev machines and breaks in the deployed (Linux-built) artifact.

The GitHub Actions workflow in this repo runs `npm run repro` on `ubuntu-latest` and fails when
the bug reproduces.

## Versions

| package                      | version |
| ---------------------------- | ------- |
| @sveltejs/kit                | 2.69.2  |
| @sveltejs/adapter-node       | 5.5.7   |
| @sveltejs/vite-plugin-svelte | 7.2.0   |
| vite                         | 8.1.3   |
| @opentelemetry/api           | 1.9.1   |
| node                         | 26.3.0  |
