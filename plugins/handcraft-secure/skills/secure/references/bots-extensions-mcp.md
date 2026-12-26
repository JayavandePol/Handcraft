# Bots, browser extensions, apps and MCP servers

## Discord and chat bots
Token in the environment. Check the member's permission inside each command, not only its visibility. Least gateway intents and permissions. No mass mentions from user text (`allowedMentions`). Verify the signature of interaction webhooks. Rate limit.

## Browser extensions
Manifest V3, smallest permissions and host list. No remote code. Check `sender` on every message; a content script is as untrusted as its page. No secrets in the extension.

## Mobile and desktop apps
Everything in the app can be read: no secrets. Tokens in Keychain or Keystore. The server checks rights. Electron: `contextIsolation` on, `nodeIntegration` off, check IPC senders, signed updates.

## MCP servers
- Accept only tokens issued for this server; never pass them on.
- Check rights per tool call with the user's identity; a session id or handle is not authentication.
- Validate tool arguments; a model's call is input.
- OAuth proxy: consent per client, exact redirect URIs, single-use `state`.
- Fetching URLs: guard against SSRF. A local server shows the exact command before it is installed.

Sources: https://modelcontextprotocol.io (security best practices)
