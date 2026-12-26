# Validation, on server and client

| | Server | Client |
| :-- | :-- | :-- |
| Purpose | protection and truth | help for the person typing |
| Required | always | where there is a form |
| Trust | checks everything again | none |

## One schema, two places

In TypeScript, put the schema in a module without secrets or server imports and use it on both sides. The server parses again, always.

```ts
// schema.ts
export const contact = z.strictObject({
  email: z.email().max(254),
  message: z.string().trim().min(1).max(2000),
})
```
```ts
// action.ts ('use server')
const parsed = contact.safeParse(Object.fromEntries(formData))
if (!parsed.success) return { errors: z.flattenError(parsed.error).fieldErrors }
```
This is Zod 4. A Server Action adds its own `$ACTION_` fields to form data in some setups: pick the fields you expect before a strict parse.

Laravel: rules in a Form Request; the form gets the messages back by itself (Precognition can check live). Symfony: constraints on the DTO; HTML attributes are only the client side.

## Rules

- Check type, required, length, range, format, allowed values, and how fields relate (end after start).
- Trim and normalise first, then check, then use that same value.
- Server checks what the client cannot: exists, is unique (with a database constraint too), belongs to this user, is in stock.
- Also validate query, route parameters, headers, cookies, files, webhooks and answers from other servers.
- Messages: at the field, what is wrong and how to fix it, in the user's language. Keep what was typed. Not on logins or resets: there say nothing about which part was wrong.
- Validation does not replace escaping or prepared statements, and is not authorization.
