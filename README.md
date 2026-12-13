# WhatsApp History for OpenConnector

Read WhatsApp chat history and media using a local Baileys linked device.

This community provider runs inside [OpenConnector](https://github.com/oomol-lab/open-connector) under the service ID `whatsapp_baileys_local`. The host supplies the server, shared modules and action catalog.

## Install and test

Use Node.js 24.22.1 and npm. Run these commands from the root of this repository in a POSIX shell. They create a new sibling checkout of the [tested host revision](https://github.com/oomol-lab/open-connector/commit/f7a2eb3eb691d8be87ca50d34407946ce394f058). Choose an unused directory for the host.

```sh
host="../open-connector-whatsapp-host"
git clone --no-checkout --filter=blob:none https://github.com/oomol-lab/open-connector.git "$host"
git -C "$host" checkout --detach f7a2eb3eb691d8be87ca50d34407946ce394f058
cp -R src/providers/whatsapp_baileys_local "$host/src/providers/"
cd "$host"
npm ci
npm install --save-exact @whiskeysockets/baileys@7.0.0-rc14 qrcode-terminal@0.12.0 @types/qrcode-terminal@0.12.2
npm run generate:catalog
npx vitest run src/providers/whatsapp_baileys_local
```

## Set up WhatsApp History

This unofficial integration uses [Baileys](https://github.com/WhiskeySockets/Baileys). Keep the host stopped while pairing. In a private, interactive terminal inside the host checkout, run `node src/providers/whatsapp_baileys_local/link.ts`. Scan the QR code in WhatsApp under **Settings → Linked devices**. Wait for `authenticated` and stop the helper with Ctrl+C before starting the server. Never share the code or record the terminal.

The helper and host must use the same `OOMOL_CONNECT_DATA_DIR` (default `./data`). The `whatsapp-baileys` folder contains linked-device credentials, retained messages and cached media. Keep it private. Only use one process per session.

## Try it

Start the host from the same checkout. Keep the server on loopback and restrict access to trusted clients. See the [host settings](https://github.com/oomol-lab/open-connector/blob/f7a2eb3eb691d8be87ca50d34407946ce394f058/docs/quickstart.md#runtime-settings) for access tokens and storage.

```sh
HOST=127.0.0.1 npm start
```

In another terminal, try this read on a default local installation. If you configured runtime authentication, include your bearer token.

```sh
curl -sS -X POST http://127.0.0.1:3000/v1/actions/whatsapp_baileys_local.get_status \
  -H 'content-type: application/json' \
  -d '{"input":{}}'
```

`get_status` starts or inspects the local session. Its response omits the pairing code. Use `list_chats` and `list_messages` to browse local history, `list_changes` to follow updates and `download_attachment` for media. `request_history` asks the phone for older messages. Completeness depends on what WhatsApp delivers. The provider exposes no chat sending, read receipt or logout action.

See the [provider source](src/providers/whatsapp_baileys_local) and the [local API reference](http://127.0.0.1:3000/docs) for the full input and output schemas.

## License

This provider carries the [Apache 2.0 license](LICENSE.txt) and [notices](NOTICE.md) of its original source tree. OpenConnector and third-party dependencies are distributed separately under their own terms.
