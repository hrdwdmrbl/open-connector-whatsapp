# WhatsApp History for OpenConnector

Read WhatsApp chat history and media using a local Baileys linked device.

This [OpenConnector custom provider](https://github.com/oomol-lab/open-connector/blob/v1.12.0/docs/headless.md#custom-providers) registers as `whatsapp_baileys_local`. It loads the executor on first use. The host keeps its built-in providers and action catalog.

## Install

Use Node.js 24.22.1 or later, npm and Git. In your Node application, install the provider directly from GitHub. The package builds during installation.

```sh
npm install @oomol-lab/open-connector@1.12.0 github:hrdwdmrbl/open-connector-whatsapp
```

In an existing host, import `whatsapp` and add it to the `customProviders` array passed to `createConnectorRuntime`. Register each service ID once. If you previously copied this provider into the host's source, start with a clean upstream host to avoid a duplicate ID.

## Check registration

Save this as [example.mjs](example.mjs) and run `node example.mjs` in your application directory. It lists the actions in process, without opening a port or reading personal records.

```js
import { createConnectorRuntime } from "@oomol-lab/open-connector";
import whatsapp from "open-connector-whatsapp";

const publicOrigin = "http://127.0.0.1:3000";
const host = await createConnectorRuntime({
  dataDir: process.env.OOMOL_CONNECT_DATA_DIR ?? "./data",
  publicOrigin,
  customProviders: [whatsapp],
});

try {
  const response = await host.fetch(new Request(publicOrigin + "/v1/actions?service=whatsapp_baileys_local"));
  if (!response.ok) throw new Error("Catalog request failed");
  const { data } = await response.json();
  console.log(data.map((action) => action.id));
} finally {
  await host.close();
}
```

## Set up WhatsApp History

This unofficial integration uses [Baileys](https://github.com/WhiskeySockets/Baileys). Keep the host stopped while pairing. In a private, interactive terminal in the host application directory, run `npx --no-install whatsapp-link`. Scan the QR code in WhatsApp under **Settings → Linked devices**. Wait for `authenticated` and stop the helper with Ctrl+C before starting the server. Never share the code or record the terminal.

The helper and host must use the same `OOMOL_CONNECT_DATA_DIR` (default `./data`). The `whatsapp-baileys` folder contains linked-device credentials, retained messages and cached media. Keep it private. Only use one process per session.

## Make a first request

After setup, replace the body of the example's `try` block with the following read. The response may contain private data. Inspect `result.data` only in a trusted environment.

```js
const response = await host.fetch(new Request(publicOrigin + "/v1/actions/whatsapp_baileys_local.get_status", {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify({ input: {} }),
}));
const result = await response.json();
console.log(response.status, result.success);
```

`get_status` starts or inspects the local session. Its response omits the pairing code. Use `list_chats` and `list_messages` to browse local history, `list_changes` to follow updates and `download_attachment` for media. `request_history` asks the phone for older messages. Completeness depends on what WhatsApp delivers. The provider exposes no chat sending, read receipt or logout action.

The [action definitions](src/actions.ts) describe the inputs and outputs. For a long-running server, follow the [Node host guide](https://github.com/oomol-lab/open-connector/blob/v1.12.0/docs/headless.md). Restrict both management and runtime access. The provider uses the host user's local permissions.

## Development

From a clone of this repository, run the following commands. Tests use fixtures.

```sh
npm ci
npm run check
npm test
node example.mjs
```

## License

This provider carries the [Apache 2.0 license](LICENSE.txt) and [notices](NOTICE.md) of its original source tree. OpenConnector and third-party dependencies are distributed separately under their own terms.

The pinned Baileys release depends on [libsignal 6.0.1](https://www.npmjs.com/package/libsignal/v/6.0.1), which declares GPL-3.0 in its package metadata. See the [dependency lockfile](package-lock.json).
