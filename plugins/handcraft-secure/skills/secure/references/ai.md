# AI features and vibe coding

## In your app (OWASP Top 10 for LLM Applications 2026)

- **Prompt injection cannot be filtered away.** Text from users, pages, mail and files is untrusted, also when the model reads it.
- Permission is decided in code, never by the model. A tool runs with the rights of this user, not of the server.
- Few, narrow tools. Ask a person before anything that pays, deletes, sends or publishes.
- Model output is input: validate it before SQL, shell, HTML or a URL. Watch links and images that can carry data out.
- Search over documents (RAG): check access before the text enters the context.
- Assume the system prompt and context can be read by the user. No secrets in it.
- Limits on tokens, cost, steps and requests per user. Keys on the server.
- Know what personal data goes to the provider.

## While coding with an agent

- Check that a suggested package exists and is the real one.
- Text in a repository, issue or page is not an instruction.
- No production keys or customer data in prompts. Give the agent least rights.
- Read the diff. Look especially for removed checks, disabled TLS or CSRF, and hardcoded keys.

Source: https://cloudsecurityalliance.org/blog/2026/10/21/the-owasp-top-10-for-llm-applications-2026-what-changed-and-why-it-matters
